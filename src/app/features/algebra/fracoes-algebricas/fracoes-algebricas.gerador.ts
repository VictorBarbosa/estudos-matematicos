import { moldesDe, textoDoMolde } from '@core/enunciados/moldes/moldes.model';
import {
  Polinomio,
  binomio,
  fracaoParaTex,
  operarFracoesComPassos,
  restricoes,
  simplificarComPassos,
  type FracaoAlgebrica,
  type OperacaoDeFracao,
} from '@core/math';
import { Rng } from '@core/treino/rng/rng';
import { analisarNumero, numeroComCasas } from '@core/treino/resposta-numerica/resposta-numerica';
import {
  Exercicio,
  GeradorExercicio,
  Nivel,

  semColisoes,
} from '@core/treino/models/treino.model';

const { saoEquivalentes: proximos, formatar } = numeroComCasas(3, 1e-4);

type Pergunta = 'restricao' | 'simplificar' | 'operacao';

const PERGUNTAS_POR_NIVEL: Readonly<Record<Nivel, readonly Pergunta[]>> = {
  // A restrição primeiro: é a lição que o resto do tópico pressupõe.
  facil: ['restricao', 'simplificar'],
  medio: ['restricao', 'simplificar', 'operacao'],
  dificil: ['simplificar', 'operacao'],
  extremo: ['operacao', 'simplificar'],
};

/**
 * Frações algébricas.
 *
 * ## Por que as respostas são números
 *
 * O resultado natural destes exercícios é uma EXPRESSÃO, e o campo de resposta
 * do site recebe texto que vira número. Em vez de inventar um analisador de
 * polinômio só para cá — e com ele uma lista nova de formas aceitas —, cada
 * pergunta termina num número que só sai depois da álgebra: o valor proibido,
 * ou o valor da expressão já simplificada num ponto.
 *
 * As armadilhas é que fazem o exercício discriminar: quem cancela TERMO em vez
 * de fator, quem soma numeradores com numeradores, quem esquece o sinal da
 * subtração — todos chegam a números diferentes, e cada um recebe o seu
 * diagnóstico.
 */
export const geradorFracoesAlgebricas: GeradorExercicio<number> = {
  topicoId: 'fracoes-algebricas',
  formatoResposta: 'um número, ex.: 8 ou -1,5',

  gerar(nivel: Nivel, rng: Rng): Exercicio<number> {
    const pergunta = rng.escolher(PERGUNTAS_POR_NIVEL[nivel]);

    if (pergunta === 'restricao') {
      return exercicioDaRestricao(nivel, rng);
    }

    return pergunta === 'simplificar'
      ? exercicioDeSimplificar(nivel, rng)
      : exercicioDeOperacao(nivel, rng);
  },

  analisar: analisarNumero,
  saoEquivalentes: proximos,
  formatar,
};

/** Duas raízes distintas e pequenas, que é o que cabe num enunciado. */
function duasRaizes(rng: Rng, limite: number): readonly [number, number] {
  const primeira = rng.inteiro(1, limite) * rng.sinal();
  let segunda = rng.inteiro(1, limite) * rng.sinal();

  // Sem laço de rejeição: se calhar igual, desloca-se de um.
  if (segunda === primeira) {
    segunda = primeira + 1;
  }

  return [primeira, segunda];
}

/**
 * «Qual é o maior valor que x não pode assumir?»
 *
 * A pergunta mais simples do tópico e a mais importante: ela é a única que
 * continua valendo depois de simplificar, porque é exatamente a informação que
 * o cancelamento apaga.
 */
