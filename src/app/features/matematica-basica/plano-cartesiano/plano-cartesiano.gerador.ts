import { moldesDe, textoDoMolde } from '@core/enunciados/moldes/moldes.model';
import {
  distanciaComPassos,
  pontoMedio,
  pontoParaTex,
  type Ponto,
} from '@core/math/geometria/analitica/analitica';
import {
  Exercicio,
  GeradorExercicio,
  Nivel,
  semColisoes,
} from '@core/treino/models/treino.model';
import { analisarNumero, numeroComCasas } from '@core/treino/resposta-numerica/resposta-numerica';
import { Rng } from '@core/treino/rng/rng';

const { saoEquivalentes: proximos, formatar } = numeroComCasas(2, 1e-4);

type Pergunta = 'quadrante' | 'distancia' | 'ponto-medio' | 'reflexao';

const PERGUNTAS_POR_NIVEL: Readonly<Record<Nivel, readonly Pergunta[]>> = {
  // O quadrante primeiro: é a leitura do par ordenado, que o resto pressupõe.
  facil: ['quadrante', 'reflexao'],
  medio: ['quadrante', 'reflexao', 'ponto-medio'],
  dificil: ['ponto-medio', 'distancia', 'reflexao'],
  extremo: ['distancia', 'ponto-medio'],
};

/**
 * Plano cartesiano.
 *
 * ## Por que o tópico existe
 *
 * O site falava em reta e em eixo x desde a Equação do 1º grau sem nunca ter
 * ensinado o plano, e 7 das 20 questões do teste de qualificação do MATH 203
 * são daqui. O Laboratório trata a parte de DESENHAR; este tópico trata a de
 * calcular, que é a que entra na trilha, no domínio e nas duas provas.
 *
 * ## As quatro perguntas
 *
 * Quadrante, reflexão, ponto médio e distância — nessa ordem de dificuldade,
 * e cada uma com o erro que lhe é próprio: a ordem do par, o eixo em que se
 * reflete, a média confundida com a diferença, e a diferença esquecida dentro
 * da raiz.
 *
 * As distâncias nascem de ternos pitagóricos para que a resposta seja um
 * inteiro: pedir «5,83» a quem está aprendendo o plano mede o uso da
 * calculadora, não a fórmula.
 */
export const geradorPlanoCartesiano: GeradorExercicio<number> = {
  topicoId: 'plano-cartesiano',
  formatoResposta: 'um número, ex.: 3 ou -2,5',
  formatoRespostaTraducoes: {
    fr: 'un nombre, ex. : 3 ou -2,5',
    en: 'a number, e.g.: 3 or -2.5',
  },

  gerar(nivel: Nivel, rng: Rng): Exercicio<number> {
    const pergunta = rng.escolher(PERGUNTAS_POR_NIVEL[nivel]);

    switch (pergunta) {
      case 'quadrante':
        return exercicioDoQuadrante(nivel, rng);
      case 'reflexao':
        return exercicioDaReflexao(nivel, rng);
      case 'ponto-medio':
        return exercicioDoPontoMedio(nivel, rng);
      default:
        return exercicioDaDistancia(nivel, rng);
    }
  },

  analisar: analisarNumero,
  saoEquivalentes: proximos,
  formatar,
};

/** Uma coordenada não nula: no eixo não há quadrante que valha a pergunta. */
function coordenada(rng: Rng, limite: number): number {
  return rng.inteiro(1, limite) * rng.sinal();
}

/* ───────────────────────── o quadrante ───────────────────────── */

const DICA_QUADRANTE = {
  pt: 'Contam-se no sentido anti-horário, começando pelo canto em que os dois são positivos.',
  fr: 'On les compte dans le sens inverse des aiguilles, à partir du coin où les deux sont positifs.',
  en: 'They are counted counter-clockwise, starting from the corner where both are positive.',
};

