import type { Passo } from '@core/math/tipos/tipos';
import {
  lerFormula,
  massaMolarDaFormula,
  semSubscritos,
} from '@core/math/quimica/formula/formula';

/**
 * Os passos das perguntas de estequiometria do banco.
 *
 * ## A ideia: ler a equação, não a pergunta
 *
 * O banco tem oito jeitos de perguntar a mesma coisa — «quantos mols de NH₃ se
 * formam», «que massa de CO₂ sai», «partindo de 245 g de KClO₃». Escrever um
 * resolvedor por jeito seria escrever oito vezes a mesma conta.
 *
 * Aqui há UMA conta, e ela vem da equação química que o próprio enunciado
 * traz: a proporção entre os coeficientes. O resolvedor lê `2KClO₃ → 2KCl +
 * 3O₂`, descobre de que substância se parte e qual se pergunta, e faz o
 * caminho que o aluno tem de fazer — massa → mol → proporção → mol → massa.
 *
 * ## Por que isso é exatamente o que falta ensinar
 *
 * A resposta genérica mostrava o número e escondia a ponte. A ponte é sempre a
 * mesma, e é a razão dos coeficientes: é a única coisa que distingue
 * estequiometria de regra de três.
 */

/** Uma resolução: os passos e a resposta recalculada. */
interface Resolucao {
  readonly passos: readonly Passo[];
  readonly valor: string;
}

/** O volume molar nas CNTP que o banco usa. */
const VOLUME_MOLAR = 22.4;

/** Duas casas, como as respostas de química do banco. */
const duas = (valor: number): string => valor.toFixed(2);

/** A vírgula brasileira dentro do TeX. */
const tex = (valor: number): string => duas(valor).replace('.', '{,}');

/** Um termo da equação: `2KClO₃` vira `{ coeficiente: 2, formula: 'KClO3' }`. */
export interface Termo {
  readonly coeficiente: number;
  readonly formula: string;
}

/**
 * Os nomes que o enunciado usa no lugar da fórmula.
 *
 * «a combustão completa do metano» é como o livro escreve, e traduzir o nome em
 * fórmula é o primeiro passo que o aluno tem de dar sozinho.
 */
const FORMULA_DO_NOME: Readonly<Record<string, string>> = {
  metano: 'CH4',
  água: 'H2O',
  agua: 'H2O',
  etano: 'C2H6',
  propano: 'C3H8',
  butano: 'C4H10',
  acetileno: 'C2H2',
  ferro: 'Fe',
  calcário: 'CaCO3',
  calcario: 'CaCO3',
};

/** A fórmula é legível e tem massa? É assim que se sabe que ela é fórmula. */
function ehFormula(texto: string): boolean {
  const molar = massaMolarDaFormula(texto);
  return molar !== undefined && molar > 0;
}

/**
 * Um termo, lido do FIM para o começo.
 *
 * O pedaço pode vir com a frase colada: «Na reação H₂». Começar pela esquerda
 * leria `Na` como sódio — que é um elemento de verdade, e por isso o erro
 * passaria calado. Tentando os sufixos do mais longo ao mais curto, só
 * sobrevive o que é fórmula inteira.
 *
 * `½O₂` aparece porque é como o livro escreve a síntese da água; sem ele, o
 * oxigênio entraria com coeficiente 1 e a conta sairia pela metade.
 */