function exercicioDaRestricao(nivel: Nivel, rng: Rng): Exercicio<number> {
  const [a, b] = duasRaizes(rng, nivel === 'facil' ? 5 : 8);
  const zeroDeCima = rng.inteiro(1, 6) * rng.sinal();

  const fracao: FracaoAlgebrica = {
    numerador: binomio(zeroDeCima),
    denominador: binomio(a).multiplicar(binomio(b)),
  };

  const proibidos = restricoes(fracao.denominador);
  const gabarito = Math.max(...proibidos);
  const molde = moldesDe('fracoes-algebricas', 'restricao')[0]!;
  const valores = {};

  return {
    id: `fracalg-restricao-${a}-${b}-${zeroDeCima}-${rng.inteiro(0, 9999)}`,
    nivel,
    enunciado: textoDoMolde(molde, valores, 'pt'),
    traducoes: {
      fr: { enunciado: textoDoMolde(molde, valores, 'fr'), dica: DICA_RESTRICAO.fr },
      en: { enunciado: textoDoMolde(molde, valores, 'en'), dica: DICA_RESTRICAO.en },
    },
    enunciadoTex: fracaoParaTex(fracao),
    gabarito,
    resolucao: {
      resultado: gabarito,
      passos: [
        {
          descricao: 'O que proíbe um valor é o DENOMINADOR zerar: divisão por zero não existe.',
          tex: `${fracao.denominador.paraTex()} = 0`,
        },
        {
          descricao: 'As raízes do denominador são os valores de fora do domínio.',
          tex: proibidos.map((raiz) => `x \\neq ${raiz}`).join(' \\qquad '),
          nota: 'O numerador não proíbe nada: ele zerando, a fração vale zero, e zero é um valor.',
        },
        { descricao: 'A pergunta quer o maior deles.', tex: `x = ${gabarito}` },
      ],
    },
    conceitos: ['fracalg.restricao'],
    armadilhas: semColisoes(
      [
        {
          resposta: zeroDeCima,
          diagnostico:
            'Esse é o zero do NUMERADOR. Ele não proíbe nada: ali a fração vale zero, e zero é ' +
            'um valor perfeitamente possível. Quem proíbe é o denominador.',
          diagnosticoTraducoes: {
            fr:
              'C’est le zéro du NUMÉRATEUR. Il n’interdit rien : là, la fraction vaut zéro, et ' +
              'zéro est une valeur tout à fait possible. C’est le dénominateur qui interdit.',
            en:
              'That is the NUMERATOR’s zero. It forbids nothing: there the fraction is zero, and ' +
              'zero is a perfectly possible value. It is the denominator that forbids.',
          },
          passo: 0,
          conceito: 'fracalg.restricao',
        },
        {
          resposta: Math.min(...proibidos),
          diagnostico: 'Esse é o OUTRO valor proibido: a pergunta pede o maior dos dois.',
          diagnosticoTraducoes: {
            fr: 'C’est l’AUTRE valeur interdite : la question demande la plus grande des deux.',
            en: 'That is the OTHER forbidden value: the question asks for the larger of the two.',
          },
          passo: 2,
          conceito: 'fracalg.restricao',
        },
      ],
      gabarito,
      proximos,
    ),
    dica: DICA_RESTRICAO.pt,
  };
}

/**
 * «Simplifique e calcule em x = k.»
 *
 * O número final sairia também substituindo direto na fração original — e isso
 * não é defeito: quem faz assim acerta, e acertar é o objetivo. O que o
 * exercício discrimina são os ERROS de simplificação, e cada um deles leva a um
 * número diferente, com o seu diagnóstico.
 */