function exercicioDoQuadrante(nivel: Nivel, rng: Rng): Exercicio<number> {
  const p: Ponto = { x: coordenada(rng, nivel === 'facil' ? 6 : 9), y: coordenada(rng, 9) };
  const quadrante = p.x > 0 ? (p.y > 0 ? 1 : 4) : p.y > 0 ? 2 : 3;
  // O que sai de ler o par ao contrário — (−3, 2) lido como (2, −3).
  const trocado = p.y > 0 ? (p.x > 0 ? 1 : 4) : p.x > 0 ? 2 : 3;

  const molde = moldesDe('plano-cartesiano', 'quadrante')[0]!;
  const valores = {};

  return {
    id: `plano-quadrante-${p.x}-${p.y}-${rng.inteiro(0, 9999)}`,
    nivel,
    enunciado: textoDoMolde(molde, valores, 'pt'),
    traducoes: {
      fr: { enunciado: textoDoMolde(molde, valores, 'fr'), dica: DICA_QUADRANTE.fr },
      en: { enunciado: textoDoMolde(molde, valores, 'en'), dica: DICA_QUADRANTE.en },
    },
    enunciadoTex: `P = ${pontoParaTex(p)}`,
    gabarito: quadrante,
    resolucao: {
      resultado: quadrante,
      passos: [
        {
          descricao: 'O primeiro número é o horizontal; o segundo, o vertical.',
          tex: `x = ${p.x} \\qquad y = ${p.y}`,
        },
        {
          descricao: 'Os quadrantes se contam no sentido anti-horário, a partir do canto (+, +).',
          tex: `\\text{quadrante } ${quadrante}`,
          nota: 'O segundo quadrante é o de x negativo e y positivo; o quarto é o contrário dele.',
        },
      ],
    },
    conceitos: ['plano.quadrantes', 'plano.coordenadas'],
    armadilhas: semColisoes(
      [
        {
          resposta: trocado,
          diagnostico:
            'Os dois números foram lidos trocados. No par ordenado o primeiro é o horizontal e ' +
            'o segundo é o vertical — é isso que «ordenado» quer dizer.',
          diagnosticoTraducoes: {
            fr:
              'Les deux nombres ont été lus à l’envers. Dans le couple, le premier est ' +
              'l’horizontale et le second la verticale — c’est cela qu’« ordonné » veut dire.',
            en:
              'The two numbers were read swapped. In an ordered pair the first is the ' +
              'horizontal one and the second the vertical one — that is what «ordered» means.',
          },
          passo: 0,
          conceito: 'plano.coordenadas',
        },
      ],
      quadrante,
      proximos,
    ),
    dica: DICA_QUADRANTE.pt,
  };
}

/* ───────────────────────── a reflexão ───────────────────────── */

const DICA_REFLEXAO = {
  pt: 'Refletir no eixo x é virar de cima para baixo: quem muda de sinal é o y.',
  fr: 'Refléter par l’axe des x, c’est retourner de haut en bas : c’est le y qui change de signe.',
  en: 'Reflecting across the x axis flips top to bottom: it is the y that changes sign.',
};

function exercicioDaReflexao(nivel: Nivel, rng: Rng): Exercicio<number> {
  const p: Ponto = { x: coordenada(rng, 8), y: coordenada(rng, nivel === 'facil' ? 6 : 9) };
  const gabarito = -p.y;

  const molde = moldesDe('plano-cartesiano', 'reflexao')[0]!;
  const valores = {};

  return {
    id: `plano-reflexao-${p.x}-${p.y}-${rng.inteiro(0, 9999)}`,
    nivel,
    enunciado: textoDoMolde(molde, valores, 'pt'),
    traducoes: {
      fr: { enunciado: textoDoMolde(molde, valores, 'fr'), dica: DICA_REFLEXAO.fr },
      en: { enunciado: textoDoMolde(molde, valores, 'en'), dica: DICA_REFLEXAO.en },
    },
    enunciadoTex: `P = ${pontoParaTex(p)}`,
    gabarito,
    resolucao: {
      resultado: gabarito,
      passos: [
        {
          descricao: 'O espelho é o próprio eixo x: cada ponto vai para o outro lado dele.',
          tex: `(x,\\, y) \\mapsto (x,\\, -y)`,
        },
        {
          descricao: 'A abscissa não se mexe; a ordenada troca de sinal.',
          tex: `${pontoParaTex(p)} \\mapsto ${pontoParaTex({ x: p.x, y: gabarito })}`,
          nota: 'No eixo y seria o contrário: ali quem troca de sinal é o x.',
        },
      ],
    },
    conceitos: ['plano.coordenadas'],
    armadilhas: semColisoes(
      [
        {
          resposta: p.y,
          diagnostico:
            'A ordenada ficou como estava. Refletir no eixo x vira o ponto de cima para baixo: ' +
            'é o y que muda de sinal.',
          diagnosticoTraducoes: {
            fr:
              'L’ordonnée est restée telle quelle. Refléter par l’axe des x retourne le point ' +
              'de haut en bas : c’est le y qui change de signe.',
            en:
              'The ordinate stayed as it was. Reflecting across the x axis flips the point top ' +
              'to bottom: it is the y that changes sign.',
          },
          passo: 1,
          conceito: 'plano.coordenadas',
        },
        {
          resposta: -p.x,
          diagnostico:
            'Esse é o x trocado de sinal, que é o que acontece ao refletir no eixo Y. A ' +
            'pergunta é sobre o eixo x, e sobre a ordenada.',
          diagnosticoTraducoes: {
            fr:
              'C’est le x au signe inversé, ce qui arrive en reflétant par l’axe des Y. La ' +
              'question porte sur l’axe des x, et sur l’ordonnée.',
            en:
              'That is the x with its sign flipped, which is what reflecting across the Y axis ' +
              'does. The question is about the x axis, and about the ordinate.',
          },
          passo: 0,
          conceito: 'plano.coordenadas',
        },
      ],
      gabarito,
      proximos,
    ),
    dica: DICA_REFLEXAO.pt,
  };
}

