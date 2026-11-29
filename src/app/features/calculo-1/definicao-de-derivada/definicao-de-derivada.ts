import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { Polinomio, derivadaPelaDefinicaoComPassos, quocienteDeNewton } from '@core/math';
import { TeoriaService } from '@core/teoria/services/teoria.service';
import { TopicoLayout } from '@layout/topico-layout/topico-layout';
import { AreaTreino } from '@shared/components/area-treino/area-treino';
import { ConceitosTopico } from '@shared/components/conceitos-topico/conceitos-topico';
import { ControleParametro } from '@shared/components/controle-parametro/controle-parametro';
import { Depurador } from '@shared/components/depurador/depurador';
import { LinhaPseudo } from '@shared/components/depurador/models/depurador.model';
import { quadrosDaSecante } from '@shared/components/depurador/construtores/secante-quadros';
import { Formula } from '@shared/components/formula/formula';
import { MathPlot } from '@shared/components/math-plot/math-plot';
import { CurvaPlot, PontoPlot } from '@shared/components/math-plot/models/math-plot.model';
import { PassoAPasso } from '@shared/components/passo-a-passo/passo-a-passo';
import { I18nService } from '@core/i18n/services/i18n.service';
import { textoLocal } from '@core/i18n/textos-locais';
import textos from '@features/calculo-1/definicao-de-derivada/definicao-de-derivada.i18n.json';
import { geradorDefinicaoDerivada } from '@features/calculo-1/definicao-de-derivada/definicao-de-derivada.gerador';
import { TEORIA_DEFINICAO_DERIVADA } from '@features/calculo-1/definicao-de-derivada/definicao-de-derivada.teoria';

/** De onde o h parte no passo a passo, e quantas vezes ele é cortado ao meio. */
const H_INICIAL = 2;
const VOLTAS = 8;

@Component({
  selector: 'app-definicao-de-derivada',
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
  templateUrl: './definicao-de-derivada.html',
  styleUrl: './definicao-de-derivada.scss',
})
export class DefinicaoDeDerivada {
  protected readonly i18n = inject(I18nService);
  protected readonly texto = textoLocal(textos);
  protected readonly gerador = geradorDefinicaoDerivada;
  protected readonly conceitos = TEORIA_DEFINICAO_DERIVADA.map((teoria) => teoria.id);

  protected readonly ponto = signal(1);
  /** h controlado em centésimos, para poder chegar bem perto de zero. */
  protected readonly hEmCentesimos = signal(100);

  protected readonly h = computed(() => Math.max(0.01, this.hEmCentesimos() / 100));

  protected readonly funcao = Polinomio.de(0, 0, 1); // x²

  protected readonly fn = (x: number): number => this.funcao.avaliar(x);

  protected readonly inclinacaoSecante = computed(() =>
    quocienteDeNewton(this.fn, this.ponto(), this.h()),
  );

  protected readonly derivadaExata = computed(() => this.funcao.derivar().avaliar(this.ponto()));

  protected readonly erro = computed(() =>
    Math.abs(this.inclinacaoSecante() - this.derivadaExata()),
  );

  protected readonly analise = computed(() =>
    derivadaPelaDefinicaoComPassos(this.fn, this.ponto(), 'x^{2}'),
  );

  /** A curva, a secante atual e a tangente exata, no mesmo gráfico. */
  protected readonly curvas = computed<readonly CurvaPlot[]>(() => {
    const x0 = this.ponto();
    const y0 = this.fn(x0);
    const mSecante = this.inclinacaoSecante();
    const mTangente = this.derivadaExata();

    return [
      { fn: this.fn, cor: 'serie-1', rotulo: this.texto('curvaF') },
      {
        fn: (x) => y0 + mSecante * (x - x0),
        cor: 'serie-2',
        rotulo: this.texto('curvaSecante'),
      },
      {
        fn: (x) => y0 + mTangente * (x - x0),
        cor: 'acento',
        tracejada: true,
        rotulo: this.texto('curvaTangente'),
      },
    ];
  });