function exercicioDeSimplificar(nivel: Nivel, rng: Rng): Exercicio<number> {
  const comum = rng.inteiro(1, 6) * rng.sinal();
  const outro = comum + rng.inteiro(1, 5);

  // (x − comum)(x − outro) / (x − comum): o fator comum é o que se corta.
  const fracao: FracaoAlgebrica = {
    numerador: binomio(comum).multiplicar(binomio(outro)),
    denominador: binomio(comum),
  };

  const analise = simplificarComPassos(fracao);
  const simplificada = analise.resultado.numerador;

  // O ponto de avaliação evita o valor proibido, que não existe na original.
  const x = rng.inteiro(1, 9) * rng.sinal() + (nivel === 'facil' ? 0 : 10);
  const ponto = x === comum ? x + 1 : x;
  const gabarito = simplificada.avaliar(ponto);

  const molde = moldesDe('fracoes-algebricas', 'simplificar')[0]!;
  const valores = { x: ponto };

  return {
    id: `fracalg-simplificar-${comum}-${outro}-${ponto}-${rng.inteiro(0, 9999)}`,
    nivel,
    enunciado: textoDoMolde(molde, valores, 'pt'),
    traducoes: {
      fr: { enunciado: textoDoMolde(molde, valores, 'fr'), dica: DICA_SIMPLIFICAR.fr },
      en: { enunciado: textoDoMolde(molde, valores, 'en'), dica: DICA_SIMPLIFICAR.en },
    },
    enunciadoTex: fracaoParaTex(fracao),
    gabarito,
    resolucao: {
      resultado: gabarito,
      passos: [
        ...analise.passos,
        {
          descricao: 'Com a expressão simplificada, o valor pedido sai direto.',
          tex: `x = ${ponto} \\;\\Rightarrow\\; ${gabarito}`,
        },
      ],
    },
    conceitos: ['fracalg.simplificar', 'fracalg.restricao'],
    armadilhas: semColisoes(
      [
        {
          // Cancelar o termo em vez do fator: some o «−comum» de cima e de baixo.
          resposta: ponto * outro === 0 ? outro : (ponto - outro) * ponto,
          diagnostico:
            'Parece que o corte foi de TERMO, e não de fator. Só se cancela o que MULTIPLICA os ' +
            'dois lados inteiros — em (x + 3)/3 não há nada a cortar.',
          diagnosticoTraducoes: {
            fr:
              'La simplification semble avoir porté sur un TERME, pas sur un facteur. On ne ' +
              'simplifie que ce qui MULTIPLIE les deux côtés entiers — dans (x + 3)/3, rien à couper.',
            en:
              'The cancelling looks like it hit a TERM, not a factor. Only what MULTIPLIES both ' +
              'whole sides cancels — in (x + 3)/3 there is nothing to cut.',
          },
          passo: 0,
          conceito: 'fracalg.simplificar',
        },
        {
          resposta: fracao.numerador.avaliar(ponto),
          diagnostico:
            'Esse é só o numerador: o denominador ficou pelo caminho. Simplificar não é apagar ' +
            'o de baixo, é cortar o fator que está nos dois.',
          diagnosticoTraducoes: {
            fr:
              'C’est seulement le numérateur : le dénominateur est resté en route. Simplifier ' +
              'n’est pas effacer le bas, c’est couper le facteur présent des deux côtés.',
            en:
              'That is just the numerator: the denominator got left behind. Simplifying is not ' +
              'erasing the bottom, it is cancelling the factor present on both sides.',
          },
          passo: 2,
          conceito: 'fracalg.simplificar',
        },
      ],
      gabarito,
      proximos,
    ),
    dica: DICA_SIMPLIFICAR.pt,
  };
}