function lerTermo(bruto: string): Termo | null {
  const palavras = semSubscritos(bruto).trim().split(/\s+/).filter(Boolean);

  for (let inicio = 0; inicio < palavras.length; inicio++) {
    const sufixo = palavras.slice(inicio).join(' ');

    const meio = /^½\s*(.+)$/.exec(sufixo);
    if (meio !== null && ehFormula(meio[1]!)) {
      return { coeficiente: 0.5, formula: meio[1]!.trim() };
    }

    // O número ANTES de uma maiúscula é coeficiente; o de dentro é índice.
    const comNumero = /^(\d+)\s*([A-Z].*)$/.exec(sufixo);
    if (comNumero !== null && ehFormula(comNumero[2]!)) {
      return { coeficiente: Number(comNumero[1]), formula: comNumero[2]!.trim() };
    }

    if (/^[A-Z]/.test(sufixo) && ehFormula(sufixo)) {
      return { coeficiente: 1, formula: sufixo };
    }
  }

  /*
   * E, se nada serviu, do começo para o fim.
   *
   * A prosa também vem DEPOIS da fórmula: «… → Fe + CO₂ tem 4 coeficientes».
   * O sufixo é tentado primeiro de propósito — em «Na reação H₂» o começo é um
   * elemento de verdade, o sódio, e aceitá-lo seria um erro calado.
   */
  for (let fim = palavras.length; fim > 0; fim--) {
    const prefixo = palavras.slice(0, fim).join(' ');

    const comNumero = /^(\d+)\s*([A-Z].*)$/.exec(prefixo);
    if (comNumero !== null && ehFormula(comNumero[2]!)) {
      return { coeficiente: Number(comNumero[1]), formula: comNumero[2]!.trim() };
    }

    if (/^[A-Z]/.test(prefixo) && ehFormula(prefixo)) {
      return { coeficiente: 1, formula: prefixo };
    }
  }

  return null;
}

export interface Equacao {
  readonly reagentes: readonly Termo[];
  readonly produtos: readonly Termo[];
  /** A equação como ela aparece no enunciado, para o primeiro passo. */
  readonly escrita: string;
}

/**
 * A equação dentro do enunciado.
 *
 * Ela vem no meio da frase — «A reação é NaOH + HCl → NaCl + H₂O. Que massa…» —,
 * então o corte é feito pela seta e os dois lados param na pontuação. A vírgula
 * conta como parada: sem isso, o lado direito engoliria a pergunta inteira.
 */
export function lerEquacao(texto: string): Equacao | null {
  const comSeta = /([^.?!,;:]*)→([^.?!,;:]*)/.exec(texto);
  if (comSeta === null) {
    return null;
  }

  const partes = (lado: string): Termo[] =>
    lado
      .split('+')
      .map((pedaco) => lerTermo(pedaco))
      .filter((termo): termo is Termo => termo !== null);

  const reagentes = partes(comSeta[1]!);
  const produtos = partes(comSeta[2]!);

  if (reagentes.length === 0 || produtos.length === 0) {
    return null;
  }

  // A equação escrita começa no primeiro reagente, e não no «Na reação».
  const bruto = comSeta[1]!;
  const corte = bruto.lastIndexOf(reagentes[0]!.formula[0]!, bruto.indexOf('+') === -1 ? bruto.length : bruto.indexOf('+'));

  return {
    reagentes,
    produtos,
    escrita: `${bruto.slice(Math.max(corte, 0)).trim()} → ${comSeta[2]!.trim()}`,
  };
}

/** A massa molar, ou `null` se a fórmula não for legível. */
function molarDe(formula: string): number | null {
  return massaMolarDaFormula(formula) ?? null;
}

/** O termo cuja fórmula bate com o nome citado no enunciado. */
function acharTermo(termos: readonly Termo[], formula: string): Termo | null {
  const alvo = semSubscritos(formula).replace(/\s/g, '');
  return termos.find((termo) => semSubscritos(termo.formula).replace(/\s/g, '') === alvo) ?? null;
}

/** Os passos comuns: a equação, a proporção, e o fecho. */
function trilha(
  equacao: Equacao,
  partida: Termo,
  alvo: Termo,
  molsPartida: number,
  passosIniciais: readonly Passo[],
  fechamento: readonly Passo[],
  valor: number,
): Resolucao {
  const mols = (molsPartida * alvo.coeficiente) / partida.coeficiente;

  return {
    passos: [
      { descricao: 'A equação balanceada é o que dá a proporção.', tex: `\\text{${equacao.escrita}}` },
      ...passosIniciais,
      {
        descricao: 'Os coeficientes dizem quantos mols saem por mol que entra.',
        tex: `\\frac{${tex(mols)}}{${alvo.coeficiente}} = \\frac{${tex(molsPartida)}}{${partida.coeficiente}}`,
        nota: 'É esta razão que distingue estequiometria de regra de três.',
      },
      ...fechamento,
    ],
    valor: duas(valor),
  };
}

