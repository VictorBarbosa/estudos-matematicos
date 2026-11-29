import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { cilindricasComPassos, esfericasComPassos } from '@core/math';
import { TeoriaService } from '@core/teoria/services/teoria.service';
import { TopicoLayout } from '@layout/topico-layout/topico-layout';
import { AreaTreino } from '@shared/components/area-treino/area-treino';
import { ConceitosTopico } from '@shared/components/conceitos-topico/conceitos-topico';
import { ControleParametro } from '@shared/components/controle-parametro/controle-parametro';
import { Formula } from '@shared/components/formula/formula';
import { MathPlot } from '@shared/components/math-plot/math-plot';
import {
  CurvaPlot,
  PontoPlot,
  SegmentoPlot,
} from '@shared/components/math-plot/models/math-plot.model';
import { I18nService } from '@core/i18n/services/i18n.service';
import { textoLocal } from '@core/i18n/textos-locais';
import textos from '@features/calculo-3/coordenadas-no-espaco/coordenadas-no-espaco.i18n.json';
import { geradorCoordenadasNoEspaco } from '@features/calculo-3/coordenadas-no-espaco/coordenadas-no-espaco.gerador';
import { TEORIA_COORDENADAS } from '@features/calculo-3/coordenadas-no-espaco/coordenadas-no-espaco.teoria';
import { Depurador } from '@shared/components/depurador/depurador';
import { LinhaPseudo } from '@shared/components/depurador/models/depurador.model';
import { linhasDasFatias } from '@shared/components/depurador/construtores/linhas';
import {
  cortesEntre,
  quadrosDasFatias,
} from '@shared/components/depurador/construtores/fatias-quadros';

@Component({
  selector: 'app-coordenadas-no-espaco',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [AreaTreino, ConceitosTopico, ControleParametro, Depurador, Formula, MathPlot, TopicoLayout],
  templateUrl: './coordenadas-no-espaco.html',
  styleUrl: './coordenadas-no-espaco.scss',
})
export class CoordenadasNoEspaco {
  protected readonly i18n = inject(I18nService);
  protected readonly texto = textoLocal(textos);
  protected readonly gerador = geradorCoordenadasNoEspaco;
  protected readonly conceitos = TEORIA_COORDENADAS.map((teoria) => teoria.id);

  protected readonly rho = signal(5);
  protected readonly phi = signal(60);
  protected readonly theta = signal(45);

  protected readonly radianosPhi = computed(() => (this.phi() * Math.PI) / 180);
  protected readonly radianosTheta = computed(() => (this.theta() * Math.PI) / 180);

  protected readonly x = computed(
    () => this.rho() * Math.sin(this.radianosPhi()) * Math.cos(this.radianosTheta()),
  );
  protected readonly y = computed(
    () => this.rho() * Math.sin(this.radianosPhi()) * Math.sin(this.radianosTheta()),
  );
  protected readonly z = computed(() => this.rho() * Math.cos(this.radianosPhi()));

  /** O r cilíndrico: distância ao EIXO, não à origem. */
  protected readonly rCilindrico = computed(() => Math.hypot(this.x(), this.y()));

  protected readonly esfericaTex = computed(
    () => esfericasComPassos(this.rho(), this.phi(), this.theta()).passos[1]!.tex,
  );

  protected readonly cilindricaTex = computed(
    () => cilindricasComPassos(this.rCilindrico(), this.theta(), this.z()).passos[1]!.tex,
  );

  /** A projeção no plano xy, vista de cima. */
  protected readonly curvas = computed<readonly CurvaPlot[]>(() => {
    const r = this.rCilindrico();
    return [
      {
        fn: (x) => (Math.abs(x) <= r ? Math.sqrt(r * r - x * x) : Number.NaN),
        cor: 'texto-suave',
        rotulo: this.texto('circuloDeRaioR'),
      },
      {
        fn: (x) => (Math.abs(x) <= r ? -Math.sqrt(r * r - x * x) : Number.NaN),
        cor: 'texto-suave',
      },
    ];
  });

  protected readonly segmentos = computed<readonly SegmentoPlot[]>(() => [
    {
      x1: 0,
      y1: 0,
      x2: this.x(),
      y2: this.y(),
      cor: 'acento',
      seta: true,
      rotulo: this.texto('projecaoNoPlano'),
    },
  ]);

  protected readonly pontos = computed<readonly PontoPlot[]>(() => [
    { x: this.x(), y: this.y(), cor: 'acento', rotulo: this.texto('projecao') },
    { x: 0, y: 0, cor: 'texto-suave', rotulo: this.texto('eixoZ') },
  ]);

  protected readonly dominio = computed(() => {
    const alcance = this.rho() * 1.3 + 1;
    return { xMin: -alcance, xMax: alcance, yMin: -alcance, yMax: alcance };
  });

  protected readonly descricaoGrafico = computed(() => this.texto('descricaoGrafico'));

  /**
   * O passo a passo do ângulo θ dando a volta.
   *
   * Dizer que θ é «o ângulo no plano» não ensina nada; vê-lo girar enquanto ρ e
   * φ ficam parados, e o ponto descrever um círculo de altura constante, ensina
   * o que cada uma das três coordenadas faz sozinha.
   */
  protected readonly passo = signal(0);

  protected readonly quadrosDoLaco = computed(() => {
    const [rho, phi] = [this.rho(), this.radianosPhi()];
    return quadrosDasFatias(
      (graus) => rho * Math.sin(phi) * Math.cos((graus * Math.PI) / 180),
      cortesEntre(0, 360, 13),
      'θ',
      (valor) => this.formatar(valor),
    );
  });

  protected readonly linhasDoLaco = computed<readonly LinhaPseudo[]>(() =>
    linhasDasFatias((chave) => this.i18n.t(chave)),
  );

  private readonly estadoDoPasso = computed(() => this.quadrosDoLaco()[this.passo()]?.estado);

  /** O raio no plano, e o ponto onde θ o colocou. */
  protected readonly segmentosDoPasso = computed<readonly SegmentoPlot[]>(() => {
    const raio = this.rho() * Math.sin(this.radianosPhi());
    const radianos = ((this.estadoDoPasso()?.corte ?? 0) * Math.PI) / 180;

    return [
      {
        x1: 0,
        y1: 0,
        x2: raio * Math.cos(radianos),
        y2: raio * Math.sin(radianos),
        seta: true,
      },
    ];
  });

  protected readonly dominioDoLaco = computed(() => {
    const raio = Math.max(1, this.rho());
    return { xMin: -raio, xMax: raio, yMin: -raio, yMax: raio };
  });

  protected readonly descricaoDoPasso = computed(() =>
    this.i18n.t('depurador.descricaoFatias', {
      corte: this.formatar(this.estadoDoPasso()?.corte ?? 0),
      valor: this.formatar(this.estadoDoPasso()?.valor ?? 0),
    }),
  );

  constructor() {
    inject(TeoriaService).registrar(TEORIA_COORDENADAS);
  }

  protected formatar(valor: number): string {
    return Number(valor.toFixed(4)).toLocaleString('pt-BR', { maximumFractionDigits: 4 });
  }
}