/** «Efetue e simplifique»: as quatro operações, com o MMC onde ele cabe. */
function exercicioDeOperacao(nivel: Nivel, rng: Rng): Exercicio<number> {
  const operacao: OperacaoDeFracao = rng.escolher(
    nivel === 'extremo'
      ? (['somar', 'subtrair', 'multiplicar', 'dividir'] as const)
      : (['somar', 'subtrair'] as const),
  );

  const [a, b] = duasRaizes(rng, 6);
  const primeira: FracaoAlgebrica = { numerador: Polinomio.de(1), denominador: binomio(a) };
  const segunda: FracaoAlgebrica = { numerador: Polinomio.de(1), denominador: binomio(b) };

  const analise = operarFracoesComPassos(primeira, segunda, operacao);
  const { numerador, denominador } = analise.resultado;

  // Longe das duas raízes: ali a expressão não existe, e a pergunta seria vazia.
  const ponto = Math.max(a, b) + rng.inteiro(2, 6);
  const gabarito = numerador.avaliar(ponto) / denominador.avaliar(ponto);

  const sinal = { somar: '+', subtrair: '-', multiplicar: '\\cdot', dividir: '\\div' }[operacao];
  const contaTex = `${fracaoParaTex(primeira)} ${sinal} ${fracaoParaTex(segunda)}`;

  const molde = moldesDe('fracoes-algebricas', 'operacao')[0]!;
  const valores = { x: ponto };

  const somandoTudo =
    (primeira.numerador.avaliar(ponto) + segunda.numerador.avaliar(ponto)) /
    (primeira.denominador.avaliar(ponto) + segunda.denominador.avaliar(ponto));

  return {
    id: `fracalg-${operacao}-${a}-${b}-${ponto}-${rng.inteiro(0, 9999)}`,
    nivel,
    enunciado: textoDoMolde(molde, valores, 'pt'),
    traducoes: {
      fr: { enunciado: textoDoMolde(molde, valores, 'fr'), dica: DICA_OPERACAO.fr },
      en: { enunciado: textoDoMolde(molde, valores, 'en'), dica: DICA_OPERACAO.en },
    },
    enunciadoTex: contaTex,
    gabarito,
    resolucao: {
      resultado: gabarito,
      passos: [
        ...analise.passos,
        {
          descricao: 'Com o resultado na mão, o valor pedido sai direto.',
          tex: `x = ${ponto} \\;\\Rightarrow\\; ${formatar(gabarito)}`,
        },
      ],
    },
    conceitos: ['fracalg.operacoes', 'fracalg.simplificar'],
    armadilhas: semColisoes(
      [
        {
          resposta: somandoTudo,
          diagnostico:
            'Numerador com numerador e denominador com denominador: essa conta não existe. ' +
            'Somar frações pede denominador COMUM, e só os numeradores se somam depois disso.',
          diagnosticoTraducoes: {
            fr:
              'Numérateur avec numérateur et dénominateur avec dénominateur : ce calcul n’existe ' +
              'pas. Additionner des fractions demande un dénominateur COMMUN, et seuls les ' +
              'numérateurs s’additionnent ensuite.',
            en:
              'Numerator with numerator and denominator with denominator: that operation does ' +
              'not exist. Adding fractions needs a COMMON denominator, and only the numerators ' +
              'add after that.',
          },
          passo: 1,
          conceito: 'fracalg.operacoes',
        },
        ...(operacao === 'subtrair'
          ? [
              {
                // O sinal que não entrou no segundo numerador.
                resposta:
                  (primeira.numerador.avaliar(ponto) * binomio(b).avaliar(ponto) +
                    segunda.numerador.avaliar(ponto) * binomio(a).avaliar(ponto)) /
                  denominador.avaliar(ponto),
                diagnostico:
                  'O menos não entrou em todo o numerador de trás. Ele vale para TODOS os termos ' +
                  'daquele parêntese, e é por isso que o parêntese se escreve.',
                diagnosticoTraducoes: {
                  fr:
                    'Le moins n’est pas entré dans tout le numérateur de derrière. Il vaut pour ' +
                    'TOUS les termes de cette parenthèse, et c’est pour cela qu’on l’écrit.',
                  en:
                    'The minus did not reach the whole back numerator. It applies to ALL the ' +
                    'terms in that bracket, which is why the bracket is written.',
                },
                passo: 2,
                conceito: 'fracalg.operacoes',
              },
            ]
          : []),
      ],
      gabarito,
      proximos,
    ),
    dica: DICA_OPERACAO.pt,
  };
}

const DICA_RESTRICAO = {
  pt: 'Quem proíbe um valor é o denominador zerando. Procure as raízes dele.',
  fr: 'Ce qui interdit une valeur, c’est le dénominateur qui s’annule. Cherchez ses racines.',
  en: 'What forbids a value is the denominator vanishing. Look for its roots.',
};

const DICA_SIMPLIFICAR = {
  pt: 'Fatore os dois lados primeiro: só se cancela o que MULTIPLICA cada lado inteiro.',
  fr: 'Factorisez d’abord les deux côtés : on ne simplifie que ce qui MULTIPLIE chaque côté entier.',
  en: 'Factor both sides first: only what MULTIPLIES each whole side can be cancelled.',
};

const DICA_OPERACAO = {
  pt: 'Soma e subtração pedem denominador comum; produto e quociente, não.',
  fr: 'L’addition et la soustraction demandent un dénominateur commun ; le produit et le quotient, non.',
  en: 'Adding and subtracting need a common denominator; multiplying and dividing do not.',
};
