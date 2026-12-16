import { limiteComPassos } from '@core/math';
import { Teoria } from '@core/teoria/models/teoria.model';

export const TEORIA_LIMITES: readonly Teoria[] = [
  {
    id: 'limites.propriedades',
    titulo: 'Propriedades operatórias',
    resumo: 'Se os limites de f e de g existem, o limite distribui sobre as operações.',
    definicao:
      'Se os limites de f e de g existem, eles se comportam bem com as operações: o limite de ' +
      'uma soma é a soma dos limites, e assim por diante. A hipótese não é decoração — sem ela a ' +
      'igualdade falha, e x·(1/x) é o contraexemplo: o limite do produto vale 1 em zero, enquanto ' +
      'o de 1/x não existe. A ressalva seguinte é o quociente, que exige também denominador com ' +
      'limite diferente de zero.',
    formulas: [
      { tex: '\\lim (f \\pm g) = \\lim f \\pm \\lim g' },
      { tex: '\\lim (f \\cdot g) = \\lim f \\cdot \\lim g' },
      { tex: '\\lim \\frac{f}{g} = \\frac{\\lim f}{\\lim g}, \\quad \\lim g \\neq 0' },
    ],
    demonstracao: [
      {
        descricao: 'Se f se aproxima de L e g de M, a soma se aproxima de L + M.',
        tex: 'f \\to L,\\; g \\to M \\;\\Rightarrow\\; f + g \\to L + M',
      },
      {
        descricao: 'Isso permite quebrar limites complicados em partes simples.',
        tex: '\\lim_{x \\to 2}(x^{2} + 3x) = \\lim x^{2} + 3\\lim x = 4 + 6 = 10',
      },
      {
        descricao: 'No quociente, limite nulo no denominador quebra a regra.',
        tex: '\\lim g = 0 \\;\\Rightarrow\\; \\text{a propriedade não se aplica}',
        nota: 'É justamente aí que aparecem as indeterminações interessantes.',
      },
    ],
    exemplo: {
      enunciado: 'Um limite que se resolve por substituição direta.',
      passos: limiteComPassos((x) => x * x + 3 * x, 2, 'x^{2} + 3x').passos,
    },
    vejaTambem: ['limites.tecnicas', 'limites.notaveis'],
  },
  {
    id: 'limites.tecnicas',
    titulo: 'Técnicas para indeterminações',
    resumo: 'Fatorar, racionalizar ou dividir pela maior potência.',
    definicao:
      'Quando a substituição direta dá 0/0 ou ∞/∞, é preciso reescrever a expressão. Três ' +
      'manobras resolvem a maioria dos casos: fatorar e cancelar, multiplicar pelo conjugado ' +
      'e dividir tudo pela maior potência.',
    formulas: [
      { tex: '\\frac{x^{2}-a^{2}}{x-a} = x + a', legenda: 'Fatoração.' },
      {
        tex: '\\frac{\\sqrt{x}-\\sqrt{a}}{x-a} \\cdot \\frac{\\sqrt{x}+\\sqrt{a}}{\\sqrt{x}+\\sqrt{a}}',
        legenda: 'Conjugado.',
      },
    ],
    demonstracao: [
      {
        descricao: 'Na indeterminação 0/0, numerador e denominador têm um fator comum.',
        tex: '\\frac{(x-a) \\cdot g(x)}{(x-a) \\cdot h(x)}',
      },
      {
        descricao: 'Cancelar esse fator é legítimo, porque x nunca é exatamente a.',
        tex: '= \\frac{g(x)}{h(x)}',
      },
      {
        descricao: 'Com raízes, o conjugado transforma a diferença numa diferença de quadrados.',
        tex: '(\\sqrt{x}-\\sqrt{a})(\\sqrt{x}+\\sqrt{a}) = x - a',
        nota: 'O fator problemático aparece e pode ser cancelado.',
      },
      {
        descricao: 'Em ∞/∞, dividir pela maior potência faz os termos menores sumirem.',
        tex: '\\frac{3x^{2}+x}{x^{2}-5} = \\frac{3 + \\frac{1}{x}}{1 - \\frac{5}{x^{2}}} \\to 3',
      },
    ],
    exemplo: {
      enunciado: 'Uma indeterminação resolvida por fatoração.',
      passos: limiteComPassos((x) => (x * x - 9) / (x - 3), 3, '\\frac{x^{2}-9}{x-3}').passos,
    },
    vejaTambem: ['limites.propriedades', 'limites.notaveis'],
  },
  {
    id: 'limites.notaveis',
    titulo: 'O limite trigonométrico fundamental',
    resumo: 'sen(x)/x tende a 1 quando x tende a zero.',
    definicao:
      'Esse limite é a base de toda a derivação trigonométrica. Ele diz que, para ângulos ' +
      'pequenos, o seno é praticamente igual ao próprio ângulo — desde que medido em ' +
      'radianos.',
    formulas: [
      { tex: '\\lim_{x \\to 0} \\frac{\\sin x}{x} = 1' },
      { tex: '\\lim_{x \\to 0} \\frac{1 - \\cos x}{x} = 0' },
    ],
    demonstracao: [
      {
        descricao: 'No círculo de raio 1, compara-se o arco com o seno e com a tangente.',
        tex: '\\sin x < x < \\tan x \\quad (0 < x < \\tfrac{\\pi}{2})',
      },
      {
        descricao: 'Dividindo tudo por sen x e invertendo as desigualdades.',
        tex: '\\cos x < \\frac{\\sin x}{x} < 1',
      },
      {
        descricao:
          'Como cos x tende a 1, a expressão fica espremida entre dois valores que convergem.',
        tex: '\\lim_{x \\to 0} \\frac{\\sin x}{x} = 1',
        nota: 'É o teorema do confronto: se os vizinhos convergem para 1, ela também converge.',
      },
      {
        descricao: 'Só vale em radianos: em graus o fator de conversão estragaria o limite.',
        tex: '\\frac{\\sin(1°)}{1°} \\neq 1',
      },
    ],
    exemplo: {
      enunciado: 'Verificando numericamente sen(x)/x perto de zero.',
      passos: limiteComPassos((x) => Math.sin(x) / x, 0, '\\frac{\\sin x}{x}').passos,
    },
    vejaTambem: ['limites.tecnicas', 'limite.intuicao'],
  },
  {
    id: 'limites.existencia',
    titulo: 'Quando o limite não existe',
    resumo: '0/0 pede simplificar; número/0 explode; laterais diferentes, não existe.',
    definicao:
      'A substituição direta diz qual caminho seguir. Se dá um número, é o limite. Se dá 0/0, ' +
      'nada está decidido: fatora-se ou racionaliza-se, e o limite pode existir. Se dá um número ' +
      'diferente de zero sobre zero, a função explode perto do ponto: cada lateral vai a +∞ ou a ' +
      '−∞, e há assíntota vertical. O limite só é +∞ (ou −∞) quando os dois laterais concordam, ' +
      'como em 1/(x − 2)²; em 1/(x − 2) eles discordam, e o limite não existe. E há o caso em que ' +
      'os dois laterais são números diferentes, como em |x|/x: o limite não existe, mesmo sem ' +
      'nada ir ao infinito.',
    formulas: [
      {
        tex: '\\lim_{x \\to a} f(x) = L \\iff \\lim_{x \\to a^{-}} f(x) = \\lim_{x \\to a^{+}} f(x) = L',
      },
      {
        tex: '\\lim_{x \\to 0} \\frac{|x|}{x}: \\; -1 \\text{ pela esquerda}, \\; +1 \\text{ pela direita} \\;\\Rightarrow\\; \\nexists',
      },
    ],
    demonstracao: [
      {
        descricao: 'Pela direita, |x| = x; pela esquerda, |x| = −x.',
        tex: '\\frac{|x|}{x} = \\begin{cases} 1 & x > 0 \\\\ -1 & x < 0 \\end{cases}',
      },
      {
        descricao: 'Os laterais discordam: não há um número único do qual f se aproxime.',
        tex: '1 \\neq -1',
      },
    ],
    exemplo: {
      enunciado: 'lim 3/(x − 2)² quando x → 2.',
      passos: [
        { descricao: 'Substituindo: 3 sobre 0.', tex: '\\frac{3}{0}' },
        {
          descricao:
            'O denominador é um quadrado, positivo dos dois lados: a fração cresce sem limite.',
          tex: '\\lim_{x \\to 2} \\frac{3}{(x - 2)^{2}} = +\\infty',
        },
      ],
    },
    vejaTambem: ['limites.tecnicas', 'laterais.definicao'],
  },
];
