import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import {
  Quadrica,
  avaliarLinear2,
  avaliarQuadrica,
  linear2ParaTex,
  parcialX,
  parcialY,
  quadricaParaTex,
} from '@core/math';
import { TeoriaService } from '@core/teoria/services/teoria.service';
import { TopicoLayout } from '@layout/topico-layout/topico-layout';
import { AreaTreino } from '@shared/components/area-treino/area-treino';
import { ConceitosTopico } from '@shared/components/conceitos-topico/conceitos-topico';
import { ControleParametro } from '@shared/components/controle-parametro/controle-parametro';
import { Formula } from '@shared/components/formula/formula';
import { MathPlot } from '@shared/components/math-plot/math-plot';
import { CurvaPlot, PontoPlot } from '@shared/components/math-plot/models/math-plot.model';
import { I18nService } from '@core/i18n/services/i18n.service';
import { textoLocal } from '@core/i18n/textos-locais';
import textos from '@features/calculo-3/derivadas-parciais/derivadas-parciais.i18n.json';
import { geradorDerivadasParciais } from '@features/calculo-3/derivadas-parciais/derivadas-parciais.gerador';
import { TEORIA_PARCIAIS } from '@features/calculo-3/derivadas-parciais/derivadas-parciais.teoria';
import { Depurador } from '@shared/components/depurador/depurador';
import { LinhaPseudo } from '@shared/components/depurador/models/depurador.model';
import { linhasDaSecante } from '@shared/components/depurador/construtores/linhas';
import { quadrosDaSecante } from '@shared/components/depurador/construtores/secante-quadros';

@Component({
  selector: 'app-derivadas-parciais',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [AreaTreino, ConceitosTopico, ControleParametro, Depurador, Formula, MathPlot, TopicoLayout],
  templateUrl: './derivadas-parciais.html',
  styleUrl: './derivadas-parciais.scss',
})
export class DerivadasParciais {
  protected readonly i18n = inject(I18nService);
  protected readonly texto = textoLocal(textos);
  protected readonly gerador = geradorDerivadasParciais;
  protected readonly conceitos = TEORIA_PARCIAIS.map((teoria) => teoria.id);

  protected readonly a = signal(2);
  protected readonly b = signal(1);
  protected readonly c = signal(3);
  protected readonly x = signal(1);
  protected readonly y = signal(1);

  protected readonly funcao = computed<Quadrica>(() => ({
    a: this.a(),
    b: this.b(),
    c: this.c(),
    d: 0,
    e: 0,
    f0: 0,
  }));

  protected readonly funcaoTex = computed(() => `f(x,y) = ${quadricaParaTex(this.funcao())}`);

  protected readonly parcialXTex = computed(
    () => `\\frac{\\partial f}{\\partial x} = ${linear2ParaTex(parcialX(this.funcao()))}`,
  );

  protected readonly parcialYTex = computed(
    () => `\\frac{\\partial f}{\\partial y} = ${linear2ParaTex(parcialY(this.funcao()))}`,
  );

  protected readonly fx = computed(() =>
    avaliarLinear2(parcialX(this.funcao()), this.x(), this.y()),
  );

  protected readonly fy = computed(() =>
    avaliarLinear2(parcialY(this.funcao()), this.x(), this.y()),
  );

  protected readonly fxx = computed(() => 2 * this.a());
  protected readonly fyy = computed(() => 2 * this.b());
  protected readonly fxy = computed(() => this.c());

  /** O corte em y fixo e a reta tangente a ele: a parcial, desenhada. */
  protected readonly curvas = computed<readonly CurvaPlot[]>(() => {
    const q = this.funcao();
    const y = this.y();
    const x0 = this.x();
    const altura = avaliarQuadrica(q, x0, y);
    const inclinacao = this.fx();

    return [
      {
        fn: (x) => avaliarQuadrica(q, x, y),
        cor: 'serie-1',
        rotulo: this.texto('corteEmY', { y }),
      },
      {
        fn: (x) => altura + inclinacao * (x - x0),
        cor: 'acento',
        tracejada: true,
        rotulo: this.texto('tangenteDeInclinacao'),
      },
    ];
  });

  protected readonly pontos = computed<readonly PontoPlot[]>(() => [
    { x: this.x(), y: avaliarQuadrica(this.funcao(), this.x(), this.y()), cor: 'acento' },
  ]);

  protected readonly dominio = computed(() => ({ xMin: -4, xMax: 4 }));

  protected readonly descricaoGrafico = computed(() => this.texto('descricaoGrafico'));

  /**
   * O passo a passo da derivada parcial.
   *
   * «Derivar em x segurando y» é a frase; o laço é o que ela quer dizer. A
   * função de uma variável só — a fatia da superfície no y escolhido — recebe
   * o mesmo `h → 0` da derivada comum, e a secante deita sobre a tangente.
   */
  protected readonly passo = signal(0);

  /** A fatia: a superfície vista com o y preso. */
  private readonly fatiaEmX = computed<(x: number) => number>(() => {
    const q = this.funcao();
    const y = this.y();
    return (x) => avaliarQuadrica(q, x, y);
  });

  protected readonly quadrosDoLaco = computed(() =>
    quadrosDaSecante(this.fatiaEmX(), this.x(), 1, 8, (valor) => this.formatar(valor)),
  );

  protected readonly linhasDoLaco = computed<readonly LinhaPseudo[]>(() =>
    linhasDaSecante((chave) => this.i18n.t(chave)),
  );

  private readonly estadoDoPasso = computed(() => this.quadrosDoLaco()[this.passo()]?.estado);

  protected readonly curvasDoPasso = computed<readonly CurvaPlot[]>(() => {
    const f = this.fatiaEmX();
    const x0 = this.x();
    const y0 = f(x0);
    const m = this.estadoDoPasso()?.m ?? 0;
    const exata = avaliarLinear2(parcialX(this.funcao()), this.x(), this.y());

    return [
      { fn: f, cor: 'serie-1' as const },
      { fn: (x: number) => y0 + m * (x - x0), cor: 'serie-2' as const },
      { fn: (x: number) => y0 + exata * (x - x0), cor: 'acento' as const, tracejada: true },
    ];
  });

  protected readonly descricaoDoPasso = computed(() =>
    this.i18n.t('depurador.descricaoSecante', {
      h: this.formatar(this.estadoDoPasso()?.h ?? 0),
      m: this.formatar(this.estadoDoPasso()?.m ?? 0),
    }),
  );

  constructor() {
    inject(TeoriaService).registrar(TEORIA_PARCIAIS);
  }

  protected formatar(valor: number): string {
    return Number(valor.toFixed(3)).toLocaleString('pt-BR', { maximumFractionDigits: 3 });
  }
}