/** `de 245 g de KClO₃` / `de 3 mol de H₂`. */
function lerPartida(texto: string): { quantidade: number; unidade: 'g' | 'mol'; formula: string } | null {
  /*
   * A quantidade de partida é a que vem DEPOIS de «partindo de».
   *
   * «cada mol de N₂ consome 3 mol de H₂. Partindo de 2 mol de N₂…» traz dois
   * números com a mesma cara, e o primeiro é a proporção, não o dado. Pegar o
   * primeiro resolveria a conta errada sem reclamar de nada.
   */
  const depoisDeMarcador = /(?:[Pp]artindo de|a partir de|sai de|vem de|queima de)\s+([\d.,]+)\s*(g|mol)\s+de\s+([A-Za-zÀ-ÿ0-9₀-₉()]+)/.exec(
    texto,
  );
  const achado =
    depoisDeMarcador ?? /([\d.,]+)\s*(g|mol)\s+de\s+([A-Za-zÀ-ÿ0-9₀-₉()]+)/.exec(texto);

  if (achado === null) {
    return null;
  }

  const escrito = achado[3]!;
  const formula = FORMULA_DO_NOME[escrito.toLowerCase()] ?? escrito;

  return {
    quantidade: Number(achado[1]!.replace(',', '.')),
    unidade: achado[2] as 'g' | 'mol',
    formula,
  };
}

/** A substância perguntada: «quantos mols de NH₃», «que massa de CO₂». */
function lerAlvo(texto: string): string | null {
  /*
   * A substância perguntada é a da PERGUNTA, não a primeira que aparece.
   *
   * «cada mol de N₂ consome 3 mol de H₂. Partindo de 2 mol de N₂, quantos mols
   * de H₂ são necessários?» tem três «mol de» antes do que se quer saber.
   */
  const naPergunta =
    /(?:quantos\s+mols?|que\s+massa|Que\s+massa|Que\s+VOLUME|que\s+volume|número\s+de\s+mols)\s+de\s+([A-Za-zÀ-ÿ0-9₀-₉()]+)/.exec(
      texto,
    );
  const achado =
    naPergunta ?? /(?:mols?|massa|VOLUME|volume)\s+de\s+([A-Za-zÀ-ÿ0-9₀-₉()]+)/.exec(texto);
  const escrito = achado?.[1];
  return escrito === undefined ? null : (FORMULA_DO_NOME[escrito.toLowerCase()] ?? escrito);
}

/**
 * O resolvedor único da estequiometria.
 *
 * Reconhece o que se pede pelo verbo da pergunta — mols, massa ou volume — e
 * faz sempre o mesmo caminho até a proporção.
 */
