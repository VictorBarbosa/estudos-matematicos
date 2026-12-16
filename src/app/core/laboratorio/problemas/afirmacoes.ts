import type { TraducaoDeTexto } from '@core/treino/models/treino.model';

/**
 * O banco de afirmações do «verdadeiro ou falso, com contraexemplo».
 *
 * ## Por que um banco escrito à mão
 *
 * Os outros formatos do módulo saem de qualquer gerador, porque reapresentam
 * o que o motor já produziu. Este não: uma afirmação FALSA precisa ser falsa
 * de um jeito específico, e o contraexemplo precisa ser o valor exato que a
 * quebra. Isso não se sorteia — se escolhe, uma a uma, entre os erros que o
 * site inteiro passa o tempo caçando.
 *
 * ## Por que o contraexemplo é a resposta
 *
 * Dizer «falso» é barato. Em matemática, o que vale é exibir a TESTEMUNHA: um
 * valor em que a afirmação falha. É o que a prova pede («mostre que W não é
 * subespaço»), e é por isso que aqui a resposta de uma afirmação falsa não é
 * a palavra «falso» — é qual dos valores oferecidos a derruba.
 *
 * Entre os candidatos há sempre valores que SATISFAZEM a afirmação falsa.
 * Eles não são enfeite: escolher um deles é o erro mais comum do formato, e
 * mostra que o aluno confundiu «um caso em que vale» com «vale sempre».
 */

/** Um valor oferecido como possível contraexemplo. */
export interface CandidatoDeContraexemplo {
  readonly id: string;
  readonly tex: string;
  /** Este valor derruba a afirmação? */
  readonly quebra: boolean;
}

export interface Afirmacao {
  readonly id: string;
  /** A afirmação, em LaTeX. */
  readonly tex: string;
  readonly verdadeira: boolean;
  readonly candidatos: readonly CandidatoDeContraexemplo[];
  /** Por que ela vale, ou onde ela falha. Vira o passo da resolução. */
  readonly porque: string;
  readonly porqueTraducoes: TraducaoDeTexto;
}

