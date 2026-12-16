import { moldesDe, textoDoMolde, traducoesDoMolde } from '@core/enunciados/moldes/moldes.model';
import {
  CurvaImplicita,
  FAMILIAS_IMPLICITAS,
  TermoImplicito,
  curvaImplicitaParaTex,
  curvaPeloPonto,
  derivadaDeArcoComPassos,
  derivadaImplicitaComPassos,
  derivadaImplicitaNoPonto,
  fatorDaDerivada,
  parteSemDerivada,
  tangenteEhVertical,
} from '@core/math';
import { Rng } from '@core/treino/rng/rng';
import {
  exercicioSegundaImplicita,
  exercicioTangenteHorizontal,
} from '@features/calculo-1/derivacao-implicita/derivacao-implicita.segunda';
import {
  FORMATO_NUMERICO_AMPLO,
  analisarNumero,
  numeroComCasas,
} from '@core/treino/resposta-numerica/resposta-numerica';
import {
  Armadilha,
  Exercicio,
  GeradorExercicio,
  Nivel,
  semColisoes,
} from '@core/treino/models/treino.model';

/**
 * Exercícios de derivação implícita.
 *
 * A curva é sempre montada A PARTIR do ponto: escolhemos (x, y) inteiros e
 * calculamos a constante do lado direito. Assim o ponto está exatamente sobre a
 * curva — sem arredondamento — e a derivada sai racional, o que deixa a
 * resposta digitável como fração.
 */

const CASAS = 4;
const { saoEquivalentes, formatar } = numeroComCasas(CASAS);

type Tipo = 'conica' | 'produto' | 'cubica' | 'mista';

const FAMILIAS_POR_TIPO: Readonly<Record<Tipo, readonly string[]>> = {
  conica: ['circunferência', 'elipse', 'hipérbole'],
  produto: ['hipérbole equilátera'],
  cubica: ['cúbica'],
  mista: ['cônica com termo misto', 'curva com produto misto'],
};

const TIPOS_POR_NIVEL: Readonly<Record<Nivel, readonly Tipo[]>> = {
  facil: ['conica'],
  medio: ['conica', 'produto', 'cubica'],
  dificil: ['cubica', 'mista', 'produto'],
  // A mista tem x e y no mesmo termo: exige produto e cadeia na mesma conta.
  extremo: ['mista', 'produto'],
};

type Pergunta = 'derivada' | 'tangente' | 'segunda' | 'horizontal' | 'inversa';

/**
 * A derivada no ponto é a pergunta de entrada; a tangente (para que ela serve),
 * a derivada segunda e o ponto de tangente horizontal vêm depois.
 */
const PERGUNTAS_POR_NIVEL: Readonly<Record<Nivel, readonly Pergunta[]>> = {
  facil: ['derivada', 'tangente'],
  // A inversa entra do Médio em diante: ela precisa da cadeia já firme.
  medio: ['derivada', 'tangente', 'segunda', 'inversa'],
  dificil: ['derivada', 'segunda', 'tangente', 'inversa'],
  // O ponto de tangente horizontal pede resolver dy/dx = 0 junto com a curva:
  // duas equações, a única pergunta que o Difícil não tem.
  extremo: ['horizontal', 'tangente', 'derivada', 'inversa'],
};

export const geradorDerivacaoImplicita: GeradorExercicio<number> = {
  topicoId: 'derivacao-implicita',
  formatoResposta: FORMATO_NUMERICO_AMPLO,

  gerar(nivel: Nivel, rng: Rng): Exercicio<number> {
    const pergunta = rng.escolher(PERGUNTAS_POR_NIVEL[nivel]);
    if (pergunta === 'inversa') return exercicioDaInversa(nivel, rng);
    if (pergunta === 'segunda') return exercicioSegundaImplicita(nivel, rng);
    if (pergunta === 'horizontal') return exercicioTangenteHorizontal(nivel, rng);

    const tipo = rng.escolher(TIPOS_POR_NIVEL[nivel]);

    // Nem todo sorteio serve: há pontos de tangente vertical, em que dy/dx não
    // existe. Tentamos de novo em vez de entregar um exercício sem resposta.
    // Na pergunta da tangente, a derivada é só o meio do caminho: pede-se a
    // reta, que é para que a derivada serve.
    const pedeTangente = pergunta === 'tangente';

    for (let tentativa = 0; tentativa < 40; tentativa++) {
      const candidato = sortear(tipo, nivel, rng);
      if (candidato !== null) {
        return pedeTangente ? comoTangente(candidato, rng) : candidato;
      }
    }

    const seguro = sortearSeguro(nivel, rng);
    return pedeTangente ? comoTangente(seguro, rng) : seguro;
  },

  analisar: analisarNumero,
  saoEquivalentes,
  formatar,

  /**
   * A fração exata e o decimal valem igualmente.
   *
   * A derivada implícita quase sempre sai como razão de inteiros, e exibir
   * `-3/4` sem aceitar `-0,75` — ou o contrário — reprovaria quem acertou.
   */
  formasEquivalentes: (valor) => [...new Set([fracaoDoValor(valor), formatar(valor)])],
};

