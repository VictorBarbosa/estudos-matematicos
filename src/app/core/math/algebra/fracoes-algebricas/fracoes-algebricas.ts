import { Passo, Resolucao, ErroMatematico } from '@core/math/tipos/tipos';
import { Polinomio, formatar } from '@core/math/algebra/polinomio/polinomio';
import { raizesRacionais } from '@core/math/algebra/divisao-polinomial/divisao-polinomial';

/**
 * Frações algébricas: a mesma fração de sempre, com polinômio em cima e embaixo.
 *
 * ## Por que elas faltavam
 *
 * A teoria de Limites já as usava como coisa sabida — «cancele o fator»,
 * «multiplique pelo conjugado» — e o site nunca as ensinou. Quem chega ao
 * Cálculo sem saber simplificar (x² − 9)/(x − 3) não trava no limite: trava na
 * álgebra de dentro dele.
 *
 * ## A restrição é parte da resposta
 *
 * Cancelar (x − 3) de cima e de baixo dá x + 3, e as duas expressões NÃO são a
 * mesma função: a primeira não existe em x = 3. O cancelamento esconde essa
 * informação, e escrevê-la de volta é o que separa manipular símbolos de
 * entender o que eles dizem — é o mesmo buraco que a função racional desenha
 * no gráfico.
 */

export interface FracaoAlgebrica {
  readonly numerador: Polinomio;
  readonly denominador: Polinomio;
}

export type OperacaoDeFracao = 'somar' | 'subtrair' | 'multiplicar' | 'dividir';

/** `\frac{x + 1}{x - 2}`, pronto para o KaTeX. */
export function fracaoParaTex({ numerador, denominador }: FracaoAlgebrica): string {
  return `\\frac{${numerador.paraTex()}}{${denominador.paraTex()}}`;
}

/** O polinômio `(x − a)`. */
export const binomio = (raiz: number): Polinomio => Polinomio.de(-raiz, 1);

/**
 * Os valores que o x não pode assumir: as raízes do denominador.
 *
 * Elas saem do denominador ORIGINAL, antes de qualquer cancelamento. É a regra
 * que a simplificação faz esquecer, e por isso ela é calculada primeiro.
 */
export function restricoes(denominador: Polinomio): readonly number[] {
  return [...new Set(raizesRacionais(denominador))].sort((a, b) => a - b);
}

/** Quantas vezes `(x − a)` divide o polinômio, por divisão sintética. */
function multiplicidade(p: Polinomio, raiz: number): number {
  let atual = p;
  let vezes = 0;

  while (atual.grau > 0 && Math.abs(atual.avaliar(raiz)) < 1e-9) {
    atual = dividirPorBinomio(atual, raiz);
    vezes += 1;
  }

  return vezes;
}

/** O quociente de `p` por `(x − a)`; o resto cai fora, porque `a` é raiz. */
function dividirPorBinomio(p: Polinomio, a: number): Polinomio {
  const descendentes = Array.from({ length: p.grau + 1 }, (_, i) => p.coeficiente(p.grau - i));
  const quociente: number[] = [];
  let acumulado = 0;

  for (const [indice, coeficiente] of descendentes.entries()) {
    acumulado = coeficiente + (indice === 0 ? 0 : a * acumulado);
    if (indice < descendentes.length - 1) {
      quociente.push(acumulado);
    }
  }

  return Polinomio.de(...quociente.reverse());
}

