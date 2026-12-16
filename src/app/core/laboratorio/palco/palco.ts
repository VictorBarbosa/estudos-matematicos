import type { LeituraGrafica } from '@core/laboratorio/resposta-grafica/resposta-grafica';
import type {
  CurvaPlot,
  DominioPlot,
  PontoPlot,
  SegmentoPlot,
} from '@shared/components/math-plot/models/math-plot.model';

/**
 * O palco de um exercício gráfico: o que a tela mostra e o que o aluno mexe.
 *
 * ## Por que é um campo opcional do exercício
 *
 * Sem `palco`, o exercício é o de hoje: enunciado, fórmula e um campo de texto.
 * Com ele, a tela troca o campo pelo plano interativo e a resposta chega como
 * texto canônico pelo mesmo `corrigir`. Nada no treino, no domínio ou nas provas
 * precisa saber que existe desenho — e é isso que torna a mudança segura numa
 * máquina que já funciona.
 */
export interface PalcoGrafico {
  readonly dominio: DominioPlot;
  /** Onde as alças encaixam: 1, 0,5, 0,25… É isto que torna a correção exata. */
  readonly passoGrade: number;
  /** O que o enunciado mostra, e o aluno não move. */
  readonly fixos?: {
    readonly curvas?: readonly CurvaPlot[];
    readonly pontos?: readonly PontoPlot[];
    readonly segmentos?: readonly SegmentoPlot[];
  };
  /** O que o aluno arrasta. */
  readonly alcas: readonly Alca[];
  /** Como as alças viram resposta. */
  readonly leitura: LeituraGrafica;
}

export interface Alca {
  readonly id: string;
  /** «A», «vértice», «centro» — é o que o leitor de tela anuncia. */
  readonly rotulo: string;
  readonly x: number;
  readonly y: number;
  /**
   * Prende a alça a um eixo, ou ao círculo.
   *
   * A assíntota vertical só anda em x, e deixar que ela suba seria oferecer ao
   * aluno um grau de liberdade que a matemática não tem. No círculo
   * trigonométrico o raio é fixo e o que varia é só o ângulo: a alça anda na
   * borda, de 15 em 15 graus, e nunca sai dela.
   */
  readonly trilho?: 'x' | 'y' | 'circulo';
}

/**
 * A folga da correção: meio passo da grade.
 *
 * A alça encaixa no ponto da grade mais próximo, então o erro que ela introduz
 * sozinha é no máximo meio passo. Aceitar menos do que isso reprovaria o aluno
 * por causa do componente; aceitar mais passaria desenho errado.
 */
export const folgaDoPalco = (palco: PalcoGrafico): number => palco.passoGrade / 2;

/** O ponto da grade mais próximo — é onde a alça pousa. */
export function encaixarNaGrade(valor: number, passo: number): number {
  return Number((Math.round(valor / passo) * passo).toFixed(4));
}