function sortear(tipo: Tipo, nivel: Nivel, rng: Rng): Exercicio<number> | null {
  const nome = rng.escolher(FAMILIAS_POR_TIPO[tipo]);
  const familia = FAMILIAS_IMPLICITAS.find((candidata) => candidata.nome === nome)!;

  const limite = nivel === 'facil' ? 5 : nivel === 'medio' ? 7 : 9;
  const x = rng.inteiro(1, limite) * rng.sinal();
  const y = rng.inteiro(1, limite) * rng.sinal();
  const p = rng.inteiro(1, nivel === 'facil' ? 3 : 5);
  const q = rng.inteiro(1, nivel === 'facil' ? 3 : 5);

  const curva = curvaPeloPonto(familia, p, q, x, y);

  if (tangenteEhVertical(curva, x, y)) {
    return null;
  }

  const gabarito = derivadaImplicitaNoPonto(curva, x, y);
  if (!Number.isFinite(gabarito) || Math.abs(gabarito) > 500) {
    return null;
  }

  return montarExercicio(curva, x, y, gabarito, familia.descricao, nivel, rng);
}

/** A circunferência sempre funciona, e serve de rede de segurança ao sorteio. */
function sortearSeguro(nivel: Nivel, rng: Rng): Exercicio<number> {
  const familia = FAMILIAS_IMPLICITAS[0]!;
  const [x, y] = rng.escolher([
    [3, 4],
    [4, 3],
    [6, 8],
    [5, 12],
    [12, 5],
    [8, 15],
  ] as const);

  const curva = curvaPeloPonto(familia, 1, 1, x, y);
  const gabarito = derivadaImplicitaNoPonto(curva, x, y);

  return montarExercicio(curva, x, y, gabarito, familia.descricao, nivel, rng);
}

function montarExercicio(
  curva: CurvaImplicita,
  x: number,
  y: number,
  gabarito: number,
  descricaoDaFamilia: string,
  nivel: Nivel,
  rng: Rng,
): Exercicio<number> {
  const a = avaliarTermos(parteSemDerivada(curva), x, y);
  const b = avaliarTermos(fatorDaDerivada(curva), x, y);

  const armadilhas: readonly Armadilha<number>[] = [
    {
      resposta: -gabarito,
      diagnostico:
        'O sinal ficou invertido. Ao isolar, a parcela sem dy/dx passa para o outro lado da ' +
        'igualdade, e é essa passagem que produz o menos na frente da fração.',
      passo: 2,
      conceito: 'implicita.isolamento',
    },
    {
      resposta: b === 0 ? Number.NaN : -b / a,
      diagnostico:
        'Numerador e denominador estão trocados. Embaixo fica o que multiplica dy/dx; em cima, ' +
        'o que sobrou sem ele.',
      passo: 2,
      conceito: 'implicita.isolamento',
    },
    {
      resposta: -a / avaliarTermos(semRegraDoProduto(curva), x, y),
      diagnostico:
        'Um termo traz x e y multiplicados, e ele exige a regra do produto: a parte em x entra ' +
        'sem dy/dx, e a parte em y entra com ele. Aqui a segunda metade ficou de fora.',
      passo: 1,
      conceito: 'implicita.cadeia',
    },
    {
      resposta: y === 0 ? Number.NaN : -x / y,
      diagnostico:
        'Essa é a derivada da circunferência, em que os dois coeficientes são 1. Nesta curva ' +
        'eles não são, e cada um acompanha o seu termo até o fim da conta.',
      passo: 2,
      conceito: 'implicita.isolamento',
    },
    {
      resposta: a,
      diagnostico:
        'A conta parou na derivada do lado esquerdo. Ainda falta isolar dy/dx, que é o que o ' +
        'enunciado pede.',
      passo: 1,
      conceito: 'implicita.isolamento',
    },
  ];

  return {
    id: `implicita-${curva.nome}-${x}-${y}-${rng.inteiro(0, 9999)}`,
    nivel,
    enunciado: textoDoMolde(moldesDe('derivacao-implicita', 'forma-1')[0]!, { x, y }, 'pt'),
    traducoes: traducoesDoMolde(moldesDe('derivacao-implicita', 'forma-1')[0]!, { x, y }),
    enunciadoTex: curvaImplicitaParaTex(curva),
    gabarito,
    resolucao: derivadaImplicitaComPassos(curva, x, y),
    conceitos: ['implicita.cadeia', 'implicita.isolamento'],
    armadilhas: semColisoes(
      armadilhas.filter((armadilha) => Number.isFinite(armadilha.resposta)),
      gabarito,
      saoEquivalentes,
    ),
    dica:
      nivel === 'facil'
        ? `Derive os dois lados. ${descricaoDaFamilia}`
        : nivel === 'medio'
          ? 'Isole dy/dx só depois de ter derivado tudo.'
          : undefined,
  };
}