/** A forma fatorada por raízes racionais: `2(x - 3)(x + 1)`, ou o próprio polinômio. */
export function fatoradoEmTex(p: Polinomio): string {
  const fatores: string[] = [];
  let resto = p;

  // Ordem crescente: a forma fatorada tem de sair sempre igual para a mesma
  // fração, senão dois exercícios iguais mostram contas diferentes.
  for (const raiz of [...new Set(raizesRacionais(p))].sort((a, b) => a - b)) {
    const vezes = multiplicidade(resto, raiz);
    for (let i = 0; i < vezes; i++) {
      resto = dividirPorBinomio(resto, raiz);
    }
    if (vezes > 0) {
      const fator = raiz === 0 ? 'x' : `(x ${raiz > 0 ? '-' : '+'} ${formatar(Math.abs(raiz))})`;
      fatores.push(vezes === 1 ? fator : `${fator}^{${vezes}}`);
    }
  }

  if (fatores.length === 0) {
    return p.paraTex();
  }

  // O que sobrou é constante na maioria dos casos; quando não é, vai inteiro.
  const sobra = resto.grau === 0 ? resto.coeficiente(0) : null;
  const prefixo = sobra === null ? `\\left(${resto.paraTex()}\\right)` : sobra === 1 ? '' : formatar(sobra);

  return `${prefixo}${fatores.join('')}`;
}

/**
 * Simplifica a fração, cancelando os fatores comuns.
 *
 * O passo que mais importa é o segundo: anotar a restrição ANTES de cancelar.
 * Depois do cancelamento ela não está mais escrita em lugar nenhum, e quem
 * não a anotou perde a informação para sempre.
 */
export function simplificarComPassos(f: FracaoAlgebrica): Resolucao<FracaoAlgebrica> {
  if (f.denominador.ehNulo) {
    throw new ErroMatematico('Não há fração com denominador nulo.');
  }

  const fora = restricoes(f.denominador);

  let numerador = f.numerador;
  let denominador = f.denominador;
  const cancelados: number[] = [];

  for (const raiz of fora) {
    const emCima = multiplicidade(numerador, raiz);
    const embaixo = multiplicidade(denominador, raiz);
    const quantos = Math.min(emCima, embaixo);

    for (let i = 0; i < quantos; i++) {
      numerador = dividirPorBinomio(numerador, raiz);
      denominador = dividirPorBinomio(denominador, raiz);
      cancelados.push(raiz);
    }
  }

  const passos: Passo[] = [
    {
      descricao: 'Fatore o numerador e o denominador: só se cancela FATOR, nunca termo.',
      tex: `\\frac{${fatoradoEmTex(f.numerador)}}{${fatoradoEmTex(f.denominador)}}`,
      nota: 'Em (x + 3)/3 não há nada a cancelar: o 3 de cima é termo de uma soma, não fator.',
    },
  ];

  if (fora.length > 0) {
    passos.push({
      descricao: 'Antes de cancelar, anote o que o x não pode ser.',
      tex: fora.map((raiz) => `x \\neq ${formatar(raiz)}`).join(' \\qquad '),
      nota: 'A restrição vem do denominador ORIGINAL: depois do corte ela não está escrita em lugar nenhum.',
    });
  }

  passos.push({
    descricao:
      cancelados.length > 0
        ? 'Cancele os fatores que aparecem dos dois lados.'
        : 'Não há fator comum: a fração já está simplificada.',
    tex: `\\frac{${numerador.paraTex()}}{${denominador.paraTex()}}`,
  });

  return { resultado: { numerador, denominador }, passos };
}

/** O mínimo múltiplo comum de dois denominadores, pelos fatores distintos. */
function mmcDosDenominadores(a: Polinomio, b: Polinomio): Polinomio {
  const raizes = [...new Set([...raizesRacionais(a), ...raizesRacionais(b)])];
  let comum = Polinomio.de(1);

  for (const raiz of raizes) {
    const vezes = Math.max(multiplicidade(a, raiz), multiplicidade(b, raiz));
    for (let i = 0; i < vezes; i++) {
      comum = comum.multiplicar(binomio(raiz));
    }
  }

  // Denominador sem raiz racional entra inteiro: é o caso geral, e é raro aqui.
  return raizes.length === 0 ? a.multiplicar(b) : comum;
}

const SINAL: Readonly<Record<OperacaoDeFracao, string>> = {
  somar: '+',
  subtrair: '-',
  multiplicar: '\\cdot',
  dividir: '\\div',
};

