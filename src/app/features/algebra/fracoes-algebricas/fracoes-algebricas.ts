import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import {
  Polinomio,
  binomio,
  fracaoParaTex,
  operarFracoesComPassos,
  restricoes,
  simplificarComPassos,
  type OperacaoDeFracao,
} from '@core/math';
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
import textos from '@features/algebra/fracoes-algebricas/fracoes-algebricas.i18n.json';
import { geradorFracoesAlgebricas } from '@features/algebra/fracoes-algebricas/fracoes-algebricas.gerador';
import { TEORIA_FRACOES_ALGEBRICAS } from '@features/algebra/fracoes-algebricas/fracoes-algebricas.teoria';

const OPERACOES: readonly OperacaoDeFracao[] = ['somar', 'subtrair', 'multiplicar', 'dividir'];

@Component({
  selector: 'app-fracoes-algebricas',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    AreaTreino,
    ConceitosTopico,
    ControleParametro,
    Formula,
    MathPlot,
    PassoAPasso,
    TopicoLayout,
  ],
  templateUrl: './fracoes-algebricas.html',
  styleUrl: './fracoes-algebricas.scss',
})
export class FracoesAlgebricas {
  protected readonly i18n = inject(I18nService);
  protected readonly texto = textoLocal(textos);
  protected readonly gerador = geradorFracoesAlgebricas;
  protected readonly conceitos = TEORIA_FRACOES_ALGEBRICAS.map((teoria) => teoria.id);
  protected readonly operacoes = OPERACOES;

  /** O fator que aparece em cima e embaixo: é ele que se corta. */
  protected readonly comum = signal(3);
  /** O outro fator do numerador, que sobrevive ao corte. */
  protected readonly outro = signal(-3);
  protected readonly segundaRaiz = signal(2);
  protected readonly operacao = signal<OperacaoDeFracao>('somar');

  protected readonly fracao = computed(() => ({
    numerador: binomio(this.comum()).multiplicar(binomio(this.outro())),
    denominador: binomio(this.comum()),
  }));

  protected readonly analise = computed(() => simplificarComPassos(this.fracao()));

  protected readonly fracaoTex = computed(() => fracaoParaTex(this.fracao()));

  protected readonly proibidos = computed(() => restricoes(this.fracao().denominador));

  protected readonly simplificadaTex = computed(
    () => `${this.analise().resultado.numerador.paraTex()}, \\quad x \\neq ${this.comum()}`,
  );

  /** A conta entre duas frações simples, para comparar as quatro rotas. */
  protected readonly contaTex = computed(() => {
    const sinal = { somar: '+', subtrair: '-', multiplicar: '\\cdot', dividir: '\\div' }[
      this.operacao()
    ];

    return `\\frac{1}{x ${this.comum() >= 0 ? '-' : '+'} ${Math.abs(this.comum())}} ${sinal} \\frac{1}{x ${this.segundaRaiz() >= 0 ? '-' : '+'} ${Math.abs(this.segundaRaiz())}}`;
  });

  protected readonly analiseDaConta = computed(() =>
    operarFracoesComPassos(
      { numerador: Polinomio.de(1), denominador: binomio(this.comum()) },
      { numerador: Polinomio.de(1), denominador: binomio(this.segundaRaiz()) },
      this.operacao(),
    ),
  );

  /**
   * O gráfico mostra o que o cancelamento esconde.
   *
   * A curva simplificada é uma reta inteira; a fração original é a mesma reta
   * com um ponto removido. Desenhar as duas juntas é a única forma de ver que
   * elas não são a mesma função.
   */
  protected readonly curvas = computed<readonly CurvaPlot[]>(() => {
    const simplificada = this.analise().resultado.numerador;

    return [
      {
        fn: (x: number) => simplificada.avaliar(x),
        cor: 'serie-1',
        rotulo: this.texto('curvaSimplificada'),
      },
    ];
  });

  /** O buraco, marcado como ponto vazado: é a restrição, desenhada. */
  protected readonly pontos = computed<readonly PontoPlot[]>(() => {
    const simplificada = this.analise().resultado.numerador;
    const x = this.comum();

    return [
      {
        x,
        y: simplificada.avaliar(x),
        rotulo: this.texto('oBuraco'),
        cor: 'acento',
        vazado: true,
      },
    ];
  });

  protected readonly dominio = computed(() => {
    const centro = this.comum();
    return { xMin: centro - 6, xMax: centro + 6 };
  });

  protected readonly descricaoGrafico = computed(() =>
    this.texto('descricaoGrafico', { x: this.comum() }),
  );

  constructor() {
    inject(TeoriaService).registrar(TEORIA_FRACOES_ALGEBRICAS);
  }

  protected definirOperacao(operacao: OperacaoDeFracao): void {
    this.operacao.set(operacao);
  }
}
