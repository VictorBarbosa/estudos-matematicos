import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import {
  ARCOS_DA_DERIVADA,
  TABELA_DAS_DERIVADAS_TRIG,
  arcoTex,
  arcoTexto,
  arcoValor,
  derivadaNumerica,
  derivadaTrigExata,
  exatoTex,
  exatoValor,
  trigParaTex,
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
import textos from '@features/calculo-1/derivadas-trigonometricas/derivadas-trigonometricas.i18n.json';
import { geradorDerivadasTrig } from '@features/calculo-1/derivadas-trigonometricas/derivadas-trigonometricas.gerador';
import { TEORIA_DERIVADAS_TRIG } from '@features/calculo-1/derivadas-trigonometricas/derivadas-trigonometricas.teoria';
import { Depurador } from '@shared/components/depurador/depurador';
import { LinhaPseudo } from '@shared/components/depurador/models/depurador.model';
import { linhasDaSecante } from '@shared/components/depurador/construtores/linhas';
import { quadrosDaSecante } from '@shared/components/depurador/construtores/secante-quadros';

/** A observação de cada linha da tabela vira uma chave do dicionário deste tópico. */
const OBSERVACOES_DA_TABELA = ['obsSen', 'obsCos', 'obsTan'] as const;

@Component({
  selector: 'app-derivadas-trigonometricas',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [AreaTreino, ConceitosTopico, ControleParametro, Depurador, Formula, MathPlot, TopicoLayout],
  templateUrl: './derivadas-trigonometricas.html',
  styleUrl: './derivadas-trigonometricas.scss',
})
export class DerivadasTrigonometricas {
  protected readonly i18n = inject(I18nService);
  protected readonly texto = textoLocal(textos);
  protected readonly gerador = geradorDerivadasTrig;
  protected readonly conceitos = TEORIA_DERIVADAS_TRIG.map((teoria) => teoria.id);
  protected readonly tabela = TABELA_DAS_DERIVADAS_TRIG.map((linha, indice) => ({
    ...linha,
    observacao: OBSERVACOES_DA_TABELA[indice] ?? '',
  }));

  /** 0 é o seno, 1 é o cosseno — o controle só sabe mexer em números. */
  protected readonly escolha = signal(0);
  protected readonly a = signal(2);
  protected readonly b = signal(1);
  /** Índice dentro dos arcos notáveis. */
  protected readonly indiceDoArco = signal(3);

  protected readonly funcao = computed<'sen' | 'cos'>(() => (this.escolha() === 0 ? 'sen' : 'cos'));

  protected readonly arco = computed(() => ARCOS_DA_DERIVADA[this.indiceDoArco()]!);

  protected readonly nomeDaFuncao = computed(() =>
    this.funcao() === 'sen' ? this.texto('seno') : this.texto('cosseno'),
  );

  protected readonly arcoEscrito = computed(() => arcoTexto(this.arco()));

  protected readonly funcaoTex = computed(
    () => `f(x) = ${trigParaTex(this.funcao(), this.a(), this.b())}`,
  );

  protected readonly derivadaTex = computed(() => {
    const exato = derivadaTrigExata(this.funcao(), this.a(), this.b(), this.arco());
    return `f'\\left(${arcoTex(this.arco())}\\right) = ${exatoTex(exato)}`;
  });

  protected readonly valorExato = computed(() =>
    exatoValor(derivadaTrigExata(this.funcao(), this.a(), this.b(), this.arco())),
  );

  /** Conferência independente: a mesma derivada, por diferença finita. */
  protected readonly valorNumerico = computed(() =>
    derivadaNumerica(this.fn(), arcoValor(this.arco())),
  );

  protected readonly fn = computed(() => {
    const [a, b] = [this.a(), this.b()];
    const base = this.funcao() === 'sen' ? Math.sin : Math.cos;
    return (x: number) => a * base(b * x);
  });

  protected readonly curvas = computed<readonly CurvaPlot[]>(() => {
    const [a, b] = [this.a(), this.b()];
    const derivada =
      this.funcao() === 'sen'
        ? (x: number) => a * b * Math.cos(b * x)
        : (x: number) => -a * b * Math.sin(b * x);

    return [
      { fn: this.fn(), cor: 'serie-1', rotulo: 'f(x)' },
      { fn: derivada, cor: 'acento', rotulo: "f'(x)" },
    ];
  });

  protected readonly pontos = computed<readonly PontoPlot[]>(() => [
    {
      x: arcoValor(this.arco()),
      y: this.valorExato(),
      cor: 'acento',
      rotulo: `f'(${this.arcoEscrito()})`,
    },
  ]);

  protected readonly dominio = computed(() => ({ xMin: -Math.PI, xMax: 2 * Math.PI }));

  protected readonly descricaoGrafico = computed(() =>
    this.texto('descricaoGrafico', { a: this.a(), funcao: this.nomeDaFuncao() }),
  );

  /**
   * O passo a passo da derivada do seno: a secante encolhendo até virar cosseno.
   *
   * O laço não tem acumulador nem última volta: `h → 0` é um limite. O fecho
   * diz `m → f′(x)`, e o que se vê é a tendência — a secante deitando sobre a
   * tangente que já estava desenhada.
   */
  protected readonly passo = signal(0);

  protected readonly quadrosDoLaco = computed(() =>
    quadrosDaSecante(this.fn(), arcoValor(this.arco()), 1, 8, (valor) => this.formatar(valor)),
  );

  protected readonly linhasDoLaco = computed<readonly LinhaPseudo[]>(() =>
    linhasDaSecante((chave) => this.i18n.t(chave)),
  );

  private readonly estadoDoPasso = computed(() => this.quadrosDoLaco()[this.passo()]?.estado);

  protected readonly curvasDoPasso = computed<readonly CurvaPlot[]>(() => {
    const estado = this.estadoDoPasso();
    const f = this.fn();
    const x0 = arcoValor(this.arco());
    const y0 = f(x0);
    const m = estado?.m ?? 0;
    const exata = derivadaNumerica(this.fn(), arcoValor(this.arco()));

    return [
      { fn: f, cor: 'serie-1' as const, rotulo: 'f(x)' },
      { fn: (x: number) => y0 + m * (x - x0), cor: 'serie-2' as const },
      { fn: (x: number) => y0 + exata * (x - x0), cor: 'acento' as const, tracejada: true },
    ];
  });

  protected readonly pontosDoPasso = computed<readonly PontoPlot[]>(() => {
    const estado = this.estadoDoPasso();
    const f = this.fn();
    const x0 = arcoValor(this.arco());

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
    inject(TeoriaService).registrar(TEORIA_DERIVADAS_TRIG);
  }

  protected formatar(valor: number): string {
    return Number(valor.toFixed(4)).toLocaleString('pt-BR', { maximumFractionDigits: 4 });
  }
}