function porProporcao(texto: string): Resolucao | null {
  const equacao = lerEquacao(texto);
  const partidaBruta = lerPartida(texto);
  const alvoBruto = lerAlvo(texto);

  if (equacao === null || partidaBruta === null || alvoBruto === null) {
    return null;
  }

  const todos = [...equacao.reagentes, ...equacao.produtos];
  const partida = acharTermo(todos, partidaBruta.formula);
  // O alvo nem sempre é produto: «quantos mols de O₂ são necessários» pergunta
  // quanto se CONSOME, e a proporção dos coeficientes é exatamente a mesma.
  const alvo = acharTermo(todos, alvoBruto);

  if (partida === null || alvo === null || partida.formula === alvo.formula) {
    return null;
  }

  const molarPartida = molarDe(partida.formula);
  const molarAlvo = molarDe(alvo.formula);
  if (molarPartida === null || molarAlvo === null || molarPartida <= 0) {
    return null;
  }

  const molsPartida =
    partidaBruta.unidade === 'mol' ? partidaBruta.quantidade : partidaBruta.quantidade / molarPartida;
  const molsAlvo = (molsPartida * alvo.coeficiente) / partida.coeficiente;

  const iniciais: Passo[] =
    partidaBruta.unidade === 'mol'
      ? []
      : [
          {
            descricao: 'A massa de partida vira mols pela massa molar.',
            tex: `n = \\frac{${tex(partidaBruta.quantidade)}}{${tex(molarPartida)}} = ${tex(molsPartida)}\\ \\text{mol}`,
          },
        ];

  const querVolume = /VOLUME|volume/.test(texto);
  const querMassa = /massa/.test(texto);

  if (querVolume) {
    const litros = molsAlvo * VOLUME_MOLAR;
    return trilha(
      equacao,
      partida,
      alvo,
      molsPartida,
      iniciais,
      [
        {
          descricao: 'Nas CNTP, cada mol de gás ocupa 22,4 litros.',
          tex: `V = ${tex(molsAlvo)} \\cdot ${tex(VOLUME_MOLAR)} = ${tex(litros)}\\ \\text{L}`,
        },
      ],
      litros,
    );
  }

  if (querMassa) {
    const massa = molsAlvo * molarAlvo;
    return trilha(
      equacao,
      partida,
      alvo,
      molsPartida,
      iniciais,
      [
        {
          descricao: 'Os mols formados voltam a ser massa pela massa molar.',
          tex: `m = ${tex(molsAlvo)} \\cdot ${tex(molarAlvo)} = ${tex(massa)}\\ \\text{g}`,
        },
      ],
      massa,
    );
  }

  return trilha(
    equacao,
    partida,
    alvo,
    molsPartida,
    iniciais,
    [{ descricao: 'E esse é o número de mols formados.', tex: `n = ${tex(molsAlvo)}\\ \\text{mol}` }],
    molsAlvo,
  );
}

/**
 * Rendimento: o que a reação daria, menos o que ela perde.
 *
 * «100 g de CaCO₃ reagem com excesso de ácido, rendimento 80%» não escreve a
 * equação — e sem ela a proporção não pode ser lida. Por isso os pares vêm
 * declarados aqui: todos são de um para um em mols, e dizer isso em voz alta é
 * mais honesto do que adivinhar.
 */
const PRODUTO_DO_REAGENTE: Readonly<Record<string, string>> = {
  CaCO3: 'CO2',
  H2: 'H2O',
  C: 'CO2',
  Mg: 'MgO',
  Na: 'NaCl',
  Zn: 'H2',
};

function porRendimento(texto: string): Resolucao | null {
  const rendimento = /rendimento é de\s+([\d.,]+)\s*%/.exec(texto);
  const partida = /([\d.,]+)\s*g\s+de\s+([A-Za-zÀ-ÿ0-9₀-₉()]+)/.exec(texto);
  const alvo = lerAlvo(texto);

  if (rendimento === null || partida === null || alvo === null) {
    return null;
  }

  const reagente = semSubscritos(partida[2]!);
  const esperado = PRODUTO_DO_REAGENTE[reagente];
  if (esperado === undefined || esperado !== semSubscritos(alvo)) {
    return null;
  }

  const molarReagente = molarDe(reagente);
  const molarProduto = molarDe(alvo);
  if (molarReagente === null || molarProduto === null || molarReagente <= 0) {
    return null;
  }

  const massa = Number(partida[1]!.replace(',', '.'));
  const fracao = Number(rendimento[1]!.replace(',', '.')) / 100;
  const mols = massa / molarReagente;
  const teorica = mols * molarProduto;
  const real = teorica * fracao;

  return {
    passos: [
      {
        descricao: 'Primeiro, quanto a reação daria se nada se perdesse.',
        tex: `n = \\frac{${tex(massa)}}{${tex(molarReagente)}} = ${tex(mols)}\\ \\text{mol}`,
      },
      {
        descricao: 'Esse é o rendimento TEÓRICO, em massa.',
        tex: `m_{\\text{teórica}} = ${tex(mols)} \\cdot ${tex(molarProduto)} = ${tex(teorica)}\\ \\text{g}`,
      },
      {
        descricao: 'O rendimento é a fração do teórico que de fato se obtém.',
        tex: `m = ${tex(teorica)} \\cdot ${tex(fracao)} = ${tex(real)}\\ \\text{g}`,
        nota: 'Rendimento nunca aumenta a massa: ele só desconta do que a proporção já permitia.',
      },
    ],
    valor: duas(real),
  };
}

