import { moldesDe, textoDoMolde, traducoesDoMolde } from '@core/enunciados/moldes/moldes.model';
import { No, avaliar, expressaoParaTex, numero, op, resolverExpressaoComPassos } from '@core/math';
import { Rng } from '@core/treino/rng/rng';
import { analisarValorSimples } from '@core/treino/resposta-numerica/resposta-numerica';
import {
  Exercicio,
  GeradorExercicio,
  Nivel,
  SEM_FORMULA,
  semColisoes,
} from '@core/treino/models/treino.model';
import {
  CONTEXTOS_POR_NIVEL,
  Termos,
} from '@features/matematica-basica/operacoes-fundamentais/operacoes-fundamentais.contextos';

const saoIguais = (a: number, b: number): boolean => Math.abs(a - b) < 1e-9;

/**
 * Exercícios de ordem das operações.
 *
 * A armadilha central é sempre a mesma: resolver da esquerda para a direita,
 * ignorando a precedência. Ela é calculada avaliando a mesma expressão numa
 * árvore remontada linearmente — ou seja, exatamente o que o aluno faria.
 */
export const geradorOperacoes: GeradorExercicio<number> = {
  topicoId: 'operacoes-fundamentais',
  formatoResposta: 'um número, ex.: 14 ou -3',

  gerar(nivel: Nivel, rng: Rng): Exercicio<number> {
    /*
     * Metade dos exercícios nasce de uma história.
     *
     * «Resolva 3 + 4 × 5» treina a regra; «comprei 3 cadernos de R$ 4 e paguei
     * R$ 5 de frete» treina o que a regra significa — e é a segunda que aparece
     * na vida. As duas convivem porque a conta simbólica continua sendo o
     * caminho mais curto para a fluência, e a história é a que faz a regra
     * valer alguma coisa.
     */
    const comHistoria = rng.booleano(0.55);

    return comHistoria ? exercicioComHistoria(nivel, rng) : exercicioSimbolico(nivel, rng);
  },

  analisar: analisarValorSimples,

  saoEquivalentes: saoIguais,
  formatar: (valor) =>
    Number(valor.toFixed(6)).toLocaleString('pt-BR', { maximumFractionDigits: 6 }),
};

/**
 * A conta escrita como expressão, sem contexto.
 *
 * A fórmula ao lado do enunciado é a própria pergunta: não há o que montar,
 * só a ordem a respeitar.
 */
function exercicioSimbolico(nivel: Nivel, rng: Rng): Exercicio<number> {
  const { arvore, termos } = sortearExpressao(nivel, rng);

  const resolucao = resolverExpressaoComPassos(arvore);
  const gabarito = resolucao.resultado;

  return {
    id: `operacoes-simbolico-${nivel}-${rng.inteiro(0, 99999)}`,
    nivel,
    enunciado: textoDoMolde(moldesDe('operacoes-fundamentais', 'forma-1')[0]!, {}, 'pt'),
    /*
     * As traduções saem do MESMO molde do enunciado, com o idioma pedido.
     *
     * Antes elas vinham de dois moldes extras (`forma-2` e `forma-3`) que
     * guardavam o francês e o inglês no campo `br`, porque o molde não tinha
     * onde pôr tradução — o gerador os lia como se fossem português. Agora que
     * o molde tem `fr` e `en`, os dois arquivos não têm mais razão de existir.
     */
    traducoes: {
      fr: {
        enunciado: textoDoMolde(moldesDe('operacoes-fundamentais', 'forma-1')[0]!, {}, 'fr'),
        dica: 'Que faut-il calculer en premier dans cette expression ?',
      },
      en: {
        enunciado: textoDoMolde(moldesDe('operacoes-fundamentais', 'forma-1')[0]!, {}, 'en'),
        dica: 'What has to be computed first in this expression?',
      },
    },
    enunciadoTex: `${expressaoParaTex(arvore)} = \\;?`,
    gabarito,
    resolucao,
    conceitos: ['operacoes.ordem', 'operacoes.sinais'],
    armadilhas: semColisoes(
      [
        armadilhaDaLeituraLinear(termos, gabarito),
        ...(gabarito < 0 ? [armadilhaDoSinalPerdido(gabarito)] : []),
      ],
      gabarito,
      saoIguais,
    ),
    dica: nivel === 'facil' ? 'O que deve ser resolvido primeiro nessa expressão?' : undefined,
  };
}

/**
 * A conta escondida numa situação real.
 *
 * O enunciado NÃO mostra a expressão: montá-la é metade do exercício, e é
 * justamente a parte em que a precedência deixa de ser um regulamento e passa
 * a ser a descrição de uma situação. A conta aparece na resolução, depois da
 * resposta, que é quando ela ensina.
 */
