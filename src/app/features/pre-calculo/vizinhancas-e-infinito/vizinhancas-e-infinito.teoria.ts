import { Teoria } from '@core/teoria/models/teoria.model';

export const TEORIA_VIZINHANCAS: readonly Teoria[] = [
  {
    id: 'vizinhancas.epsilon-delta',
    titulo: 'Épsilon e delta',
    resumo: 'A definição formal do limite, como um desafio e uma resposta.',
    definicao:
      'Dizer que o limite é L significa: para qualquer margem de erro ε que alguém exija em ' +
      'torno de L, consigo encontrar uma vizinhança δ em torno de a dentro da qual a função ' +
      'respeita essa margem. É um jogo — o desafiante escolhe ε, eu respondo com δ.',
    formulas: [
      {
        tex: '\\forall \\varepsilon > 0,\\; \\exists \\delta > 0 : 0 < |x - a| < \\delta \\Rightarrow |f(x) - L| < \\varepsilon',
      },
    ],
    demonstracao: [
      {
        descricao: 'O ε delimita uma faixa horizontal em torno do valor-limite.',
        tex: 'L - \\varepsilon < f(x) < L + \\varepsilon',
      },
      {
        descricao: 'O δ delimita uma faixa vertical em torno do ponto.',
        tex: 'a - \\delta < x < a + \\delta',
      },
      {
        descricao: 'O limite existe se, por menor que seja ε, há um δ que mantém a curva na faixa.',
        tex:
          '\\forall \\varepsilon > 0 \\;\\exists\\, \\delta > 0: \\; 0 < |x - a| < \\delta \\;\\Rightarrow\\; |f(x) - L| < \\varepsilon',
        nota: 'Quanto mais apertada a exigência, mais estreita a vizinhança — mas sempre existe uma.',
      },
      {
        descricao: 'O "0 < |x − a|" exclui o próprio ponto da verificação.',
        tex: '0 < |x - a|',
        nota: 'É por isso que o limite pode existir mesmo onde a função não está definida.',
      },
    ],
    vejaTambem: ['vizinhancas.infinito', 'limite.intuicao'],
  },
  {
    id: 'vizinhancas.infinito',
    titulo: 'Comportamento no infinito',
    resumo: 'O que acontece quando x cresce sem parar.',
    definicao:
      'Limites no infinito descrevem a tendência de longo prazo da função. Numa razão de ' +
      'polinômios, quem decide é a comparação entre os graus: o termo de maior grau domina ' +
      'todos os outros quando x fica grande.',
    formulas: [
      { tex: '\\lim_{x \\to \\infty} \\frac{1}{x} = 0' },
      {
        tex: '\\lim_{x \\to \\infty} \\frac{a_nx^{n} + \\cdots}{b_mx^{m} + \\cdots} = \\begin{cases} 0 & n < m \\\\ \\frac{a_n}{b_m} & n = m \\\\ \\pm\\infty & n > m \\end{cases}',
      },
    ],
    demonstracao: [
      {
        descricao: 'Dividindo numerador e denominador pela maior potência presente.',
        tex: '\\frac{2x + 1}{x + 3} = \\frac{2 + \\frac{1}{x}}{1 + \\frac{3}{x}}',
      },
      {
        descricao: 'Todos os termos com 1/x tendem a zero.',
        tex: '\\frac{1}{x} \\to 0 \\quad \\text{quando} \\quad x \\to \\infty',
      },
      {
        descricao: 'Sobram apenas os coeficientes dos termos de maior grau.',
        tex: '\\to \\frac{2}{1} = 2',
        nota: 'Essa é a assíntota horizontal: a reta que a curva persegue no infinito.',
      },
    ],
    exemplo: {
      enunciado: 'Calcule o limite de (3x² + 2x)/(x² − 5) quando x → ∞.',
      passos: [
        {
          descricao: 'Dividimos em cima e embaixo pela maior potência do denominador, x².',
          tex: '\\frac{3x^{2} + 2x}{x^{2} - 5} = \\frac{3 + \\frac{2}{x}}{1 - \\frac{5}{x^{2}}}',
        },
        {
          descricao: 'Com x cada vez maior, as frações com x embaixo vão a zero.',
          tex: '\\lim_{x \\to \\infty} \\frac{3 + \\frac{2}{x}}{1 - \\frac{5}{x^{2}}} = \\frac{3 + 0}{1 - 0} = 3',
          nota: 'Mesmo grau em cima e embaixo: o limite é a razão dos coeficientes líderes, 3/1.',
        },
      ],
    },
    vejaTambem: ['vizinhancas.epsilon-delta', 'vizinhancas.assintotas'],
  },
  {
    id: 'vizinhancas.assintotas',
    titulo: 'Assíntotas',
    resumo: 'Retas das quais a curva se aproxima tanto quanto se queira.',
    definicao:
      'Uma assíntota horizontal aparece quando a função tende a um valor fixo no infinito. ' +
      'Ela pode ser CRUZADA pelo caminho: (2x² + x)/(x² + 1) tem assíntota y = 2 e vale ' +
      'exatamente 2 em x = 2. O que a assíntota promete é a aproximação no infinito, não que a ' +
      'curva nunca a toque. Uma vertical aparece onde a função explode — tipicamente onde um ' +
      'denominador zera e o fator não cancela com o numerador.',
    formulas: [
      {
        tex: '\\lim_{x \\to \\pm\\infty} f(x) = L \\;\\Rightarrow\\; y = L \\;\\text{é assíntota horizontal}',
      },
      {
        tex: '\\lim_{x \\to a} f(x) = \\pm\\infty \\;\\Rightarrow\\; x = a \\;\\text{é assíntota vertical}',
      },
    ],
    demonstracao: [
      {
        descricao: 'Em 1/x, o denominador zera na origem.',
        tex: '\\lim_{x \\to 0^{+}} \\frac{1}{x} = +\\infty \\qquad \\lim_{x \\to 0^{-}} \\frac{1}{x} = -\\infty',
      },
      {
        descricao: 'A curva se afasta indefinidamente da reta x = 0, sem tocá-la.',
        tex: 'x = 0 \\;\\text{é assíntota vertical}',
      },
      {
        descricao: 'Longe da origem, a mesma função se aproxima do eixo horizontal.',
        tex: '\\lim_{x \\to \\pm\\infty} \\frac{1}{x} = 0 \\;\\Rightarrow\\; y = 0 \\;\\text{é assíntota horizontal}',
      },
      {
        descricao:
          'Zerar junto não basta: cancele o fator o máximo que der e veja se o denominador ainda zera.',
        tex: '\\frac{x^{2}-1}{x-1} \\;\\text{tem buraco em } x = 1 \\qquad \\frac{x-3}{(x-3)^{2}} \\;\\text{tem assíntota em } x = 3',
      },
    ],
    vejaTambem: ['vizinhancas.infinito', 'limite.lateral'],
  },
];