  protected readonly pontos = computed<readonly PontoPlot[]>(() => {
    const x0 = this.ponto();
    const x1 = x0 + this.h();

    return [
      { x: x0, y: this.fn(x0), rotulo: 'x', cor: 'acento' },
      { x: x1, y: this.fn(x1), rotulo: this.texto('pontoXMaisH'), cor: 'serie-2' },
    ];
  });

  protected readonly passo = signal(0);

  protected readonly quadros = computed(() =>
    quadrosDaSecante(this.fn, this.ponto(), H_INICIAL, VOLTAS, (valor) => this.formatar(valor)),
  );

  protected readonly linhasDoLaco = computed<readonly LinhaPseudo[]>(() => [
    { texto: this.texto('pseudoInicia') },
    { texto: this.texto('pseudoEnquanto') },
    { texto: this.texto('pseudoInclinacao'), recuo: 1 },
    { texto: this.texto('pseudoEncolhe'), recuo: 1 },
    { texto: this.texto('pseudoTende') },
  ]);

  private readonly estadoDoPasso = computed(
    () => this.quadros()[this.passo()]?.estado ?? { x0: this.ponto(), h: H_INICIAL, m: 0 },
  );

  /** A curva, a secante do quadro corrente e a tangente de referência. */
  protected readonly curvasDoPasso = computed<readonly CurvaPlot[]>(() => {
    const { x0, m } = this.estadoDoPasso();
    const y0 = this.fn(x0);
    const mTangente = this.derivadaExata();

    return [
      { fn: this.fn, cor: 'serie-1', rotulo: this.texto('curvaF') },
      { fn: (x) => y0 + m * (x - x0), cor: 'serie-2', rotulo: this.texto('curvaSecante') },
      {
        fn: (x) => y0 + mTangente * (x - x0),
        cor: 'acento',
        tracejada: true,
        rotulo: this.texto('curvaTangente'),
      },
    ];
  });

  protected readonly pontosDoPasso = computed<readonly PontoPlot[]>(() => {
    const { x0, h } = this.estadoDoPasso();

    return [
      { x: x0, y: this.fn(x0), rotulo: 'x', cor: 'acento' },
      { x: x0 + h, y: this.fn(x0 + h), rotulo: this.texto('pontoXMaisH'), cor: 'serie-2' },
    ];
  });

  protected readonly descricaoDoPasso = computed(() =>
    this.texto('descricaoDoPasso', {
      h: this.formatar(this.estadoDoPasso().h),
      m: this.formatar(this.estadoDoPasso().m),
      exata: this.formatar(this.derivadaExata()),
    }),
  );

  /**
   * A escala vertical é declarada, e não deduzida.
   *
   * Sem isso o `math-plot` reamostra as três curvas a cada quadro e reajusta o
   * eixo: a secante girando faria o gráfico inteiro pular, que é justamente o
   * contrário do que uma demonstração de convergência precisa mostrar.
   */
  protected readonly dominio = computed(() => {
    const centro = this.ponto();
    const xMin = centro - 4;
    const xMax = centro + 4;
    const alturas = Array.from({ length: 64 }, (_, i) => this.fn(xMin + ((xMax - xMin) * i) / 63));
    const maior = Math.max(0, ...alturas);
    const menor = Math.min(0, ...alturas);
    const respiro = (maior - menor) * 0.1 || 1;

    return { xMin, xMax, yMin: menor - respiro, yMax: maior + respiro };
  });

  protected readonly descricaoGrafico = computed(() =>
    this.texto('descricaoGrafico', {
      h: this.formatar(this.h()),
      erro: this.formatar(this.erro()),
    }),
  );

  constructor() {
    inject(TeoriaService).registrar(TEORIA_DEFINICAO_DERIVADA);
  }

  protected formatar(valor: number): string {
    return Number(valor.toFixed(4)).toLocaleString('pt-BR', { maximumFractionDigits: 4 });
  }
}