function exercicioComHistoria(nivel: Nivel, rng: Rng): Exercicio<number> {
  const contexto = rng.escolher(CONTEXTOS_POR_NIVEL[nivel])(rng, nivel);

  const resolucao = resolverExpressaoComPassos(contexto.arvore);
  const gabarito = resolucao.resultado;

  return {
    id: `operacoes-historia-${nivel}-${rng.inteiro(0, 99999)}`,
    nivel,
    enunciado: contexto.texto.enunciado,
    traducoes: contexto.texto.traducoes,
    dica:
      contexto.texto.dica ??
      'Escreva a conta que a situação descreve, respeitando o que se repete e o que é cobrado ' +
        'uma vez só, e resolva na ordem das operações.',
    enunciadoTex: SEM_FORMULA,
    gabarito,
    resolucao,
    conceitos: ['operacoes.ordem', 'operacoes.sinais'],
    armadilhas: semColisoes(
      [armadilhaDaLeituraLinear(contexto.termos, gabarito)],
      gabarito,
      saoIguais,
    ),
  };
}

/**
 * O erro de quem lê a conta na ordem em que ela foi escrita.
 *
 * Calculado de verdade — avaliando a mesma árvore numa leitura linear —, e não
 * somando dois a mais: o diagnóstico só aparece quando o aluno chega ao valor
 * que essa leitura produz.
 */
function armadilhaDaLeituraLinear(termos: Termos, gabarito: number) {
  return {
    resposta: avaliarLinearmente(termos),
    diagnostico:
      'Você resolveu da esquerda para a direita, na ordem em que a conta aparece. ' +
      'Multiplicação, divisão e potências têm prioridade sobre adição e subtração, ' +
      'independentemente da posição em que estão escritas.',
    diagnosticoTraducoes: {
      fr:
        'Vous avez calculé de gauche à droite, dans l’ordre d’écriture. La multiplication, la ' +
        'division et les puissances passent avant l’addition et la soustraction, quelle que ' +
        'soit leur position.',
      en:
        'You computed left to right, in the order written. Multiplication, division and powers ' +
        'come before addition and subtraction, whatever their position.',
    },
    passo: 1,
    conceito: 'operacoes.ordem',
  } as const;
}

/**
 * O sinal que some no caminho.
 *
 * Quando a conta dá negativo, o erro mais frequente não é de ordem: é chegar ao
 * número certo e escrevê-lo positivo, porque «o resultado é esse tanto». Vale
 * para toda expressão de resposta negativa, e é por isso que a armadilha nasce
 * do gabarito, e não da forma sorteada.
 */
function armadilhaDoSinalPerdido(gabarito: number) {
  return {
    resposta: -gabarito,
    diagnostico:
      'O número está certo e o sinal, não. Conta que termina abaixo de zero responde ' +
      'negativo: o sinal faz parte da resposta, não é enfeite.',
    diagnosticoTraducoes: {
      fr:
        'Le nombre est bon, le signe ne l’est pas. Un calcul qui finit sous zéro répond ' +
        'négatif : le signe fait partie de la réponse, ce n’est pas un ornement.',
      en:
        'The number is right and the sign is not. A computation that ends below zero answers ' +
        'negative: the sign is part of the answer, not decoration.',
    },
    passo: 1,
    conceito: 'operacoes.sinais',
  } as const;
}

/** Um termo da expressão, guardado na ordem em que foi escrito. */
interface Termo {
  readonly operador: '+' | '-' | '*' | '/';
  readonly valor: No;
}

interface ExpressaoSorteada {
  readonly arvore: No;
  /** Primeiro valor e a sequência de operações, para simular a leitura linear. */
  readonly termos: { readonly inicial: No; readonly seguintes: readonly Termo[] };
}

