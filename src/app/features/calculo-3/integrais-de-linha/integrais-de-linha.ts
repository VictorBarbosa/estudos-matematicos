import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { Linear2, avaliarLinear2, linear2ParaTex, trabalhoNoSegmentoComPassos } from '@core/math';
import { TeoriaService } from '@core/teoria/services/teoria.service';
import { TopicoLayout } from '@layout/topico-layout/topico-layout';
import { AreaTreino } from '@shared/components/area-treino/area-treino';
import { ConceitosTopico } from '@shared/components/conceitos-topico/conceitos-topico';
import { ControleParametro } from '@shared/components/controle-parametro/controle-parametro';
import { Formula } from '@shared/components/formula/formula';
import { MathPlot } from '@shared/components/math-plot/math-plot';
import { PontoPlot, SegmentoPlot } from '@shared/components/math-plot/models/math-plot.model';
import { geradorIntegraisDeLinha } from '@features/calculo-3/integrais-de-linha/integrais-de-linha.gerador';
import { TEORIA_LINHA } from '@features/calculo-3/integrais-de-linha/integrais-de-linha.teoria';
import { I18nService } from '@core/i18n/services/i18n.service';
import { textoLocal } from '@core/i18n/textos-locais';
import textos from '@features/calculo-3/integrais-de-linha/integrais-de-linha.i18n.json';
import { Depurador } from '@shared/components/depurador/depurador';
import { LinhaPseudo } from '@shared/components/depurador/models/depurador.model';
import { linhasDaVarredura } from '@shared/components/depurador/construtores/linhas';
import {
  limitesIguais,
  quadrosDaVarredura,
} from '@shared/components/depurador/construtores/varredura-quadros';

@Component({
  selector: 'app-integrais-de-linha',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [AreaTreino, ConceitosTopico, ControleParametro, Depurador, Formula, MathPlot, TopicoLayout],
  templateUrl: './integrais-de-linha.html',
  styleUrl: './integrais-de-linha.scss',
})
export class IntegraisDeLinha {
  protected readonly gerador = geradorIntegraisDeLinha;
  protected readonly conceitos = TEORIA_LINHA.map((teoria) => teoria.id);
  protected readonly i18n = inject(I18nService);
  protected readonly texto = textoLocal(textos);

  protected readonly campoXx = signal(1);
  protected readonly campoXy = signal(0);
  protected readonly campoYx = signal(0);
  protected readonly campoYy = signal(1);
  protected readonly ax = signal(-3);
  protected readonly ay = signal(-2);
  protected readonly bx = signal(3);
  protected readonly by = signal(2);

  protected readonly campoX = computed<Linear2>(() => ({
    kx: this.campoXx(),
    ky: this.campoXy(),
    k0: 0,
  }));

  protected readonly campoY = computed<Linear2>(() => ({
    kx: this.campoYx(),
    ky: this.campoYy(),
    k0: 0,
  }));

  protected readonly de = computed(() => ({ x: this.ax(), y: this.ay() }));
  protected readonly ate = computed(() => ({ x: this.bx(), y: this.by() }));

  protected readonly campoTex = computed(
    () =>
      `\\vec{F} = \\left(${linear2ParaTex(this.campoX())},\\; ${linear2ParaTex(this.campoY())}\\right)`,
  );

  protected readonly trabalho = computed(
    () =>
      trabalhoNoSegmentoComPassos(this.campoX(), this.campoY(), this.de(), this.ate()).resultado,
  );

  protected readonly trabalhoDaVolta = computed(
    () =>
      trabalhoNoSegmentoComPassos(this.campoX(), this.campoY(), this.ate(), this.de()).resultado,
  );

  /** O teste das parciais cruzadas: detecta campo conservativo. */
  protected readonly conservativo = computed(
    () => Math.abs(this.campoXy() - this.campoYx()) < 1e-9,
  );