export const AFIRMACOES: readonly Afirmacao[] = [
  {
    id: 'quadrado-da-soma',
    tex: '(a + b)^2 = a^2 + b^2',
    verdadeira: false,
    candidatos: [
      { id: 'a0b0', tex: 'a = 0,\; b = 0', quebra: false },
      { id: 'a1b0', tex: 'a = 1,\; b = 0', quebra: false },
      { id: 'a1b1', tex: 'a = 1,\; b = 1', quebra: true },
    ],
    porque:
      'Falta o 2ab. Com a = b = 1 o lado esquerdo vale 4 e o direito vale 2. Quando um dos dois ' +
      'é zero o termo que falta também é zero, e aí a conta erra sem que ninguém perceba.',
    porqueTraducoes: {
      fr:
        'Il manque le 2ab. Avec a = b = 1 le membre de gauche vaut 4 et celui de droite 2. ' +
        'Quand l’un des deux est nul, le terme manquant l’est aussi, et l’erreur passe inaperçue.',
      en:
        'The 2ab is missing. With a = b = 1 the left side is 4 and the right one is 2. When ' +
        'either is zero the missing term vanishes too, and the mistake goes unnoticed.',
    },
  },
  {
    id: 'raiz-do-quadrado',
    tex: '\\sqrt{a^2} = a',
    verdadeira: false,
    candidatos: [
      { id: 'a2', tex: 'a = 2', quebra: false },
      { id: 'a0', tex: 'a = 0', quebra: false },
      { id: 'aneg3', tex: 'a = -3', quebra: true },
    ],
    porque:
      'A raiz devolve sempre o valor não negativo: √((−3)²) = 3, e não −3. O que vale para todo ' +
      'a real é √(a²) = |a|.',
    porqueTraducoes: {
      fr:
        'La racine rend toujours la valeur positive : √((−3)²) = 3, et non −3. Ce qui vaut pour ' +
        'tout réel est √(a²) = |a|.',
      en:
        'The root always returns the non-negative value: √((−3)²) = 3, not −3. What holds for ' +
        'every real a is √(a²) = |a|.',
    },
  },
  {
    id: 'raiz-de-equacao',
    tex: 'x^2 = 4 \;\\Rightarrow\; x = 2',
    verdadeira: false,
    candidatos: [
      { id: 'x2', tex: 'x = 2', quebra: false },
      { id: 'xneg2', tex: 'x = -2', quebra: true },
      { id: 'x0', tex: 'x = 0', quebra: false },
    ],
    porque:
      'x = −2 também satisfaz x² = 4, e não é 2. Tirar raiz dos dois lados de uma equação deixa ' +
      'DUAS soluções, e esquecer a negativa é perder metade da resposta.',
    porqueTraducoes: {
      fr:
        'x = −2 satisfait aussi x² = 4, et n’est pas 2. Prendre la racine des deux côtés laisse ' +
        'DEUX solutions, et oublier la négative, c’est perdre la moitié de la réponse.',
      en:
        'x = −2 also satisfies x² = 4, and it is not 2. Taking the root of both sides leaves ' +
        'TWO solutions, and dropping the negative one loses half the answer.',
    },
  },
  {
    id: 'modulo-da-soma',
    tex: '|a + b| = |a| + |b|',
    verdadeira: false,
    candidatos: [
      { id: 'a1b2', tex: 'a = 1,\; b = 2', quebra: false },
      { id: 'a0b5', tex: 'a = 0,\; b = 5', quebra: false },
      { id: 'aneg1b1', tex: 'a = -1,\; b = 1', quebra: true },
    ],
    porque:
      'Com sinais opostos os dois se cancelam por dentro: |−1 + 1| = 0, e |−1| + |1| = 2. A ' +
      'igualdade só vale quando a e b têm o mesmo sinal; no geral vale ≤, a desigualdade ' +
      'triangular.',
    porqueTraducoes: {
      fr:
        'Avec des signes opposés les deux s’annulent à l’intérieur : |−1 + 1| = 0, et ' +
        '|−1| + |1| = 2. L’égalité ne vaut que si a et b sont de même signe ; en général on a ≤.',
      en:
        'With opposite signs the two cancel inside: |−1 + 1| = 0, while |−1| + |1| = 2. The ' +
        'equality only holds when a and b share a sign; in general it is ≤.',
    },
  },
  {
    id: 'log-da-soma',
    tex: '\\ln(a + b) = \\ln a + \\ln b',
    verdadeira: false,
    candidatos: [
      { id: 'a2b2', tex: 'a = 2,\; b = 2', quebra: false },
      { id: 'a1b1', tex: 'a = 1,\; b = 1', quebra: true },
      { id: 'a3b15', tex: 'a = 3,\; b = 1{,}5', quebra: false },
    ],
    porque:
      'ln a + ln b é ln(ab), que é o logaritmo do PRODUTO. Com a = b = 1 o lado esquerdo é ln 2 ' +
      'e o direito é 0. Os dois casos que não quebram são coincidências: a + b e ab calham de ' +
      'ser iguais.',
    porqueTraducoes: {
      fr:
        'ln a + ln b est ln(ab), le logarithme du PRODUIT. Avec a = b = 1 la gauche vaut ln 2 ' +
        'et la droite 0. Les deux cas qui ne cassent rien sont des coïncidences : a + b et ab ' +
        'se trouvent être égaux.',
      en:
        'ln a + ln b is ln(ab), the logarithm of the PRODUCT. With a = b = 1 the left side is ' +
        'ln 2 and the right one is 0. The two cases that do not break are coincidences: a + b ' +
        'and ab happen to be equal.',
    },
  },
  {
    id: 'seno-da-soma',
    tex: '\\operatorname{sen}(a + b) = \\operatorname{sen} a + \\operatorname{sen} b',
    verdadeira: false,
    candidatos: [
      { id: 'a0b0', tex: 'a = 0,\; b = 0', quebra: false },
      { id: 'a0bpi', tex: 'a = 0,\; b = \\pi', quebra: false },
      { id: 'api2bpi2', tex: 'a = \\tfrac{\\pi}{2},\; b = \\tfrac{\\pi}{2}', quebra: true },
    ],
    porque:
      'sen(π/2 + π/2) = sen π = 0, e sen(π/2) + sen(π/2) = 2. O seno não é linear: o que vale é ' +
      'sen(a + b) = sen a·cos b + cos a·sen b.',
    porqueTraducoes: {
      fr:
        'sin(π/2 + π/2) = sin π = 0, alors que sin(π/2) + sin(π/2) = 2. Le sinus n’est pas ' +
        'linéaire : ce qui vaut est sin(a + b) = sin a·cos b + cos a·sin b.',
      en:
        'sin(π/2 + π/2) = sin π = 0, while sin(π/2) + sin(π/2) = 2. The sine is not linear: ' +
        'what holds is sin(a + b) = sin a·cos b + cos a·sin b.',
    },
  },
  {
    id: 'derivada-do-produto',
    tex: "(f\\,g)' = f'\\,g'",
    verdadeira: false,
    candidatos: [
      { id: 'constantes', tex: 'f(x) = 0,\; g(x) = 0', quebra: false },
      { id: 'fx-g1', tex: 'f(x) = x,\; g(x) = 1', quebra: true },
      { id: 'f1-g1', tex: 'f(x) = 1,\; g(x) = 1', quebra: false },
    ],
    porque:
      'Com f(x) = x e g(x) = 1, o produto é x e a derivada é 1; já f′g′ = 1·0 = 0. A regra certa ' +
      'é f′g + fg′, e os casos que não quebram são aqueles em que tudo dá zero.',
    porqueTraducoes: {
      fr:
        'Avec f(x) = x et g(x) = 1, le produit est x et sa dérivée 1 ; or f′g′ = 1·0 = 0. La ' +
        'règle correcte est f′g + fg′, et les cas qui ne cassent rien sont ceux où tout vaut zéro.',
      en:
        'With f(x) = x and g(x) = 1 the product is x and its derivative is 1; but f′g′ = 1·0 = 0. ' +
        'The right rule is f′g + fg′, and the cases that do not break are those where ' +
        'everything is zero.',
    },
  },
  {
    id: 'derivada-nula',
    tex: "f'(c) = 0 \;\\Rightarrow\; c \\text{ é máximo ou mínimo de } f",
    verdadeira: false,
    candidatos: [
      { id: 'quadrado', tex: 'f(x) = x^2,\; c = 0', quebra: false },
      { id: 'cubo', tex: 'f(x) = x^3,\; c = 0', quebra: true },
      { id: 'menos-quadrado', tex: 'f(x) = -x^2,\; c = 0', quebra: false },
    ],
    porque:
      'Em f(x) = x³ a derivada zera em 0, e ali não há máximo nem mínimo: a função continua ' +
      'subindo. Derivada nula é condição NECESSÁRIA, não suficiente — o ponto pode ser de ' +
      'inflexão.',
    porqueTraducoes: {
      fr:
        'Pour f(x) = x³ la dérivée s’annule en 0, et là il n’y a ni maximum ni minimum : la ' +
        'fonction continue de monter. Dérivée nulle est une condition NÉCESSAIRE, pas ' +
        'suffisante — le point peut être d’inflexion.',
      en:
        'For f(x) = x³ the derivative vanishes at 0, and there is neither a maximum nor a ' +
        'minimum there: the function keeps rising. A zero derivative is NECESSARY, not ' +
        'sufficient — the point may be an inflection.',
    },
  },
  {
    id: 'quadrado-do-produto',
    tex: '(a\\,b)^2 = a^2\\,b^2',
    verdadeira: true,
    candidatos: [
      { id: 'a2b3', tex: 'a = 2,\; b = 3', quebra: false },
      { id: 'aneg1b5', tex: 'a = -1,\; b = 5', quebra: false },
      { id: 'a0b7', tex: 'a = 0,\; b = 7', quebra: false },
    ],
    porque:
      'A potência distribui sobre o PRODUTO, e só sobre ele: (ab)² = abab = a²b². Nenhum valor ' +
      'quebra isso, e é por isso que a afirmação é verdadeira — a diferença para (a + b)² é que ' +
      'ali a operação de dentro é soma.',
    porqueTraducoes: {
      fr:
        'La puissance se distribue sur le PRODUIT, et seulement sur lui : (ab)² = abab = a²b². ' +
        'Aucune valeur ne casse cela — la différence avec (a + b)² est que là l’opération ' +
        'intérieure est une somme.',
      en:
        'A power distributes over a PRODUCT, and only over it: (ab)² = abab = a²b². No value ' +
        'breaks this — the difference from (a + b)² is that there the inner operation is a sum.',
    },
  },
  {
    id: 'modulo-maior',
    tex: '|a| \\geq a',
    verdadeira: true,
    candidatos: [
      { id: 'aneg2', tex: 'a = -2', quebra: false },
      { id: 'a0', tex: 'a = 0', quebra: false },
      { id: 'a5', tex: 'a = 5', quebra: false },
    ],
    porque:
      'Se a é positivo ou zero, |a| é o próprio a e vale a igualdade; se é negativo, |a| é ' +
      'positivo e a desigualdade é estrita. Não sobra caso: a afirmação é verdadeira.',
    porqueTraducoes: {
      fr:
        'Si a est positif ou nul, |a| est a lui-même et l’égalité tient ; s’il est négatif, |a| ' +
        'est positif et l’inégalité est stricte. Aucun cas ne reste : l’affirmation est vraie.',
      en:
        'If a is positive or zero, |a| is a itself and equality holds; if it is negative, |a| ' +
        'is positive and the inequality is strict. No case is left over: the claim is true.',
    },
  },
];