function sortearExpressao(nivel: Nivel, rng: Rng): ExpressaoSorteada {
  const pequeno = (): number => rng.inteiro(2, 9);

  /*
   * Um terço das expressões passa por um negativo.
   *
   * A teoria deste tópico já ensina a regra de sinais, e nenhum exercício a
   * cobrava: `pequeno()` sorteia de 2 a 9, e o resultado nunca descia de zero.
   * O erro de sinal é o que mais reaparece depois, na Álgebra, e treiná-lo aqui
   * é mais barato do que consertá-lo lá.
   *
   * O negativo nasce de um parêntese que dá resultado negativo, e não de um
   * literal com menos: assim a expressão continua legível — `-2 * (3 - 7)`, e
   * não `-2 * -4` — e é a mesma forma que o exemplo da teoria usa.
   */
  if (rng.booleano(1 / 3)) {
    return sortearComSinais(nivel, rng, pequeno);
  }

  if (nivel === 'facil') {
    // a + b × c — o caso mínimo em que a precedência muda o resultado.
    const [a, b, c] = [pequeno(), pequeno(), pequeno()];
    const operador = rng.booleano() ? '+' : '-';
    const arvore = op(operador, numero(a), op('*', numero(b), numero(c)));

    return {
      arvore,
      termos: {
        inicial: numero(a),
        seguintes: [
          { operador, valor: numero(b) },
          { operador: '*', valor: numero(c) },
        ],
      },
    };
  }

  if (nivel === 'medio') {
    // a + b × c - d, ou com parênteses conduzindo a outra leitura.
    const [a, b, c, d] = [pequeno(), pequeno(), pequeno(), pequeno()];

    if (rng.booleano()) {
      const arvore = op('-', op('+', numero(a), op('*', numero(b), numero(c))), numero(d));
      return {
        arvore,
        termos: {
          inicial: numero(a),
          seguintes: [
            { operador: '+', valor: numero(b) },
            { operador: '*', valor: numero(c) },
            { operador: '-', valor: numero(d) },
          ],
        },
      };
    }

    const arvore = op('*', op('+', numero(a), numero(b)), numero(c));
    return {
      arvore,
      termos: {
        inicial: numero(a),
        seguintes: [
          { operador: '+', valor: numero(b) },
          { operador: '*', valor: numero(c) },
        ],
      },
    };
  }

  // Difícil: potência e parênteses na mesma expressão.
  const [a, b, c, d] = [pequeno(), rng.inteiro(2, 6), rng.inteiro(1, 4), pequeno()];
  const potencia = op('^', op('-', numero(b), numero(c)), numero(2));
  const arvore = op('+', numero(a), op('*', numero(d), potencia));

  return {
    arvore,
    termos: {
      inicial: numero(a),
      seguintes: [
        { operador: '+', valor: numero(d) },
        { operador: '*', valor: potencia },
      ],
    },
  };
}

/**
 * Avalia ignorando a precedência, como quem lê a conta da esquerda para a
 * direita. É exatamente o erro que a armadilha quer reconhecer.
 */
function avaliarLinearmente({ inicial, seguintes }: Termos): number {
  return seguintes.reduce((acumulado, termo) => {
    const valor = avaliar(termo.valor);
    switch (termo.operador) {
      case '+':
        return acumulado + valor;
      case '-':
        return acumulado - valor;
      case '*':
        return acumulado * valor;
      case '/':
        return valor === 0 ? acumulado : acumulado / valor;
      // Ler da esquerda para a direita também trata a potência assim: aplica
      // ao acumulado, em vez de respeitar a base inteira.
      case '^':
        return acumulado ** valor;
    }
  }, avaliar(inicial));
}

/**
 * Uma expressão em que o sinal decide a resposta.
 *
 * O parêntese é montado para dar NEGATIVO: `(3 - 7)`. Multiplicado, ele cobra a
 * regra de sinais; somado, cobra a soma de dívidas, que é a outra metade da
 * regra e aquela em que menos com menos não dá mais.
 */
function sortearComSinais(nivel: Nivel, rng: Rng, pequeno: () => number): ExpressaoSorteada {
  // Dentro do parêntese, o menor primeiro: a diferença sai negativa de propósito.
  const menor = pequeno();
  const maior = menor + rng.inteiro(1, 6);
  const parenteses = op('-', numero(menor), numero(maior));
  const fator = pequeno();

  if (nivel === 'facil') {
    // a × (b − c), com b < c: um produto de sinais diferentes.
    return {
      arvore: op('*', numero(fator), parenteses),
      termos: {
        inicial: numero(fator),
        seguintes: [
          { operador: '*', valor: numero(menor) },
          { operador: '-', valor: numero(maior) },
        ],
      },
    };
  }

  if (nivel === 'medio') {
    // a × (b − c) + d: o negativo precisa sobreviver à soma seguinte.
    const soma = pequeno();
    return {
      arvore: op('+', op('*', numero(fator), parenteses), numero(soma)),
      termos: {
        inicial: numero(fator),
        seguintes: [
          { operador: '*', valor: numero(menor) },
          { operador: '-', valor: numero(maior) },
          { operador: '+', valor: numero(soma) },
        ],
      },
    };
  }

  // (a − b) × (c − d), os dois negativos: é aqui que menos com menos dá mais.
  const outroMenor = pequeno();
  const outroMaior = outroMenor + rng.inteiro(1, 6);

  return {
    arvore: op('*', parenteses, op('-', numero(outroMenor), numero(outroMaior))),
    termos: {
      inicial: numero(menor),
      seguintes: [
        { operador: '-', valor: numero(maior) },
        { operador: '*', valor: numero(outroMenor) },
        { operador: '-', valor: numero(outroMaior) },
      ],
    },
  };
}
