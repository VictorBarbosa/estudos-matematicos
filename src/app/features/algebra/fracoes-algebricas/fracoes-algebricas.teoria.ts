import {
  Polinomio,
  binomio,
  operarFracoesComPassos,
  simplificarComPassos,
} from '@core/math';
import { Teoria } from '@core/teoria/models/teoria.model';

export const TEORIA_FRACOES_ALGEBRICAS: readonly Teoria[] = [
  {
    id: 'fracalg.simplificar',
    titulo: 'Simplificar é cancelar FATOR',
    resumo: 'Fatore os dois lados e corte o que aparece nos dois; termo não se corta.',
    definicao:
      'Uma fração algébrica é uma fração comum com polinômio em cima e embaixo, e a regra de ' +
      'simplificar é a mesma de 6/8: corta-se o que MULTIPLICA os dois lados. A diferença é que ' +
      'aqui o que multiplica costuma estar escondido numa soma, e por isso o primeiro passo é ' +
      'sempre fatorar. Em (x² − 9)/(x − 3) não há nada a cortar até escrever (x − 3)(x + 3) em ' +
      'cima; aí o (x − 3) some dos dois lados e sobra x + 3. Já em (x + 3)/3 não há nada a ' +
      'cortar NUNCA: o 3 de cima é termo de uma soma, não fator dela. Esse é o erro mais comum ' +
      'do tópico inteiro, e ele não é de desatenção: é de não enxergar a diferença entre somar ' +
      'e multiplicar.',
    formulas: [
      {
        tex: '\\frac{(x - a)\\,r(x)}{(x - a)\\,s(x)} = \\frac{r(x)}{s(x)}, \\quad x \\neq a',
        legenda: 'Corta-se o fator, e a restrição fica.',
      },
      {
        tex: '\\frac{x + 3}{3} \\neq x + 1',
        legenda: 'O 3 de cima é termo: não se corta com o de baixo.',
      },
    ],
    demonstracao: [
      {
        descricao: 'Fatore o numerador e o denominador: só se cancela FATOR, nunca termo.',
        tex: '\\frac{(x + 3)(x - 3)}{(x - 3)}',
      },
      {
        descricao: 'Antes de cancelar, anote o que o x não pode ser.',
        tex: 'x \\neq 3',
      },
      {
        descricao: 'Cancele os fatores que aparecem dos dois lados.',
        tex: 'x + 3, \\quad x \\neq 3',
        nota: 'As duas expressões não são a mesma função: a de cima não existe em x = 3.',
      },
    ],
    exemplo: {
      enunciado: 'Simplificar (x² − 9)/(x − 3).',
      passos: simplificarComPassos({
        numerador: Polinomio.de(-9, 0, 1),
        denominador: binomio(3),
      }).passos,
    },
    vejaTambem: ['fracalg.restricao', 'fracalg.operacoes'],
  },
  {
    id: 'fracalg.restricao',
    titulo: 'A restrição que o corte esconde',
    resumo: 'Depois de cancelar, o x proibido não está escrito em lugar nenhum.',
    definicao:
      'Cancelar (x − 3) transforma (x² − 9)/(x − 3) em x + 3, e as duas expressões NÃO são a ' +
      'mesma função: a primeira não existe em x = 3, e a segunda vale 6 ali. O cancelamento é ' +
      'legítimo — para todo x diferente de 3, as duas dão o mesmo número —, mas ele apaga a ' +
      'informação de que o 3 estava fora. Por isso a restrição se anota ANTES de cortar, lida ' +
      'no denominador ORIGINAL. É exatamente o buraco que a função racional desenha no gráfico: ' +
      'um ponto que falta, com tudo normal em volta. E é o mesmo motivo pelo qual o limite ' +
      'existe ali: perto de 3 a função se comporta como x + 3, embora em 3 ela não exista.',
    formulas: [
      { tex: '\\frac{x^{2} - 9}{x - 3} = x + 3, \\quad x \\neq 3' },
      { tex: '\\lim_{x \\to 3} \\frac{x^{2} - 9}{x - 3} = 6' },
    ],
    demonstracao: [
      {
        descricao: 'O denominador original diz quem está fora do domínio.',
        tex: 'x - 3 = 0 \\;\\Rightarrow\\; x = 3',
      },
      {
        descricao: 'Depois do corte, nada no que sobrou lembra disso.',
        tex: 'x + 3 ;\\text{existe em todo lugar}',
        nota: 'Por isso a restrição viaja junto: ela é parte da resposta, não um detalhe.',
      },
      {
        descricao: 'O gráfico mostra a diferença: um ponto removido, e nada mais.',
        tex: '\\text{buraco em } (3,\\, 6)',
      },
    ],
    vejaTambem: ['fracalg.simplificar', 'racionais.buraco'],
  },
  {
    id: 'fracalg.operacoes',
    titulo: 'As quatro operações',
    resumo: 'Soma e subtração pedem MMC; produto e quociente, não.',
    definicao:
      'Somar e subtrair frações algébricas é somar e subtrair frações: precisa de denominador ' +
      'comum, e o comum é o MMC — cada fator distinto, no maior expoente em que ele aparece. ' +
      'Multiplicar e dividir NÃO pedem denominador comum: multiplica-se em cima e embaixo, e ' +
      'dividir é multiplicar pelo inverso. Misturar as duas rotas é o segundo erro mais comum ' +
      'do tópico. O terceiro mora na subtração: o numerador de trás vem inteiro entre ' +
      'parênteses, e o menos entra em TODOS os termos dele — esquecer isso produz um resultado ' +
      'plausível, que é o pior tipo de erro.',
    formulas: [
      { tex: '\\frac{a}{p} \\pm \\frac{b}{q} = \\frac{a\\,q \\pm b\\,p}{p\\,q}' },
      { tex: '\\frac{a}{p} \\cdot \\frac{b}{q} = \\frac{a\\,b}{p\\,q}' },
      { tex: '\\frac{a}{p} \\div \\frac{b}{q} = \\frac{a}{p} \\cdot \\frac{q}{b}' },
    ],
    demonstracao: [
      {
        descricao: 'O denominador comum é o MMC: cada fator distinto, no maior expoente.',
        tex: '(x - 2)(x - 3)',
      },
      {
        descricao: 'Multiplique cada numerador pelo que falta ao seu denominador.',
        tex: '\\frac{(x - 3) + (x - 2)}{(x - 2)(x - 3)}',
      },
      {
        descricao: 'Juntando.',
        tex: '\\frac{2x - 5}{(x - 2)(x - 3)}',
        nota: 'Na subtração, o mesmo com um parêntese: o menos entra em todos os termos de trás.',
      },
    ],
    exemplo: {
      enunciado: 'Somar 1/(x − 2) com 1/(x − 3).',
      passos: operarFracoesComPassos(
        { numerador: Polinomio.de(1), denominador: binomio(2) },
        { numerador: Polinomio.de(1), denominador: binomio(3) },
        'somar',
      ).passos,
    },
    vejaTambem: ['fracalg.simplificar', 'fracalg.conjugado'],
  },
  {
    id: 'fracalg.conjugado',
    titulo: 'Racionalizar com o conjugado',
    resumo: 'Quando a raiz atrapalha, multiplique por 1 escrito do jeito certo.',
    definicao:
      'Quando a fração tem raiz num dos lados, o truque é multiplicar em cima e embaixo pelo ' +
      'CONJUGADO — o mesmo binômio com o sinal do meio trocado. Isso é multiplicar por 1, então ' +
      'não muda nada; mas (a − b)(a + b) = a² − b², e o quadrado come a raiz. É o caminho padrão ' +
      'do limite que dá 0/0 com raiz, como (√(x + 4) − 2)/x: multiplicando pelo conjugado, o ' +
      'numerador vira x, ele cancela com o de baixo, e o limite sai 1/4. O detalhe que decide: ' +
      'conjuga-se o lado que TEM a raiz, que nem sempre é o de baixo — o nome «racionalizar o ' +
      'denominador» engana.',
    formulas: [
      { tex: '(a - b)(a + b) = a^{2} - b^{2}' },
      {
        tex: '\\frac{\\sqrt{x + 4} - 2}{x} \\cdot \\frac{\\sqrt{x + 4} + 2}{\\sqrt{x + 4} + 2} = \\frac{x}{x\\left(\\sqrt{x + 4} + 2\\right)}',
      },
      { tex: '= \\frac{1}{\\sqrt{x + 4} + 2}, \\quad x \\neq 0' },
    ],
    demonstracao: [
      {
        descricao: 'Multiplique em cima e embaixo pelo conjugado: é multiplicar por 1.',
        tex: '\\frac{\\sqrt{x + 4} - 2}{x} \\cdot \\frac{\\sqrt{x + 4} + 2}{\\sqrt{x + 4} + 2}',
      },
      {
        descricao: 'O produto da soma pela diferença come a raiz.',
        tex: '\\left(\\sqrt{x + 4}\\right)^{2} - 2^{2} = x + 4 - 4 = x',
      },
      {
        descricao: 'Agora há fator comum, e ele cancela.',
        tex: '\\frac{x}{x\\left(\\sqrt{x + 4} + 2\\right)} = \\frac{1}{\\sqrt{x + 4} + 2}, \\quad x \\neq 0',
        nota: 'Em x = 0 a expressão original não existe; o limite ali, sim, e vale 1/4.',
      },
    ],
    vejaTambem: ['fracalg.simplificar', 'limites.tecnicas'],
  },
];
