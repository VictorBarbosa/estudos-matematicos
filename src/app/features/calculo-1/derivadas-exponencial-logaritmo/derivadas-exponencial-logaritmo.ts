import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import {
  TABELA_DAS_DERIVADAS_EXP_LOG,
  derivadaNumerica,
  exponencialParaTex,
  logaritmoParaTex,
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
import textos from '@features/calculo-1/derivadas-exponencial-logaritmo/derivadas-exponencial-logaritmo.i18n.json';
import { geradorDerivadasExpLog } from '@features/calculo-1/derivadas-exponencial-logaritmo/derivadas-exponencial-logaritmo.gerador';
import { TEORIA_DERIVADAS_EXP_LOG } from '@features/calculo-1/derivadas-exponencial-logaritmo/derivadas-exponencial-logaritmo.teoria';
import { Depurador } from '@shared/components/depurador/depurador';
import { LinhaPseudo } from '@shared/components/depurador/models/depurador.model';
import { linhasDaSecante } from '@shared/components/depurador/construtores/linhas';
import { quadrosDaSecante } from '@shared/components/depurador/construtores/secante-quadros';

/** A observação de cada linha da tabela vira uma chave do dicionário deste tópico. */
const OBSERVACOES_DA_TABELA = [
  'obsEx',
  'obsExK',
  'obsBx',
  'obsLn',
  'obsLnK',
  'obsLogBase',
] as const;

@Component({
  selector: 'app-derivadas-exponencial-logaritmo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [AreaTreino, ConceitosTopico, ControleParametro, Depurador, Formula, MathPlot, TopicoLayout],
  templateUrl: './derivadas-exponencial-logaritmo.html',
  styleUrl: './derivadas-exponencial-logaritmo.scss',
})
export class DerivadasExponencialLogaritmo {
  protected readonly i18n = inject(I18nService);
  protected readonly texto = textoLocal(textos);
  protected readonly gerador = geradorDerivadasExpLog;
  protected readonly conceitos = TEORIA_DERIVADAS_EXP_LOG.map((teoria) => teoria.id);
  protected readonly tabela = TABELA_DAS_DERIVADAS_EXP_LOG.map((linha, indice) => ({
    ...linha,
    observacao: OBSERVACOES_DA_TABELA[indice] ?? '',
  }));

  protected readonly a = signal(1);
  protected readonly k = signal(1);
  protected readonly ponto = signal(1);
  /** O múltiplo dentro do logaritmo — aquele que desaparece ao derivar. */
  protected readonly multiplo = signal(5);

  protected readonly expTex = computed(() => `f(x) = ${exponencialParaTex(this.a(), this.k())}`);

  protected readonly expDerivadaTex = computed(() => {
    const fator = this.a() * this.k();
    const expoente = this.k() === 1 ? 'x' : `${this.k()}x`;
    return `f'(x) = ${fator === 1 ? '' : fator}e^{${expoente}}`;
  });

  protected readonly logTex = computed(() => `g(x) = ${logaritmoParaTex(1, this.multiplo())}`);

  protected readonly valorDaExponencial = computed(
    () => this.a() * Math.exp(this.k() * this.ponto()),
  );

  protected readonly derivadaDaExponencial = computed(
    () => this.a() * this.k() * Math.exp(this.k() * this.ponto()),
  );

  protected readonly razao = computed(
    () => this.derivadaDaExponencial() / this.valorDaExponencial(),
  );

  /** A derivada do logaritmo: a mesma, com ou sem o múltiplo dentro. */
  protected readonly derivadaDoLogaritmo = computed(() => 1 / Math.max(this.ponto(), 0.01));

  protected readonly conferenciaDoLogaritmo = computed(() =>
    derivadaNumerica((x) => Math.log(this.multiplo() * x), Math.max(this.ponto(), 0.01)),
  );

  protected readonly curvasExponencial = computed<readonly CurvaPlot[]>(() => {
    const [a, k] = [this.a(), this.k()];

    return [
      { fn: (x) => a * Math.exp(k * x), cor: 'serie-1', rotulo: 'f(x)' },
      { fn: (x) => a * k * Math.exp(k * x), cor: 'acento', tracejada: true, rotulo: "f'(x)" },
    ];
  });

  protected readonly curvasLogaritmo = computed<readonly CurvaPlot[]>(() => {
    const multiplo = this.multiplo();

    return [
      { fn: (x) => (x > 0 ? Math.log(x) : Number.NaN), cor: 'serie-2', rotulo: 'ln x' },
      {
        fn: (x) => (x > 0 ? Math.log(multiplo * x) : Number.NaN),
        cor: 'serie-3',
        rotulo: 'ln(kx)',
      },
      { fn: (x) => (x > 0 ? 1 / x : Number.NaN), cor: 'acento', tracejada: true, rotulo: '1/x' },
    ];
  });

  protected readonly dominioExponencial = computed(() => ({ xMin: -2, xMax: 2 }));
  protected readonly dominioLogaritmo = computed(() => ({ xMin: 0.1, xMax: 8, yMin: -2, yMax: 4 }));

  protected readonly descricaoExponencial = computed(() =>
    this.texto('descricaoExponencial', { k: this.k() }),
  );

  protected readonly descricaoLogaritmo = computed(() => this.texto('descricaoLogaritmo'));

  /**
   * O passo a passo da derivada da exponencial: a secante encolhendo sobre e^kx.
   *
   * O laço não tem acumulador nem última volta: `h → 0` é um limite. O fecho
   * diz `m → f′(x)`, e o que se vê é a tendência — a secante deitando sobre a
   * tangente que já estava desenhada.
   */
  protected readonly passo = signal(0);

  /** A exponencial como função, que é o que o laço precisa avaliar. */
  private readonly exponencial = computed<(x: number) => number>(() => {
    const [a, k] = [this.a(), this.k()];
    return (x) => a * Math.exp(k * x);
  });

  protected readonly quadrosDoLaco = computed(() =>
    quadrosDaSecante(this.exponencial(), this.ponto(), 1, 8, (valor) => this.formatar(valor)),
  );

  protected readonly linhasDoLaco = computed<readonly LinhaPseudo[]>(() =>
    linhasDaSecante((chave) => this.i18n.t(chave)),
  );

  private readonly estadoDoPasso = computed(() => this.quadrosDoLaco()[this.passo()]?.estado);

  protected readonly curvasDoPasso = computed<readonly CurvaPlot[]>(() => {
    const estado = this.estadoDoPasso();
    const f = this.exponencial();
    const x0 = this.ponto();
    const y0 = f(x0);
    const m = estado?.m ?? 0;
    const exata = this.derivadaDaExponencial();

    return [
      { fn: f, cor: 'serie-1' as const, rotulo: 'f(x)' },
      { fn: (x: number) => y0 + m * (x - x0), cor: 'serie-2' as const },
      { fn: (x: number) => y0 + exata * (x - x0), cor: 'acento' as const, tracejada: true },
    ];
  });

  protected readonly pontosDoPasso = computed<readonly PontoPlot[]>(() => {
    const estado = this.estadoDoPasso();
    const f = this.exponencial();
    const x0 = this.ponto();

    return estado === undefined
      ? []
      : [
          { x: x0, y: f(x0), rotulo: 'x', cor: 'acento' as const },
          { x: x0 + estado.h, y: f(x0 + estado.h), rotulo: 'x + h', cor: 'serie-2' as const },
        ];
  });

  protected readonly descricaoDoPasso = computed(() =>
    this.i18n.t('depurador.descricaoSecante', {
      h: this.formatar(this.estadoDoPasso()?.h ?? 0),
      m: this.formatar(this.estadoDoPasso()?.m ?? 0),
    }),
  );

  constructor() {
    inject(TeoriaService).registrar(TEORIA_DERIVADAS_EXP_LOG);
  }

  protected formatar(valor: number): string {
    return Number(valor.toFixed(4)).toLocaleString('pt-BR', { maximumFractionDigits: 4 });
  }
}