/* ───────────────────────── o ponto médio ───────────────────────── */

const DICA_MEDIO = {
  pt: 'O meio é a MÉDIA das pontas: soma e divide por dois, uma coordenada de cada vez.',
  fr: 'Le milieu est la MOYENNE des extrémités : on additionne et on divise par deux.',
  en: 'The midpoint is the AVERAGE of the ends: add and halve, one coordinate at a time.',
};

function exercicioDoPontoMedio(nivel: Nivel, rng: Rng): Exercicio<number> {
  const passo = nivel === 'extremo' ? 1 : 2;
  const a: Ponto = { x: rng.inteiro(-5, 5) * passo, y: rng.inteiro(-5, 5) * passo };
  const b: Ponto = { x: rng.inteiro(-5, 5) * passo, y: rng.inteiro(-5, 5) * passo };

  const meio = pontoMedio(a, b);
  const gabarito = meio.x;

  const molde = moldesDe('plano-cartesiano', 'ponto-medio')[0]!;
  const valores = {};

  return {
    id: `plano-medio-${a.x}-${a.y}-${b.x}-${b.y}-${rng.inteiro(0, 9999)}`,
    nivel,
    enunciado: textoDoMolde(molde, valores, 'pt'),
    traducoes: {
      fr: { enunciado: textoDoMolde(molde, valores, 'fr'), dica: DICA_MEDIO.fr },
      en: { enunciado: textoDoMolde(molde, valores, 'en'), dica: DICA_MEDIO.en },
    },
    enunciadoTex: `A = ${pontoParaTex(a)} \\qquad B = ${pontoParaTex(b)}`,
    gabarito,
    resolucao: {
      resultado: gabarito,
      passos: [
        {
          descricao: 'O meio de um segmento é a média das pontas, coordenada a coordenada.',
          tex: `x_M = \\frac{${a.x} + ${b.x}}{2}`,
        },
        {
          descricao: 'Fazendo a conta.',
          tex: `x_M = ${formatar(gabarito)}`,
          nota: 'Média SOMA e divide. Quem subtrai está calculando a distância, que é outra pergunta.',
        },
      ],
    },
    conceitos: ['plano.ponto-medio'],
    armadilhas: semColisoes(
      [
        {
          resposta: (b.x - a.x) / 2,
          diagnostico:
            'Isso é metade da DIFERENÇA, que é o quanto se anda de A até o meio — não o lugar ' +
            'onde o meio está. O ponto médio soma as pontas e divide por dois.',
          diagnosticoTraducoes: {
            fr:
              'C’est la moitié de la DIFFÉRENCE, c’est-à-dire ce qu’on parcourt de A jusqu’au ' +
              'milieu — pas l’endroit où le milieu se trouve. Le milieu additionne les ' +
              'extrémités et divise par deux.',
            en:
              'That is half the DIFFERENCE — how far you walk from A to the midpoint, not where ' +
              'the midpoint is. The midpoint adds the ends and halves them.',
          },
          passo: 0,
          conceito: 'plano.ponto-medio',
        },
        {
          resposta: a.x + b.x,
          diagnostico: 'Faltou dividir por dois: somadas, as duas abscissas dão o dobro do meio.',
          diagnosticoTraducoes: {
            fr:
              'Il manque la division par deux : additionnées, les deux abscisses donnent le ' +
              'double du milieu.',
            en:
              'The halving is missing: added together, the two abscissas give twice the ' +
              'midpoint.',
          },
          passo: 1,
          conceito: 'plano.ponto-medio',
        },
      ],
      gabarito,
      proximos,
    ),
    dica: DICA_MEDIO.pt,
  };
}