/**
 * O fator de dy/dx de quem esqueceu a regra do produto.
 *
 * Num termo como `x²y`, a derivada tem duas metades: `2xy` sem dy/dx e `x²`
 * com ele. Quem deriva só a parte em x perde a segunda — e o denominador
 * encolhe exatamente nos termos mistos.
 */
function semRegraDoProduto(curva: CurvaImplicita): readonly TermoImplicito[] {
  return fatorDaDerivada(curva).filter((termo) => termo.grauX === 0);
}

function avaliarTermos(termos: readonly TermoImplicito[], x: number, y: number): number {
  return termos.reduce(
    (soma, termo) => soma + termo.coeficiente * x ** termo.grauX * y ** termo.grauY,
    0,
  );
}

/**
 * O valor escrito como fração de inteiros, quando ele é um.
 *
 * Usa frações contínuas com denominador pequeno: a derivada implícita de uma
 * curva de coeficientes inteiros num ponto inteiro é sempre racional, e exibir
 * `-3/4` diz mais ao aluno do que `-0,75`.
 */
function fracaoDoValor(valor: number): string {
  for (let denominador = 1; denominador <= 2000; denominador++) {
    const numerador = valor * denominador;
    if (Math.abs(numerador - Math.round(numerador)) < 1e-9) {
      return denominador === 1
        ? String(Math.round(numerador))
        : `${Math.round(numerador)}/${denominador}`;
    }
  }

  return formatar(valor);
}

/**
 * A mesma conta, levada até a reta tangente: pede-se onde ela corta o eixo y.
 *
 * O Extremo usava as mesmas famílias e os mesmos números do Difícil. Aqui a
 * derivada é só o passo do meio — a inclinação — e a resposta exige montar a
 * reta pelo ponto e achar o coeficiente linear, que é para que a derivada
 * implícita serve: a tangente a uma curva que não é gráfico de função.
 */
