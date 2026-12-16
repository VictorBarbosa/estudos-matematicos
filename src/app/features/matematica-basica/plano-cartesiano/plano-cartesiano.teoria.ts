import { distanciaComPassos } from '@core/math/geometria/analitica/analitica';
import { Teoria } from '@core/teoria/models/teoria.model';

export const TEORIA_PLANO_CARTESIANO: readonly Teoria[] = [
  {
    id: 'plano.coordenadas',
    titulo: 'O par é ORDENADO',
    resumo: 'O primeiro número é o horizontal, o segundo é o vertical, e trocar muda tudo.',
    definicao:
      'Duas retas numéricas cruzadas num ângulo reto: a horizontal é o eixo x, a vertical é o ' +
      'eixo y, e o cruzamento é a origem. Um ponto se diz por dois números, e a ordem deles é ' +
      'parte da informação — (3, −2) e (−2, 3) são lugares diferentes. É por isso que se chama ' +
      'par ORDENADO, e é por isso que a troca dos dois é o erro mais teimoso do plano: ele não ' +
      'deixa rastro na conta, só no desenho. O primeiro número diz quanto andar para o lado, e ' +
      'o segundo, quanto subir.',
    formulas: [
      { tex: 'P = (x,\\, y)', legenda: 'Horizontal primeiro, vertical depois.' },
      { tex: '(3,\\, -2) \\neq (-2,\\, 3)', legenda: 'A ordem é informação.' },
    ],
    demonstracao: [
      {
        descricao: 'Ande no eixo x e depois no eixo y, nessa ordem.',
        tex: '(3,\\, -2)',
      },
      {
        descricao: 'Refletir no eixo x troca o sinal da ordenada; no eixo y, o da abscissa.',
        tex: '(x,\\, y) \\mapsto (x,\\, -y) \\qquad (x,\\, y) \\mapsto (-x,\\, y)',
        nota: 'O espelho é o eixo que dá nome à reflexão, e quem muda é a coordenada do OUTRO eixo.',
      },
    ],
    vejaTambem: ['plano.quadrantes'],
  },
  {
    id: 'plano.quadrantes',
    titulo: 'Os quatro quadrantes',
    resumo: 'Contam-se no sentido anti-horário, a partir do canto em que tudo é positivo.',
    definicao:
      'Os dois eixos cortam o plano em quatro regiões. O primeiro quadrante é o canto onde x e ' +
      'y são positivos, e os outros vêm na sequência girando no sentido anti-horário: o ' +
      'segundo tem x negativo e y positivo, o terceiro tem os dois negativos, e o quarto tem x ' +
      'positivo e y negativo. Saber isso de cor evita conta: antes de calcular um seno ou de ' +
      'resolver uma inequação, o quadrante já diz que sinal esperar, e uma resposta com o ' +
      'sinal errado se pega ali, sem refazer nada.',
    formulas: [
      { tex: 'I: (+,\\, +) \\qquad II: (-,\\, +)', legenda: 'Em cima, da direita para a esquerda.' },
      { tex: 'III: (-,\\, -) \\qquad IV: (+,\\, -)', legenda: 'Embaixo, da esquerda para a direita.' },
    ],
    demonstracao: [
      {
        descricao: 'Os quadrantes se contam no sentido anti-horário, a partir do canto (+, +).',
        tex: '(-3,\\, 2) \\;\\Rightarrow\\; II',
      },
      {
        descricao: 'Sobre um eixo não há quadrante: ali uma das coordenadas é zero.',
        tex: '(0,\\, 5) \\quad (-4,\\, 0)',
        nota: 'A origem não está em quadrante nenhum, e nenhuma pergunta de quadrante deve cair sobre um eixo.',
      },
    ],
    vejaTambem: ['plano.coordenadas', 'circulo.quadrantes'],
  },
  {
    id: 'plano.distancia',
    titulo: 'A distância é Pitágoras',
    resumo: 'Os dois pontos formam um triângulo retângulo, e a distância é a hipotenusa.',
    definicao:
      'Dados dois pontos, a diferença das abscissas é um cateto e a diferença das ordenadas é ' +
      'o outro: eles formam um triângulo retângulo cujos catetos são paralelos aos eixos. A ' +
      'distância é a hipotenusa, e a fórmula é o teorema de Pitágoras escrito com coordenadas ' +
      '— não é fórmula nova para decorar. Dois cuidados: a diferença entra ao QUADRADO, então ' +
      'a ordem da subtração não importa; e a raiz no fim não é enfeite — sem ela o que se tem ' +
      'é o quadrado da distância.',
    formulas: [
      {
        tex: 'd = \\sqrt{(x_B - x_A)^2 + (y_B - y_A)^2}',
        legenda: 'Pitágoras, com coordenadas.',
      },
      { tex: 'd \\leq |\\Delta x| + |\\Delta y|', legenda: 'A reta é sempre menor que o caminho em L.' },
    ],
    demonstracao: distanciaComPassos({ x: 1, y: 2 }, { x: 4, y: 6 }).passos,
    exemplo: {
      enunciado: 'A distância entre (1, 2) e (4, 6).',
      passos: distanciaComPassos({ x: 1, y: 2 }, { x: 4, y: 6 }).passos,
    },
    vejaTambem: ['plano.ponto-medio', 'plano.coordenadas'],
  },
  {
    id: 'plano.ponto-medio',
    titulo: 'O meio é a média',
    resumo: 'Soma as pontas e divide por dois, uma coordenada de cada vez.',
    definicao:
      'O ponto médio de um segmento é a média aritmética das pontas, feita separadamente em ' +
      'cada coordenada. A confusão que custa caro é com a distância: a do meio SOMA e divide, ' +
      'a da distância SUBTRAI e tira raiz. As duas fórmulas se parecem na folha e respondem a ' +
      'perguntas diferentes — uma devolve um LUGAR, a outra devolve um comprimento. Um teste ' +
      'rápido de sanidade: o ponto médio tem de cair entre as duas pontas, em cada eixo.',
    formulas: [
      {
        tex: 'M = \\left(\\frac{x_A + x_B}{2},\; \\frac{y_A + y_B}{2}\\right)',
        legenda: 'Média, coordenada a coordenada.',
      },
    ],
    demonstracao: [
      {
        descricao: 'O meio de um segmento é a média das pontas, coordenada a coordenada.',
        tex: 'M = \\left(\\frac{1 + 7}{2},\; \\frac{2 + 8}{2}\\right)',
      },
      {
        descricao: 'Fazendo a conta.',
        tex: 'M = (4,\\, 5)',
        nota: 'Confira: 4 está entre 1 e 7, e 5 está entre 2 e 8. Se não estiver, a conta foi de distância.',
      },
    ],
    vejaTambem: ['plano.distancia'],
  },
];
