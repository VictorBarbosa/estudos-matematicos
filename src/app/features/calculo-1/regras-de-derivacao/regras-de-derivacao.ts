import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { Polinomio, derivarPolinomioComPassos } from '@core/math';
import { TeoriaService } from '@core/teoria/services/teoria.service';
import { TopicoLayout } from '@layout/topico-layout/topico-layout';
import { AreaTreino } from '@shared/components/area-treino/area-treino';
import { ConceitosTopico } from '@shared/components/conceitos-topico/conceitos-topico';
import { ControleParametro } from '@shared/components/controle-parametro/controle-parametro';
import { Formula } from '@shared/components/formula/formula';
import { MathPlot } from '@shared/components/math-plot/math-plot';
import { CurvaPlot, PontoPlot } from '@shared/components/math-plot/models/math-plot.model';
import { PassoAPasso } from '@shared/components/passo-a-passo/passo-a-passo';
import { I18nService } from '@core/i18n/services/i18n.service';
import { textoLocal } from '@core/i18n/textos-locais';
import textos from '@features/calculo-1/regras-de-derivacao/regras-de-derivacao.i18n.json';
import { geradorRegras } from '@features/calculo-1/regras-de-derivacao/regras-de-derivacao.gerador';
import { TEORIA_REGRAS } from '@features/calculo-1/regras-de-derivacao/regras-de-derivacao.teoria';
import { Depurador } from '@shared/components/depurador/depurador';
import { LinhaPseudo } from '@shared/components/depurador/models/depurador.model';
import { linhasDeTermos } from '@shared/components/depurador/construtores/linhas';
import { quadrosDeTermos } from '@shared/components/depurador/construtores/termos-quadros';

@Component({
  selector: 'app-regras-de-derivacao',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    AreaTreino,
    ConceitosTopico,
    ControleParametro,
    Depurador,
    Formula,
    MathPlot,
    PassoAPasso,
    TopicoLayout,
  ],
  templateUrl: './regras-de-derivacao.html',
  styleUrl: './regras-de-derivacao.scss',
})
export class RegrasDeDerivacao {
  protected readonly i18n = inject(I18nService);
  protected readonly texto = textoLocal(textos);
  protected readonly gerador = geradorRegras;
  protected readonly conceitos = TEORIA_REGRAS.map((teoria) => teoria.id);

  protected readonly a = signal(1);
  protected readonly b = signal(-3);
  protected readonly c = signal(0);
  protected readonly d = signal(2);

  protected readonly ponto = signal(1);

  protected readonly funcao = computed(() => Polinomio.de(this.d(), this.c(), this.b(), this.a()));

  protected readonly derivada = computed(() => this.funcao().derivar());
  protected readonly segunda = computed(() => this.derivada().derivar());

  /**
   * Rótulos em TeX montados aqui, e não no template: a notação de linha usa
   * apóstrofo, que brigaria com as aspas da expressão no HTML.
   */
  protected readonly funcaoTex = computed(() => `f(x) = ${this.funcao().paraTex()}`);
  protected readonly derivadaTex = computed(() => `f'(x) = ${this.derivada().paraTex()}`);
  protected readonly segundaTex = computed(() => `f''(x) = ${this.segunda().paraTex()}`);
  protected readonly regraProdutoTex = String.raw`(f \cdot g)' = f'g + fg'`;

  protected readonly analise = computed(() => derivarPolinomioComPassos(this.funcao()));

  protected readonly inclinacao = computed(() => this.derivada().avaliar(this.ponto()));

  /** A função, sua derivada e a tangente no ponto escolhido. */
  protected readonly curvas = computed<readonly CurvaPlot[]>(() => {
    const f = this.funcao();
    const df = this.derivada();
    const x0 = this.ponto();
    const y0 = f.avaliar(x0);
    const m = this.inclinacao();

    return [
      { fn: (x) => f.avaliar(x), cor: 'serie-1', rotulo: this.texto('curvaF') },
      { fn: (x) => df.avaliar(x), cor: 'serie-2', rotulo: this.texto('curvaDf') },
      {
        fn: (x) => y0 + m * (x - x0),
        cor: 'acento',
        tracejada: true,
        rotulo: this.texto('curvaTangente'),
      },
    ];
  });

  protected readonly pontos = computed<readonly PontoPlot[]>(() => [
    {
      x: this.ponto(),
      y: this.funcao().avaliar(this.ponto()),
      rotulo: this.texto('pontoF', { x: this.ponto() }),
      cor: 'serie-1',
    },
    {
      x: this.ponto(),
      y: this.inclinacao(),
      rotulo: this.texto('pontoDf', {
        x: this.ponto(),
        valor: this.formatar(this.inclinacao()),
      }),
      cor: 'serie-2',
    },
  ]);

  protected readonly dominio = computed(() => ({ xMin: -4, xMax: 4 }));

  protected readonly descricaoGrafico = computed(() =>
    this.texto('descricaoGrafico', {
      x: this.ponto(),
      inclinacao: this.formatar(this.inclinacao()),
    }),
  );

  /** O passo a passo da derivada: um termo da função de cada vez. */
  protected readonly passo = signal(0);

  protected readonly quadrosDoLaco = computed(() =>
    quadrosDeTermos(this.funcao(), 'derivar', (valor) => this.formatar(valor)),
  );

  protected readonly linhasDoLaco = computed<readonly LinhaPseudo[]>(() =>
    linhasDeTermos((chave) => this.i18n.t(chave)),
  );

  private readonly estadoDoPasso = computed(() => this.quadrosDoLaco()[this.passo()]?.estado);

  /** A função e a derivada montada até aqui, lado a lado. */
  protected readonly curvasDoPasso = computed<readonly CurvaPlot[]>(() => {
    const parcial = this.estadoDoPasso()?.parcial;
    const funcao = this.funcao();

    return [
      { fn: (x: number) => funcao.avaliar(x), cor: 'serie-1' as const, rotulo: 'f(x)' },
      ...(parcial === undefined || parcial.ehNulo
        ? []
        : [{ fn: (x: number) => parcial.avaliar(x), cor: 'acento' as const, rotulo: "f'(x)" }]),
    ];
  });

  protected readonly descricaoDoPasso = computed(() =>
    this.i18n.t('depurador.descricaoTermos', {
      parcial: this.estadoDoPasso()?.parcial.toString() ?? '0',
    }),
  );

  constructor() {
    inject(TeoriaService).registrar(TEORIA_REGRAS);
  }

  protected formatar(valor: number): string {
    return Number(valor.toFixed(3)).toLocaleString('pt-BR', { maximumFractionDigits: 3 });
  }
}