/**
 * Mistura de dois reagentes: quem acaba primeiro manda.
 *
 * «Misturam-se 4 g de H₂ com 32 g de O₂» — a pergunta parece a mesma, e não é:
 * aqui há um reagente LIMITANTE, e usar o outro dá um número maior e errado. O
 * passo que importa é a comparação das duas razões.
 */
function porLimitante(texto: string): Resolucao | null {
  if (!/Misturam-se|Reagem/i.test(texto)) {
    return null;
  }

  const equacao = lerEquacao(texto);
  const alvoBruto = lerAlvo(texto);
  if (equacao === null || alvoBruto === null) {
    return null;
  }

  const entradas = [...texto.matchAll(/([\d.,]+)\s*g\s+de\s+([A-Z][A-Za-z0-9₀-₉()]*)/g)].map(
    (achado) => ({
      massa: Number(achado[1]!.replace(',', '.')),
      formula: achado[2]!,
    }),
  );

  if (entradas.length < 2) {
    return null;
  }

  const alvo = acharTermo(equacao.produtos, alvoBruto);
  if (alvo === null) {
    return null;
  }

  const disponiveis = entradas.map((entrada) => {
    const termo = acharTermo(equacao.reagentes, entrada.formula);
    const molar = molarDe(entrada.formula);
    if (termo === null || molar === null || molar <= 0) {
      return null;
    }
    const mols = entrada.massa / molar;
    return { ...entrada, termo, molar, mols, razao: mols / termo.coeficiente };
  });

  if (disponiveis.some((d) => d === null)) {
    return null;
  }

  const lista = disponiveis as NonNullable<(typeof disponiveis)[number]>[];
  const limitante = lista.reduce((menor, atual) => (atual.razao < menor.razao ? atual : menor));
  const molsAlvo = limitante.razao * alvo.coeficiente;

  // A mesma mistura responde em mols ou em gramas, conforme a pergunta.
  const molarAlvo = molarDe(alvo.formula);
  const querMassa = /massa/.test(texto) && molarAlvo !== null;
  const fecho: Passo[] = querMassa
    ? [
        {
          descricao: 'Os mols formados voltam a ser massa pela massa molar.',
          tex: `m = ${tex(molsAlvo)} \\cdot ${tex(molarAlvo!)} = ${tex(molsAlvo * molarAlvo!)}\\ \\text{g}`,
        },
      ]
    : [];

  return {
    passos: [
      { descricao: 'A equação balanceada é o que dá a proporção.', tex: `\\text{${equacao.escrita}}` },
      {
        descricao: 'Cada massa vira mols pela sua massa molar.',
        tex: lista
          .map((d) => `n_{\\text{${d.formula}}} = \\frac{${tex(d.massa)}}{${tex(d.molar)}} = ${tex(d.mols)}`)
          .join(' \\qquad '),
      },
      {
        descricao: 'Divida cada um pelo seu coeficiente: o MENOR resultado é quem acaba primeiro.',
        tex: lista.map((d) => `\\frac{${tex(d.mols)}}{${d.termo.coeficiente}} = ${tex(d.razao)}`).join(' \\qquad '),
        nota: 'Esse é o reagente limitante; o outro sobra, e usar o que sobra dá um número maior e errado.',
      },
      {
        descricao: 'A quantidade formada segue o limitante.',
        tex: `n = ${tex(limitante.razao)} \\cdot ${alvo.coeficiente} = ${tex(molsAlvo)}\\ \\text{mol}`,
      },
      ...fecho,
    ],
    valor: duas(querMassa ? molsAlvo * molarAlvo! : molsAlvo),
  };
}