/* ───────────────────────── a distância ───────────────────────── */

/** Ternos pitagóricos: a distância sai inteira, e a conta fica à vista. */
const TERNOS: readonly (readonly [number, number, number])[] = [
  [3, 4, 5],
  [6, 8, 10],
  [5, 12, 13],
  [9, 12, 15],
  [8, 15, 17],
];

const DICA_DISTANCIA = {
  pt: 'É Pitágoras: a distância é a hipotenusa do triângulo que os dois pontos formam.',
  fr: 'C’est Pythagore : la distance est l’hypoténuse du triangle que les deux points forment.',
  en: 'It is Pythagoras: the distance is the hypotenuse of the triangle the two points make.',
};

function exercicioDaDistancia(nivel: Nivel, rng: Rng): Exercicio<number> {
  const [cateto1, cateto2, hipotenusa] = rng.escolher(
    nivel === 'extremo' ? TERNOS : TERNOS.slice(0, 3),
  );

  const a: Ponto = { x: rng.inteiro(-6, 2), y: rng.inteiro(-6, 2) };
  const b: Ponto = { x: a.x + cateto1 * rng.sinal(), y: a.y + cateto2 * rng.sinal() };

  const conta = distanciaComPassos(a, b);
  const molde = moldesDe('plano-cartesiano', 'distancia')[0]!;
  const valores = {};

  return {
    id: `plano-distancia-${a.x}-${a.y}-${b.x}-${b.y}-${rng.inteiro(0, 9999)}`,
    nivel,
    enunciado: textoDoMolde(molde, valores, 'pt'),
    traducoes: {
      fr: { enunciado: textoDoMolde(molde, valores, 'fr'), dica: DICA_DISTANCIA.fr },
      en: { enunciado: textoDoMolde(molde, valores, 'en'), dica: DICA_DISTANCIA.en },
    },
    enunciadoTex: `A = ${pontoParaTex(a)} \\qquad B = ${pontoParaTex(b)}`,
    gabarito: hipotenusa,
    resolucao: conta,
    conceitos: ['plano.distancia'],
    armadilhas: semColisoes(
      [
        {
          resposta: cateto1 + cateto2,
          diagnostico:
            'Somar os dois catetos é andar pelo caminho em L. A distância é a RETA entre os ' +
            'dois pontos, e ela é sempre menor — é o que Pitágoras diz.',
          diagnosticoTraducoes: {
            fr:
              'Additionner les deux côtés, c’est suivre le chemin en L. La distance est la ' +
              'DROITE entre les deux points, et elle est toujours plus courte — c’est ce que ' +
              'dit Pythagore.',
            en:
              'Adding the two legs is walking the L-shaped path. The distance is the straight ' +
              'LINE between the points, and it is always shorter — that is what Pythagoras says.',
          },
          passo: 1,
          conceito: 'plano.distancia',
        },
        {
          resposta: cateto1 * cateto1 + cateto2 * cateto2,
          diagnostico: 'Faltou a raiz: esse número é o quadrado da distância, não a distância.',
          diagnosticoTraducoes: {
            fr: 'Il manque la racine : ce nombre est le carré de la distance, pas la distance.',
            en: 'The root is missing: that number is the square of the distance, not the distance.',
          },
          passo: 2,
          conceito: 'plano.distancia',
        },
      ],
      hipotenusa,
      proximos,
    ),
    dica: DICA_DISTANCIA.pt,
  };
}