function comoTangente(base: Exercicio<number>, rng: Rng): Exercicio<number> {
  const [, xTexto, yTexto] = /ponto \((-?\d+), (-?\d+)\)/.exec(base.enunciado)!;
  const x = Number(xTexto);
  const y = Number(yTexto);
  const m = base.gabarito;
  const gabarito = y - m * x;
  const n = (v: number): string => fracaoDoValor(v).replace('.', '{,}');
  // Negativos entre parênteses, para não sair «- -2/11 · -6».
  const p = (v: number): string => (v < 0 ? `\\left(${n(v)}\\right)` : n(v));
  const decimal = formatar(gabarito).replace(',', '{,}');

  return {
    ...base,
    id: base.id.replace('implicita-', 'implicita-tangente-') + `-${rng.inteiro(0, 99)}`,
    enunciado: textoDoMolde(moldesDe('derivacao-implicita', 'forma-2')[0]!, { x, y }, 'pt'),
    traducoes: traducoesDoMolde(moldesDe('derivacao-implicita', 'forma-2')[0]!, { x, y }),
    gabarito,
    resolucao: {
      resultado: gabarito,
      passos: [
        ...base.resolucao.passos,
        {
          descricao: 'A derivada é a inclinação da tangente. A reta passa pelo ponto com ela.',
          tex: `y - ${p(y)} = ${n(m)}\\,(x - ${p(x)})`,
        },
        {
          descricao: 'Em x = 0 a reta corta o eixo y.',
          tex:
            `y = ${y} - ${p(m)} \\cdot ${p(x)} = ${n(gabarito)}` +
            (Number.isInteger(gabarito) ? '' : ` \\approx ${decimal}`),
        },
      ],
    },
    armadilhas: semColisoes(
      [
        {
          resposta: m,
          diagnostico:
            'Essa é a INCLINAÇÃO da tangente, a derivada. Falta usar o ponto para achar onde a ' +
            'reta corta o eixo y.',
          passo: base.resolucao.passos.length,
          conceito: 'implicita.isolamento',
        },
        {
          resposta: y + m * x,
          diagnostico:
            'O sinal ficou trocado: na reta y − y₀ = m(x − x₀), em x = 0 sobra y₀ − m·x₀.',
          passo: base.resolucao.passos.length + 1,
          conceito: 'implicita.isolamento',
        },
      ],
      gabarito,
      saoEquivalentes,
    ),
    dica: `A inclinação da tangente é a derivada no ponto. A reta é y − ${y} = m(x − ${x}); em x = 0, y = ${y} − m·${x}.`,
  };
}

/**
 * As três inversas que o curso cobra, e os valores em que a conta fecha redonda.
 *
 * O tópico promete gabarito que se escreve em fração — há um guarda exigindo
 * isso —, e 1/√(1 − u²) só é racional quando u é cateto de um terno pitagórico.
 * Com u = 3/5 a raiz vale 4/5 e a derivada sai inteira se o k compensar o 5/4;
 * com u = 0,1 ela sairia 1,005037…, e o exercício viraria teste de
 * arredondamento. O arco-tangente não precisa disso — 1/(1 + u²) é racional
 * para todo u racional —, mas segue a mesma tabela para que a resposta também
 * seja inteira.
 */
const ARCOS = [
  {
    arco: 'arcsen' as const,
    escrito: 'arcsen',
    frances: 'arcsin',
    ingles: 'arcsin',
    combos: [
      { interior: 0.6, k: 1 },
      { interior: 0.6, k: 2 },
      { interior: 0.6, k: 4 },
      { interior: 0.8, k: 1 },
      { interior: 0.8, k: 2 },
      { interior: 0.8, k: 4 },
    ],
  },
  {
    arco: 'arccos' as const,
    escrito: 'arccos',
    frances: 'arccos',
    ingles: 'arccos',
    combos: [
      { interior: 0.6, k: 1 },
      { interior: 0.6, k: 2 },
      { interior: 0.8, k: 1 },
      { interior: 0.8, k: 5 },
    ],
  },
  {
    arco: 'arctg' as const,
    escrito: 'arctg',
    frances: 'arctan',
    ingles: 'arctan',
    combos: [
      { interior: 1, k: 1 },
      { interior: 1, k: 2 },
      { interior: 1, k: 4 },
      { interior: 2, k: 2 },
      { interior: 2, k: 5 },
      { interior: 3, k: 2 },
    ],
  },
];

/**
 * A derivada de uma inversa trigonométrica num ponto.
 *
 * A segunda lacuna do MATH 203 (§3.9 do Thomas). Ela mora aqui, e não em
 * Derivadas trigonométricas, porque é a implícita que a DEMONSTRA: de
 * sen(y) = x saem três linhas e a fórmula inteira.
 *
 * O ponto é sempre tal que a conta fecha limpa, e o x fica longe de ±1/k: perto
 * da borda a raiz tende a zero e a derivada explode, o que transformaria o
 * exercício num teste de arredondamento.
 */