/**
 * A queima de um hidrocarboneto, sem equação escrita.
 *
 * «Que VOLUME de CO₂ sai da queima de 1,5 mol de C₄H₁₀?» não traz equação
 * nenhuma — e não precisa: numa combustão completa, cada carbono do
 * combustível vira um CO₂ e cada dois hidrogênios viram uma água. A proporção
 * está na PRÓPRIA FÓRMULA, e é isso que a pergunta cobra.
 */
function porCombustao(texto: string): Resolucao | null {
  const queima = /queima de\s+([\d.,]+)\s*mol\s+de\s+([A-Za-zÀ-ÿ0-9₀-₉()]+)/.exec(texto);
  const alvo = lerAlvo(texto);
  if (queima === null || alvo === null) {
    return null;
  }

  const escrito = queima[2]!;
  const combustivel = FORMULA_DO_NOME[escrito.toLowerCase()] ?? escrito;
  const partes = lerFormula(combustivel);
  if (partes === undefined) {
    return null;
  }

  const carbonos = partes.get('C') ?? 0;
  const hidrogenios = partes.get('H') ?? 0;
  if (carbonos === 0) {
    return null;
  }

  const mols = Number(queima[1]!.replace(',', '.'));
  const ehAgua = semSubscritos(alvo) === 'H2O';
  const porMol = ehAgua ? hidrogenios / 2 : carbonos;
  const molsAlvo = mols * porMol;

  const passos: Passo[] = [
    {
      descricao: 'Na combustão completa, cada carbono vira um CO₂ e cada dois hidrogênios, uma água.',
      tex: `\\text{${combustivel}} \\Rightarrow ${carbonos}\\,\\text{CO}_2 + ${tex(hidrogenios / 2)}\\,\\text{H}_2\\text{O}`,
      nota: 'A proporção não precisa da equação escrita: ela está na própria fórmula.',
    },
    {
      descricao: 'Multiplicamos pelos mols queimados.',
      tex: `n = ${tex(mols)} \\cdot ${tex(porMol)} = ${tex(molsAlvo)}\\ \\text{mol}`,
    },
  ];

  if (/VOLUME|volume/.test(texto)) {
    const litros = molsAlvo * VOLUME_MOLAR;
    return {
      passos: [
        ...passos,
        {
          descricao: 'Nas CNTP, cada mol de gás ocupa 22,4 litros.',
          tex: `V = ${tex(molsAlvo)} \\cdot ${tex(VOLUME_MOLAR)} = ${tex(litros)}\\ \\text{L}`,
        },
      ],
      valor: duas(litros),
    };
  }

  const molar = molarDe(alvo);
  if (/massa/.test(texto) && molar !== null) {
    const massa = molsAlvo * molar;
    return {
      passos: [
        ...passos,
        {
          descricao: 'Os mols voltam a ser massa pela massa molar.',
          tex: `m = ${tex(molsAlvo)} \\cdot ${tex(molar)} = ${tex(massa)}\\ \\text{g}`,
        },
      ],
      valor: duas(massa),
    };
  }

  return { passos, valor: duas(molsAlvo) };
}

/**
 * Quando o enunciado já entrega o limitante.
 *
 * «O reagente limitante fornece 2 mol dele; cada mol produz 2 mol de H₂O, cuja
 * massa molar é 18,015 g/mol» é a conta DEPOIS da parte difícil: quem decide
 * não é mais o aluno, e o que resta é a cadeia mol → mol → massa. Vale como
 * exercício porque é exatamente onde a unidade se perde.
 */