  /** Uma amostra do campo, desenhada como setas numa grade. */
  protected readonly segmentos = computed<readonly SegmentoPlot[]>(() => {
    const setas: SegmentoPlot[] = [];
    const escala = 0.3;

    for (let x = -4; x <= 4; x += 2) {
      for (let y = -4; y <= 4; y += 2) {
        const fx = avaliarLinear2(this.campoX(), x, y);
        const fy = avaliarLinear2(this.campoY(), x, y);
        const tamanho = Math.hypot(fx, fy);
        if (tamanho < 1e-9) {
          continue;
        }

        setas.push({
          x1: x,
          y1: y,
          x2: x + fx * escala,
          y2: y + fy * escala,
          cor: 'texto-suave',
          seta: true,
        });
      }
    }

    setas.push({
      x1: this.de().x,
      y1: this.de().y,
      x2: this.ate().x,
      y2: this.ate().y,
      cor: 'acento',
      seta: true,
      rotulo: this.texto('etiquetaCaminho'),
    });

    return setas;
  });

  protected readonly pontos = computed<readonly PontoPlot[]>(() => [
    { x: this.de().x, y: this.de().y, cor: 'serie-1', rotulo: 'A' },
    { x: this.ate().x, y: this.ate().y, cor: 'serie-3', rotulo: 'B' },
  ]);

  protected readonly dominio = computed(() => ({ xMin: -6, xMax: 6, yMin: -6, yMax: 6 }));

  protected readonly descricaoGrafico = computed(() => this.texto('descricaoGrafico'));

  /**
   * O passo a passo da integral de linha: andando sobre o caminho.
   *
   * O trabalho não é uma área debaixo de uma curva: é o que o campo faz ao
   * longo de um percurso. Por isso o laço anda pelo PARÂMETRO, e o que cresce
   * na tela é o pedaço do caminho já percorrido.
   */
  protected readonly passo = signal(0);

  /** O integrando: o campo projetado na direção do caminho. */
  private readonly aoLongoDoCaminho = computed<(t: number) => number>(() => {
    const [de, ate] = [this.de(), this.ate()];
    const [dx, dy] = [ate.x - de.x, ate.y - de.y];
    const [campoX, campoY] = [this.campoX(), this.campoY()];

    return (t) => {
      const x = de.x + t * dx;
      const y = de.y + t * dy;
      return avaliarLinear2(campoX, x, y) * dx + avaliarLinear2(campoY, x, y) * dy;
    };
  });

  protected readonly quadrosDoLaco = computed(() =>
    quadrosDaVarredura(
      this.aoLongoDoCaminho(),
      0,
      limitesIguais(0, 1, 10),
      (valor) => this.formatar(valor),
    ),
  );

  protected readonly linhasDoLaco = computed<readonly LinhaPseudo[]>(() =>
    linhasDaVarredura((chave) => this.i18n.t(chave)),
  );

  private readonly estadoDoPasso = computed(() => this.quadrosDoLaco()[this.passo()]?.estado);

  /** O trecho do caminho já percorrido. */
  protected readonly segmentosDoPasso = computed<readonly SegmentoPlot[]>(() => {
    const [de, ate] = [this.de(), this.ate()];
    const t = this.estadoDoPasso()?.ate ?? 0;

    return [
      { x1: de.x, y1: de.y, x2: ate.x, y2: ate.y, tracejado: true },
      {
        x1: de.x,
        y1: de.y,
        x2: de.x + t * (ate.x - de.x),
        y2: de.y + t * (ate.y - de.y),
        seta: true,
      },
    ];
  });

  protected readonly descricaoDoPasso = computed(() =>
    this.i18n.t('depurador.descricaoVarredura', {
      de: this.formatar(0),
      ate: this.formatar(this.estadoDoPasso()?.ate ?? 0),
      area: this.formatar(this.estadoDoPasso()?.area ?? 0),
    }),
  );

  constructor() {
    inject(TeoriaService).registrar(TEORIA_LINHA);
  }

  protected formatar(valor: number): string {
    return Number(valor.toFixed(4)).toLocaleString('pt-BR', { maximumFractionDigits: 4 });
  }
}
