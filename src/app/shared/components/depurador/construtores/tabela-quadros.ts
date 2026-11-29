import { Quadro } from '@shared/components/depurador/models/depurador.model';

/**
 * A integração por partes repetida — o método tabular.
 *
 * ## Por que esta é a única técnica de integração com laço
 *
 * Substituição é uma reescrita: faz-se uma vez e acabou. Por partes, não: o
 * `∫ v du` que sobra pode pedir partes outra vez, e outra, até a derivada de
 * `u` zerar. Isso tem condição de parada, tem acumulador e tem corpo — é um
 * laço de verdade, e o método tabular é exatamente ele escrito como tabela.
 *
 * O sinal alternando é onde quase todo erro acontece, e aqui ele é uma linha
 * do pseudo-código em vez de uma regra decorada.
 *
 * ## O que este construtor não faz
 *
 * Derivar e integrar. As linhas vêm prontas de quem chama, em TeX: o motor
 * percorre, alterna o sinal e monta o resultado.
 */

export interface LinhaDaTabela {
  /** `u` derivada `k` vezes. */
  readonly uTex: string;
  /** `v` integrada `k+1` vezes. */
  readonly vTex: string;
}

export interface EstadoTabela {
  /** Quantas linhas da tabela já entraram no resultado. */
  readonly feitas: number;
  /** A linha em exame, ou `null` na abertura e no fecho. */
  readonly atual: LinhaDaTabela | null;
  /** O resultado montado até aqui, em TeX. */
  readonly parcialTex: string;
}

export const LINHAS_TABELA = {
  inicia: 0,
  enquanto: 1,
  deriva: 2,
  acumula: 3,
  devolve: 4,
} as const;

const sinalDe = (indice: number): string => (indice % 2 === 0 ? '+' : '-');

export function quadrosDaTabela(
  linhas: readonly LinhaDaTabela[],
  fmt: (valor: number) => string,
): readonly Quadro<EstadoTabela>[] {
  const parcialAte = (quantas: number): string =>
    linhas
      .slice(0, quantas)
      .map((linha, i) => `${i === 0 ? '' : ` ${sinalDe(i)} `}${linha.uTex} \\cdot ${linha.vTex}`)
      .join('') || '0';

  const quadros: Quadro<EstadoTabela>[] = [
    {
      linha: LINHAS_TABELA.inicia,
      variaveis: [
        { nome: 'linhas', valor: fmt(linhas.length) },
        { nome: 'R', valor: '0', mudou: true },
      ],
      legenda: 'R = 0',
      estado: { feitas: 0, atual: null, parcialTex: '0' },
    },
  ];

  for (const [indice, linha] of linhas.entries()) {
    quadros.push({
      linha: LINHAS_TABELA.deriva,
      variaveis: [
        { nome: 'k', valor: fmt(indice), mudou: true },
        { nome: 'u', valor: linha.uTex },
        { nome: 'v', valor: linha.vTex },
      ],
      legenda: `u = ${linha.uTex}`,
      tex: `u^{(${indice})} = ${linha.uTex} \\qquad v_{${indice + 1}} = ${linha.vTex}`,
      estado: { feitas: indice, atual: linha, parcialTex: parcialAte(indice) },
    });

    quadros.push({
      linha: LINHAS_TABELA.acumula,
      variaveis: [
        { nome: 'k', valor: fmt(indice) },
        { nome: 'sinal', valor: sinalDe(indice), mudou: true },
        { nome: 'R', valor: `+${indice + 1}`, mudou: true },
      ],
      legenda: sinalDe(indice),
      tex: parcialAte(indice + 1),
      estado: { feitas: indice + 1, atual: null, parcialTex: parcialAte(indice + 1) },
    });
  }

  quadros.push({
    linha: LINHAS_TABELA.devolve,
    variaveis: [{ nome: 'R', valor: fmt(linhas.length), mudou: true }],
    legenda: 'R',
    tex: `${parcialAte(linhas.length)} + C`,
    estado: {
      feitas: linhas.length,
      atual: null,
      parcialTex: parcialAte(linhas.length),
    },
  });

  return quadros;
}
