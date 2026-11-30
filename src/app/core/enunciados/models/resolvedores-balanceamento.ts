import type { Passo } from '@core/math/tipos/tipos';
import { balanceamentoComPassos, contarAtomos } from '@core/math';
import { lerEquacao } from '@core/enunciados/models/resolvedores-estequiometria';

/**
 * Os passos das perguntas de balanceamento do banco.
 *
 * ## O que já existia, e o que faltava
 *
 * O motor de balancear e a trilha que o explica já estavam no core, escritos
 * para o GERADOR do tópico: `balanceamentoComPassos` monta a equação, acha os
 * menores inteiros e confere átomo por átomo. O que faltava era ligá-lo ao
 * BANCO, onde a mesma pergunta aparece escrita à mão e vinha respondida só com
 * o número.
 *
 * ## Uma conta, quatro perguntas
 *
 * O tópico pergunta de quatro jeitos — o coeficiente de uma espécie, a soma de
 * todos, os átomos de um elemento num lado, os átomos que fecham dos dois —, e
 * todos saem do MESMO vetor de coeficientes. Balanceia-se uma vez e lê-se a
 * resposta conforme a pergunta.
 */

interface Resolucao {
  readonly passos: readonly Passo[];
  readonly valor: string;
}

/** O elemento como o enunciado o chama, e o símbolo dele. */
const SIMBOLO_DO_ELEMENTO: Readonly<Record<string, string>> = {
  hidrogênio: 'H',
  oxigênio: 'O',
  carbono: 'C',
  nitrogênio: 'N',
  enxofre: 'S',
  cloro: 'Cl',
  ferro: 'Fe',
};

/** `CO₂` e `CO2` são a mesma fórmula escrita de dois jeitos. */
const semSubscrito = (formula: string): string =>
  formula.replace(/[₀-₉]/g, (digito) => String('₀₁₂₃₄₅₆₇₈₉'.indexOf(digito)));

function resolver(texto: string): Resolucao | null {
  const equacao = lerEquacao(texto);
  if (equacao === null) {
    return null;
  }

  const reagentes = equacao.reagentes.map((termo) => termo.formula);
  const produtos = equacao.produtos.map((termo) => termo.formula);
  const analise = balanceamentoComPassos(reagentes, produtos);

  if (analise === undefined) {
    return null;
  }

  const coeficientes = analise.resultado;
  const especies = [...reagentes, ...produtos];

  const fechar = (passo: Passo, valor: number): Resolucao => ({
    passos: [...analise.passos, passo],
    valor: String(valor),
  });

  // «qual é o coeficiente do O₂?»
  const pedeCoeficiente = /coeficiente do\s+([A-Za-z0-9₀-₉()]+)/.exec(texto);
  if (pedeCoeficiente !== null) {
    const alvo = semSubscrito(pedeCoeficiente[1]!);
    const indice = especies.findIndex((formula) => semSubscrito(formula) === alvo);

    if (indice !== -1) {
      return fechar(
        {
          descricao: 'A pergunta quer um desses coeficientes.',
          tex: `\\text{${especies[indice]}} \\Rightarrow ${coeficientes[indice]}`,
        },
        coeficientes[indice]!,
      );
    }
  }

  // «quantos átomos de hidrogênio há do lado ESQUERDO?» — e o «em cada lado»,
  // que é o mesmo número, já que balanceada ela fecha.
  const pedeElemento = /átomos de\s+([a-zA-ZÀ-ÿ]+)/.exec(texto);
  const simbolo =
    pedeElemento === null ? undefined : SIMBOLO_DO_ELEMENTO[pedeElemento[1]!.toLowerCase()];

  if (simbolo !== undefined) {
    const quantos =
      contarAtomos(reagentes, coeficientes.slice(0, reagentes.length)).get(simbolo) ?? 0;

    return fechar(
      {
        descricao: 'Os átomos de um lado são a soma dos coeficientes vezes os índices.',
        tex: `\\text{${simbolo}} = ${quantos}`,
        nota: 'Balanceada, a equação dá esse mesmo número do outro lado.',
      },
      quantos,
    );
  }

  // «qual é a soma de todos os coeficientes?»
  if (/soma (?:de todos os coeficientes|deles)/.test(texto)) {
    const soma = coeficientes.reduce((total, valor) => total + valor, 0);

    return fechar(
      {
        descricao: 'A pergunta quer a soma dos coeficientes dos dois lados.',
        tex: `${coeficientes.join(' + ')} = ${soma}`,
      },
      soma,
    );
  }

  return null;
}

export const BALANCEAMENTO: readonly ((texto: string) => Resolucao | null)[] = [resolver];