function exercicioDaInversa(nivel: Nivel, rng: Rng): Exercicio<number> {
  const { arco, escrito, frances, ingles, combos } = rng.escolher(ARCOS);
  const { interior, k } = rng.escolher(combos);

  /*
   * O x sai da divisão EXATA, sem arredondar.
   *
   * Arredondá-lo para quatro casas parece inofensivo e não é: 0,8/3 vira 0,2667,
   * o valor de dentro deixa de ser 0,8 por um milésimo, e a derivada passa de
   * −5 para −5,0011 — um número que não se escreve em fração, e o guarda do
   * tópico reprova. Por isso cada combinação da tabela tem o k escolhido para
   * que a divisão termine.
   */
  const x = interior / k;

  const analise = derivadaDeArcoComPassos(arco, k, x);
  const gabarito = analise.resultado;

  const interno = k === 1 ? 'x' : `${k}x`;
  const tex = `\\frac{d}{dx}\\,\\mathrm{${escrito}}(${interno}) \\Big|_{x = ${numeroComVirgula(x)}}`;

  return {
    id: `implicita-inversa-${arco}-${k}-${x}-${rng.inteiro(0, 9999)}`,
    nivel,
    enunciado: `Derive ${escrito}(${interno}) e calcule o valor em x = ${numeroComVirgula(x)}.`,
    traducoes: {
      fr: {
        enunciado: `Dérivez ${frances}(${interno}) et calculez la valeur en x = ${numeroComVirgula(x)}.`,
        dica: 'La dérivée d’une inverse est ALGÉBRIQUE : pas de sinus dans la réponse, et la chaîne multiplie par la dérivée de l’intérieur.',
      },
      en: {
        enunciado: `Differentiate ${ingles}(${interno}) and evaluate it at x = ${numeroComVirgula(x)}.`,
        dica: 'The derivative of an inverse is ALGEBRAIC: no sine in the answer, and the chain rule multiplies by the inside derivative.',
      },
    },
    enunciadoTex: tex,
    gabarito,
    resolucao: analise,
    conceitos: ['implicita.inversas', 'implicita.cadeia'],
    armadilhas: semColisoes(
      [
        {
          // Trocar 1 + u² por 1 − u² (e vice-versa) é o erro número um.
          resposta:
            arco === 'arctg'
              ? k / Math.sqrt(1 - (k * x) ** 2)
              : (arco === 'arccos' ? -1 : 1) * (k / (1 + (k * x) ** 2)),
          diagnostico:
            'A fórmula trocada: o arco-tangente tem 1 + x² embaixo, SEM raiz; o arco-seno e o ' +
            'arco-cosseno têm √(1 − x²). Soma com raiz, ou subtração sem raiz, não é nenhuma das três.',
          diagnosticoTraducoes: {
            fr:
              'La formule a été échangée : l’arc tangente a 1 + x² en bas, SANS racine ; l’arc ' +
              'sinus et l’arc cosinus ont √(1 − x²). Une somme avec racine, ou une différence ' +
              'sans racine, n’est aucune des trois.',
            en:
              'The formulas got swapped: arctangent has 1 + x² underneath, with NO root; arcsine ' +
              'and arccosine have √(1 − x²). A sum with a root, or a difference without one, is ' +
              'none of the three.',
          },
          passo: 0,
          conceito: 'implicita.inversas',
        },
        ...(k === 1
          ? []
          : [
              {
                // Esquecer a cadeia: a derivada de dentro não multiplica.
                resposta: gabarito / k,
                diagnostico:
                  'Faltou a cadeia. O que está DENTRO da inversa também se deriva, e o resultado ' +
                  `multiplica tudo — aqui, por ${k}.`,
                diagnosticoTraducoes: {
                  fr:
                    'La chaîne manque. Ce qui est À L’INTÉRIEUR de l’inverse se dérive aussi, et ' +
                    `le résultat multiplie le tout — ici, par ${k}.`,
                  en:
                    'The chain rule is missing. What is INSIDE the inverse gets differentiated ' +
                    `too, and the result multiplies everything — here, by ${k}.`,
                },
                passo: 1,
                conceito: 'implicita.cadeia',
              },
            ]),
      ],
      gabarito,
      saoEquivalentes,
    ),
    dica: 'A derivada de uma inversa é ALGÉBRICA: não sobra seno na resposta, e a cadeia multiplica pela derivada de dentro.',
  };
}

/** Número curto com a vírgula brasileira, para o enunciado. */
function numeroComVirgula(valor: number): string {
  return Number(valor.toFixed(4)).toLocaleString('pt-BR', { maximumFractionDigits: 4 });
}