function porLimitanteDado(texto: string): Resolucao | null {
  const fornece = /limitante fornece\s+([\d.,]+)\s*mol/.exec(texto);
  const produz = /produz\s+([\d.,]+)\s*mol/.exec(texto);
  const molar = /massa molar é\s+([\d.,]+)/.exec(texto);

  if (fornece === null || produz === null || molar === null) {
    return null;
  }

  const numero = (achado: RegExpExecArray): number => Number(achado[1]!.replace(',', '.'));
  const [mols, porCada, massaMolar] = [numero(fornece), numero(produz), numero(molar)];
  const molsProduto = mols * porCada;

  return {
    passos: [
      {
        descricao: 'Os mols do produto saem da proporção que o enunciado dá.',
        tex: `n = ${tex(mols)} \\cdot ${tex(porCada)} = ${tex(molsProduto)}\\ \\text{mol}`,
      },
      {
        descricao: 'E a massa sai desses mols pela massa molar.',
        tex: `m = ${tex(molsProduto)} \\cdot ${tex(massaMolar)} = ${tex(molsProduto * massaMolar)}\\ \\text{g}`,
        nota: 'A massa molar é a ponte entre contar partículas e pesar matéria.',
      },
    ],
    valor: duas(molsProduto * massaMolar),
  };
}

/**
 * O que SOBRA do reagente em excesso.
 *
 * A pergunta parece a mesma da massa formada e é o contrário dela: aqui
 * interessa quanto do outro reagente NÃO foi consumido. É onde o aluno que
 * achou o limitante certo ainda erra, por responder o que se formou.
 */
function porExcessoQueSobra(texto: string): Resolucao | null {
  if (!/sobra do reagente em excesso/i.test(texto)) {
    return null;
  }

  const equacao = lerEquacao(texto);
  if (equacao === null) {
    return null;
  }

  const entradas = [...texto.matchAll(/([\d.,]+)\s*g\s+de\s+([A-Z][A-Za-z0-9₀-₉()]*)/g)].map(
    (achado) => ({ massa: Number(achado[1]!.replace(',', '.')), formula: achado[2]! }),
  );

  if (entradas.length < 2) {
    return null;
  }

  const lista = entradas.map((entrada) => {
    const termo = acharTermo(equacao.reagentes, entrada.formula);
    const molar = molarDe(entrada.formula);
    return termo === null || molar === null || molar <= 0
      ? null
      : { ...entrada, termo, molar, mols: entrada.massa / molar, razao: entrada.massa / molar / termo.coeficiente };
  });

  if (lista.some((item) => item === null)) {
    return null;
  }

  const itens = lista as NonNullable<(typeof lista)[number]>[];
  const limitante = itens.reduce((menor, atual) => (atual.razao < menor.razao ? atual : menor));
  const excesso = itens.find((item) => item !== limitante);

  if (excesso === undefined) {
    return null;
  }

  const consumidos = limitante.razao * excesso.termo.coeficiente;
  const sobra = (excesso.mols - consumidos) * excesso.molar;

  return {
    passos: [
      {
        descricao: 'Quem acaba primeiro manda: é o menor mol dividido pelo coeficiente.',
        tex: itens
          .map((i) => `\\frac{${tex(i.mols)}}{${i.termo.coeficiente}} = ${tex(i.razao)}`)
          .join(' \\qquad '),
      },
      {
        descricao: 'O outro só é consumido na proporção do limitante.',
        tex: `n_{\\text{consumido}} = ${tex(limitante.razao)} \\cdot ${excesso.termo.coeficiente} = ${tex(consumidos)}\\ \\text{mol}`,
      },
      {
        descricao: 'O que não foi consumido fica, e volta a ser massa.',
        tex: `m = (${tex(excesso.mols)} - ${tex(consumidos)}) \\cdot ${tex(excesso.molar)} = ${tex(sobra)}\\ \\text{g}`,
        nota: 'Quem responde aqui a massa formada acertou o limitante e errou a pergunta.',
      },
    ],
    valor: duas(sobra),
  };
}

/** As formas de «limitante e rendimento» que as regras declarativas não pegam. */
export const LIMITANTE_E_RENDIMENTO: readonly ((texto: string) => Resolucao | null)[] = [
  porLimitanteDado,
  porExcessoQueSobra,
  porLimitante,
];

export const ESTEQUIOMETRIA: readonly ((texto: string) => Resolucao | null)[] = [
  porRendimento,
  porLimitante,
  porProporcao,
  porCombustao,
];
