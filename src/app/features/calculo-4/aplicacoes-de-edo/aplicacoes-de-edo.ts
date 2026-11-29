import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { TeoriaService } from '@core/teoria/services/teoria.service';
import { TopicoLayout } from '@layout/topico-layout/topico-layout';
import { AreaTreino } from '@shared/components/area-treino/area-treino';
import { ConceitosTopico } from '@shared/components/conceitos-topico/conceitos-topico';
import { ControleParametro } from '@shared/components/controle-parametro/controle-parametro';
import { Formula } from '@shared/components/formula/formula';
import { MathPlot } from '@shared/components/math-plot/math-plot';
import { CurvaPlot, SegmentoPlot } from '@shared/components/math-plot/models/math-plot.model';
import { geradorAplicacoesDeEdo } from '@features/calculo-4/aplicacoes-de-edo/aplicacoes-de-edo.gerador';
import { TEORIA_APLICACOES_EDO } from '@features/calculo-4/aplicacoes-de-edo/aplicacoes-de-edo.teoria';
import { I18nService } from '@core/i18n/services/i18n.service';
import { textoLocal } from '@core/i18n/textos-locais';
import textos from '@features/calculo-4/aplicacoes-de-edo/aplicacoes-de-edo.i18n.json';
import { Depurador } from '@shared/components/depurador/depurador';
import { LinhaPseudo } from '@shared/components/depurador/models/depurador.model';
import { linhasDeEuler } from '@shared/components/depurador/construtores/linhas';
import { quadrosDeEuler } from '@shared/components/depurador/construtores/euler-quadros';

/** As quatro situações que o tópico percorre, todas com a mesma equação por trás. */
const CENARIOS = [
  { nome: 'resfriamento', unidade: '°C', rotuloFinal: 'temperatura do ambiente' },
  { nome: 'decaimento', unidade: 'g', rotuloFinal: 'zero, no limite' },
  { nome: 'circuito RL', unidade: 'A', rotuloFinal: 'corrente de regime' },
  { nome: 'tanque de mistura', unidade: 'kg', rotuloFinal: 'equilíbrio de concentração' },
] as const;

@Component({
  selector: 'app-aplicacoes-de-edo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [AreaTreino, ConceitosTopico, ControleParametro, Depurador, Formula, MathPlot, TopicoLayout],
  templateUrl: './aplicacoes-de-edo.html',
  styleUrl: './aplicacoes-de-edo.scss',
})
export class AplicacoesDeEdo {
  protected readonly gerador = geradorAplicacoesDeEdo;
  protected readonly conceitos = TEORIA_APLICACOES_EDO.map((teoria) => teoria.id);
  protected readonly i18n = inject(I18nService);
  protected readonly texto = textoLocal(textos);
  protected readonly cenarios = CENARIOS;

  protected readonly escolha = signal(0);
  protected readonly inicial = signal(90);
  protected readonly alvo = signal(20);
  /** A constante de decaimento em centésimos. */
  protected readonly centesimosDeK = signal(10);

  protected readonly k = computed(() => this.centesimosDeK() / 100);
  protected readonly cenario = computed(() => CENARIOS[this.escolha()]!);

  protected readonly constanteDeTempo = computed(() => 1 / this.k());
  protected readonly meiaVida = computed(() => Math.log(2) / this.k());

  protected readonly equacaoTex = computed(
    () => `\\frac{dy}{dt} = -${this.tex(this.k())}\\left(y - ${this.tex(this.alvo())}\\right)`,
  );

  protected readonly solucaoTex = computed(
    () =>
      `y(t) = ${this.tex(this.alvo())} + \\left(${this.tex(this.inicial())} - ` +
      `${this.tex(this.alvo())}\\right)e^{-${this.tex(this.k())}t}`,
  );

  protected readonly emUmaConstante = computed(
    () => this.alvo() + (this.inicial() - this.alvo()) * Math.exp(-1),
  );

  protected readonly curvas = computed<readonly CurvaPlot[]>(() => {
    const [k, inicial, alvo] = [this.k(), this.inicial(), this.alvo()];

    return [
      { fn: () => alvo, cor: 'texto-suave', tracejada: true, rotulo: 'valor final' },
      {
        fn: (t) => alvo + (inicial - alvo) * Math.exp(-k * t),
        cor: 'acento',
        rotulo: 'solução',
      },
      {
        fn: (t) => inicial - (inicial - alvo) * k * t,
        cor: 'erro',
        tracejada: true,
        rotulo: 'aproximação linear (errada)',
      },
    ];
  });

  protected readonly dominio = computed(() => ({ xMin: 0, xMax: 6 / this.k() }));

  protected readonly descricaoGrafico = computed(() => this.texto('descricaoGrafico'));

  /**
   * O passo a passo de Euler no cenário escolhido.
   *
   * O que o laço mostra aqui é por que a reta tangente do começo engana: ela
   * acerta o primeiro passo e erra todos os seguintes, porque a inclinação
   * MUDA conforme y se aproxima do alvo.
   */
  protected readonly passo = signal(0);

  protected readonly quadrosDoLaco = computed(() =>
    quadrosDeEuler(
      (_t, [y]) => [-this.k() * (y! - this.alvo())],
      0,
      [this.inicial()],
      this.constanteDeTempo() / 2,
      12,
      ['y'],
      (valor) => this.formatar(valor),
    ),
  );

  protected readonly linhasDoLaco = computed<readonly LinhaPseudo[]>(() =>
    linhasDeEuler((chave) => this.i18n.t(chave)),
  );

  private readonly estadoDoPasso = computed(() => this.quadrosDoLaco()[this.passo()]?.estado);

  protected readonly segmentosDoPasso = computed<readonly SegmentoPlot[]>(() => {
    const caminho = this.estadoDoPasso()?.caminho ?? [];

    return caminho.slice(1).map((ponto, indice) => ({
      x1: caminho[indice]![0],
      y1: caminho[indice]![1],
      x2: ponto[0],
      y2: ponto[1],
    }));
  });

  protected readonly descricaoDoPasso = computed(() =>
    this.i18n.t('depurador.descricaoEuler', {
      t: this.formatar(this.estadoDoPasso()?.t ?? 0),
      y: this.formatar(this.estadoDoPasso()?.valores[0] ?? 0),
    }),
  );

  constructor() {
    inject(TeoriaService).registrar(TEORIA_APLICACOES_EDO);
  }

  protected formatar(valor: number): string {
    return Number(valor.toFixed(3)).toLocaleString('pt-BR', { maximumFractionDigits: 3 });
  }

  private tex(valor: number): string {
    return String(Number(valor.toFixed(4))).replace('.', '{,}');
  }
}