/**
 * As quatro operações entre frações algébricas.
 *
 * Soma e subtração passam pelo MMC dos denominadores; produto e quociente, não
 * — e confundir as duas rotas é o erro que o tópico existe para desfazer. Na
 * subtração há ainda o sinal, que entra em TODOS os termos do numerador de
 * trás: é o tropeço mais caro, porque o resultado parece plausível.
 */
export function operarFracoesComPassos(
  a: FracaoAlgebrica,
  b: FracaoAlgebrica,
  operacao: OperacaoDeFracao,
): Resolucao<FracaoAlgebrica> {
  const passos: Passo[] = [
    {
      descricao: 'A conta, como ela aparece.',
      tex: `${fracaoParaTex(a)} ${SINAL[operacao]} ${fracaoParaTex(b)}`,
    },
  ];

  let bruta: FracaoAlgebrica;

  if (operacao === 'multiplicar' || operacao === 'dividir') {
    const segunda =
      operacao === 'dividir'
        ? { numerador: b.denominador, denominador: b.numerador }
        : b;

    passos.push({
      descricao:
        operacao === 'dividir'
          ? 'Dividir é multiplicar pelo inverso: vire a segunda fração de cabeça para baixo.'
          : 'No produto não há MMC: multiplica-se em cima e embaixo.',
      tex: `\\frac{${a.numerador.paraTex()} \\cdot ${segunda.numerador.paraTex()}}{${a.denominador.paraTex()} \\cdot ${segunda.denominador.paraTex()}}`,
      nota: 'O denominador comum é coisa da SOMA; aqui ele só atrapalharia.',
    });

    bruta = {
      numerador: a.numerador.multiplicar(segunda.numerador),
      denominador: a.denominador.multiplicar(segunda.denominador),
    };
  } else {
    const comum = mmcDosDenominadores(a.denominador, b.denominador);
    const faltaA = quocienteExato(comum, a.denominador);
    const faltaB = quocienteExato(comum, b.denominador);

    passos.push({
      descricao: 'O denominador comum é o MMC: cada fator distinto, no maior expoente.',
      tex: comum.paraTex(),
    });

    const cimaA = a.numerador.multiplicar(faltaA);
    const cimaB = b.numerador.multiplicar(faltaB);

    passos.push({
      descricao: 'Multiplique cada numerador pelo que falta ao seu denominador.',
      tex: `\\frac{${cimaA.paraTex()} ${operacao === 'somar' ? '+' : '-'} \\left(${cimaB.paraTex()}\\right)}{${comum.paraTex()}}`,
      nota:
        operacao === 'subtrair'
          ? 'O parêntese não é enfeite: o menos entra em TODOS os termos de trás.'
          : undefined,
    });

    bruta = {
      numerador: operacao === 'somar' ? cimaA.somar(cimaB) : cimaA.subtrair(cimaB),
      denominador: comum,
    };
  }

  const simplificada = simplificarComPassos(bruta);

  return {
    resultado: simplificada.resultado,
    passos: [
      ...passos,
      { descricao: 'Juntando.', tex: fracaoParaTex(bruta) },
      ...simplificada.passos.slice(1),
    ],
  };
}

/** O quociente exato de dois polinômios, quando se sabe que a divisão fecha. */
function quocienteExato(dividendo: Polinomio, divisor: Polinomio): Polinomio {
  let resto = dividendo;
  let quociente = Polinomio.de(1);

  for (const raiz of [...new Set(raizesRacionais(divisor))]) {
    const vezes = multiplicidade(divisor, raiz);
    for (let i = 0; i < vezes; i++) {
      resto = dividirPorBinomio(resto, raiz);
    }
  }

  quociente = resto;

  // O divisor pode trazer um fator constante: ele sai na razão dos líderes.
  const escala = divisor.coeficiente(divisor.grau);
  return escala === 1 ? quociente : quociente.escalar(1 / escala);
}
