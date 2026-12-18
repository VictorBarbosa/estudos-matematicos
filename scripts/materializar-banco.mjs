/**
 * Transforma os moldes de `banco-de-enunciados.json` em perguntas prontas.
 *
 * ## Por que materializar em vez de sortear na tela
 *
 * O site já sabe ler pergunta pronta: `sortearDoBanco` entrega ao treino um
 * exercício montado a partir de um JSON com `dados-calculo` e `total`, e o
 * caminho está ligado em `sessao-treino.ts`. Quem escreve um arquivo novo na
 * pasta do nível não precisa tocar em gerador nenhum — a pergunta aparece.
 *
 * O molde, por outro lado, é dado com fórmula: ele não tem como virar número
 * sem alguém executar a conta. Em vez de levar um avaliador de expressões para
 * dentro do site — que seria `new Function` em produção, com o custo e o risco
 * que isso tem —, a conta roda AQUI, uma vez, e o que vai para o repositório
 * são perguntas com os números já no lugar.
 *
 * A variedade, que era o motivo de os valores serem dinâmicos, vem da
 * quantidade: cada molde rende várias perguntas, cada uma com o seu sorteio.
 *
 * Rode `npm run banco:materializar` depois de mexer no banco, e depois
 * `npm run enunciados:catalogo`.
 */
import { readFileSync, writeFileSync, mkdirSync, existsSync, readdirSync, rmSync } from 'node:fs';
import { join } from 'node:path';

const BANCO = 'banco-de-enunciados.json';
const PASTA = 'src/app/core/enunciados/enunciados';
const RESOLVEDORES = 'src/app/core/enunciados/models/resolvedores-do-banco.ts';

/** Quantas perguntas cada molde rende. */
const POR_MOLDE = 8;

/**
 * Tópicos cujo corretor só lê número inteiro.
 *
 * `mmc-mdc` aceita `^\\d+$` e nada mais: uma resposta quebrada vira pergunta
 * que o próprio site não sabe corrigir, e o guarda do banco acusa. Em vez de
 * afrouxar o corretor — que está certo, porque mdc e mmc são inteiros —, o
 * sorteio recusa a instância.
 */
const SO_INTEIRO = ['mmc-mdc'];

/* ─────────────── o mesmo ferramental do validador ─────────────── */

const mdc = (a, b) => (b === 0 ? Math.abs(a) : mdc(b, a % b));
const mmc = (a, b) => Math.abs(a * b) / mdc(a, b);
const divisores = (n) => {
  const saida = [];
  for (let d = 1; d <= Math.abs(n); d++) if (n % d === 0) saida.push(d);
  return saida;
};
const nDivisores = (n) => divisores(n).length;
const somaDivisores = (n) => divisores(n).reduce((s, d) => s + d, 0);
const ehPrimo = (n) => n > 1 && divisores(n).length === 2;
const fatoresPrimos = (n) => divisores(n).filter(ehPrimo);
const somaAlgarismos = (n) => String(Math.abs(n)).split('').reduce((s, d) => s + Number(d), 0);
const produtoAlgarismos = (n) => String(Math.abs(n)).split('').reduce((s, d) => s * Number(d), 1);

const AUXILIARES = {
  mdc, mmc, divisores, nDivisores, somaDivisores, ehPrimo, fatoresPrimos,
  somaAlgarismos, produtoAlgarismos,
};

function avaliar(expr, ctx) {
  const nomes = [...Object.keys(ctx), ...Object.keys(AUXILIARES)];
  const valores = [...Object.values(ctx), ...Object.values(AUXILIARES)];
  return Function(...nomes, `"use strict"; return (${expr});`)(...valores);
}

/** Gerador determinístico: o mesmo banco produz sempre os mesmos arquivos. */
function criarRng(semente) {
  let estado = semente >>> 0;
  return () => {
    estado = (estado + 0x6d2b79f5) >>> 0;
    let t = estado;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function sortear(regra, rng) {
  if (regra.escolher) return regra.escolher[Math.floor(rng() * regra.escolher.length)];
  const passo = regra.passo ?? 1;
  const quantos = Math.round((regra.ate - regra.de) / passo);
  return Number((regra.de + Math.round(rng() * quantos) * passo).toFixed(6));
}

/** Quantas casas o enunciado pede, quando pede. */
function casasPedidas(texto) {
  if (/quatro casas|four decimal|quatre d/i.test(texto)) return 4;
  if (/duas casas|two decimal|deux d/i.test(texto)) return 2;
  if (/inteiro mais pr|nearest whole|entier le plus/i.test(texto)) return 0;
  return null;
}

/** O número como o corretor do site o lê: ponto decimal, sem notação científica. */
function escreverNumero(valor, casas) {
  if (casas !== null) return valor.toFixed(casas);
  if (Number.isInteger(valor)) return String(valor);
  return String(Number(valor.toFixed(4)));
}

const citadosEm = (texto) => [...texto.matchAll(/\{([a-zA-Z_][a-zA-Z0-9_]*)\}/g)].map((m) => m[1]);

/* ─────────────────────────── a conversão ─────────────────────────── */

const banco = JSON.parse(readFileSync(BANCO, 'utf8'));
let escritos = 0;
const porTopico = new Map();

/*
 * Os arquivos do banco saem antes de serem reescritos.
 *
 * Sem isto, rodar duas vezes dobraria as perguntas: a numeração continuaria do
 * ponto em que parou e os arquivos antigos ficariam lá, iguais. O prefixo
 * `banco-` separa o que este script escreve do que foi escrito à mão, e é só
 * esse conjunto que ele apaga.
 */
function limparAnteriores() {
  if (!existsSync(PASTA)) return;
  for (const topico of readdirSync(PASTA)) {
    const pastaTopico = join(PASTA, topico);
    for (const nivel of ['facil', 'medio', 'dificil', 'extremo']) {
      const pastaNivel = join(pastaTopico, nivel);
      if (!existsSync(pastaNivel)) continue;
      for (const nome of readdirSync(pastaNivel)) {
        if (nome.startsWith('banco-') && nome.endsWith('.json')) {
          rmSync(join(pastaNivel, nome));
        }
      }
    }
  }
}

limparAnteriores();

/** Tudo em memória primeiro: um molde que falha não deixa meia árvore no disco. */
const paraEscrever = [];

for (const [indice, entrada] of banco.entries()) {
  const citados = [...new Set(citadosEm(entrada.enunciado))];

  /*
   * `total` é a chave que o banco usa para guardar a RESPOSTA. Uma lacuna com
   * esse nome põe a resposta no enunciado, e o guarda do banco acusa cada
   * arquivo gerado — oito de uma vez, por molde. Melhor recusar aqui.
   */
  if (citados.includes('total')) {
    throw new Error(`${entrada.forma}: a lacuna {total} colide com a chave da resposta`);
  }

  const casas = casasPedidas(entrada.enunciado);
  const rng = criarRng((indice + 1) * 7919);

  // Molde sem lacuna é pergunta fixa: uma só, senão o arquivo se repete.
  const quantas = citados.length === 0 ? 1 : POR_MOLDE;
  const vistos = new Set();
  const instancias = [];

  for (let tentativa = 0; tentativa < quantas * 300 && instancias.length < quantas; tentativa++) {
    const ctx = {};
    try {
      for (const [nome, regra] of Object.entries(entrada.variaveis ?? {})) ctx[nome] = sortear(regra, rng);
      for (const [nome, expr] of Object.entries(entrada.derivadas ?? {})) ctx[nome] = avaliar(expr, ctx);
      if ((entrada.restricoes ?? []).some((r) => !avaliar(r, ctx))) continue;

      const resposta = avaliar(entrada.resposta, ctx);
      if (!Number.isFinite(resposta)) continue;

      const dados = {};
      for (const nome of citados) {
        if (!(nome in ctx)) throw new Error(`${entrada.forma}: lacuna {${nome}} sem valor`);
        dados[nome] = escreverNumero(ctx[nome], null);
      }

      if (SO_INTEIRO.includes(entrada.topico) && !Number.isInteger(resposta)) continue;

      const total = escreverNumero(resposta, casas);

      /*
       * A resposta no meio do enunciado entregaria o exercício — salvo quando
       * ELA É um dos dados, como na mediana: ali o trabalho é justamente
       * escolher qual dos valores dados é o certo, e recusar essas instâncias
       * descartaria o tipo inteiro.
       */
      if (entrada.respostaNoEnunciado !== true && Object.values(dados).includes(total)) continue;

      const assinatura = JSON.stringify(dados);
      if (vistos.has(assinatura)) continue;
      vistos.add(assinatura);

      instancias.push({ dados: { ...dados, total } });
    } catch (erro) {
      throw new Error(`${entrada.topico}/${entrada.forma}: ${erro.message}`);
    }
  }

  if (instancias.length === 0) {
    console.error(`sem instância válida: ${entrada.topico}/${entrada.forma}`);
    process.exit(1);
  }

  const vestir = (texto) => texto.replace(/\{([a-zA-Z_][a-zA-Z0-9_]*)\}/g, '{dados-calculo.$1}');
  const destino = join(PASTA, entrada.topico, entrada.dificuldade);

  for (const [k, instancia] of instancias.entries()) {
    paraEscrever.push({
      destino,
      // O nome carrega o índice do molde: achar o molde de uma pergunta na
      // tela é ler o nome do arquivo.
      nome: `banco-${String(indice + 1).padStart(3, '0')}-${String(k + 1).padStart(2, '0')}.json`,
      conteudo: {
        enunciado: {
          br: vestir(entrada.enunciado),
          fr: vestir(entrada.traducoes.fr),
          en: vestir(entrada.traducoes.en),
        },
        'dados-calculo': instancia.dados,
      },
      topico: entrada.topico,
    });
  }
}

for (const { destino, nome, conteudo, topico } of paraEscrever) {
  mkdirSync(destino, { recursive: true });
  writeFileSync(join(destino, nome), `${JSON.stringify(conteudo, null, 2)}\n`, 'utf8');
  escritos += 1;
  porTopico.set(topico, (porTopico.get(topico) ?? 0) + 1);
}

/* ─────────────── os resolvedores, em TypeScript de verdade ─────────────── */

/**
 * A expressão do banco escrita em TeX, com os valores no lugar.
 *
 * Não é um conversor de JavaScript para LaTeX de uso geral: cobre o que os
 * moldes usam. O que ele não souber desenhar sai como fórmula vazia, e aí o
 * passo mostra só a frase — que é melhor que mostrar barra invertida na tela.
 */
function expressaoParaTex(expr, nomes) {
  if (/=>|Array|Set|reduce|filter|flatMap|\?/.test(expr)) return null;

  /** Troca `gatilho(...)` pelo par abre/fecha, respeitando os parênteses de dentro. */
  function envolver(texto, gatilho, abre, fecha) {
    let i = texto.indexOf(gatilho);
    while (i !== -1) {
      const inicio = i + gatilho.length;
      let nivel = 1;
      let j = inicio;
      while (j < texto.length && nivel > 0) {
        if (texto[j] === '(') nivel += 1;
        else if (texto[j] === ')') nivel -= 1;
        j += 1;
      }
      if (nivel !== 0) return null;
      texto = texto.slice(0, i) + abre + texto.slice(inicio, j - 1) + fecha + texto.slice(j);
      i = texto.indexOf(gatilho);
    }
    return texto;
  }

  let t = expr;
  t = t.replace(/Math\.pow\(([^,()]+),\s*([^,()]+)\)/g, '{($1)}^{$2}');
  for (const [gatilho, abre, fecha] of [
    ['Math.sqrt(', '\\sqrt{', '}'],
    ['Math.cbrt(', '\\sqrt[3]{', '}'],
    ['Math.abs(', '\\left|', '\\right|'],
    ['Math.round(', '\\operatorname{arred}\\left(', '\\right)'],
    ['Math.floor(', '\\left\\lfloor ', '\\right\\rfloor'],
    ['Math.ceil(', '\\left\\lceil ', '\\right\\rceil'],
    ['Math.log2(', '\\log_2\\left(', '\\right)'],
    ['mdc(', '\\operatorname{mdc}\\left(', '\\right)'],
    ['mmc(', '\\operatorname{mmc}\\left(', '\\right)'],
    ['somaDivisores(', '\\operatorname{soma\\,dos\\,divisores}\\left(', '\\right)'],
    ['nDivisores(', '\\operatorname{divisores}\\left(', '\\right)'],
    ['fatoresPrimos(', '\\operatorname{primos}\\left(', '\\right)'],
    ['somaAlgarismos(', '\\operatorname{soma\\,dos\\,algarismos}\\left(', '\\right)'],
    ['produtoAlgarismos(', '\\operatorname{produto\\,dos\\,algarismos}\\left(', '\\right)'],
  ]) {
    t = envolver(t, gatilho, abre, fecha);
    if (t === null) return null;
  }

  if (t.includes('Math.')) return null;

  t = t.replace(/\bMath\.PI\b/g, '\\pi');
  t = t.replace(/\*/g, ' \\cdot ').replace(/\//g, ' \\div ');

  /*
   * Os nomes viram interpolação, e não número: o TeX é escrito uma vez, aqui,
   * e preenchido na tela com os valores daquela pergunta.
   */
  for (const nome of [...nomes].sort((a, b) => b.length - a.length)) {
    t = t.replace(new RegExp(`\\b${nome}\\b`, 'g'), '${' + nome + '}');
  }

  return t;
}

const citadasNaExpressao = (expr, nomes) =>
  nomes.filter((nome) => new RegExp(`\\b${nome}\\b`).test(expr));

const marcas = new Set();
const linhas = [];

for (const [indice, entrada] of banco.entries()) {
  const citados = [...new Set(citadosEm(entrada.enunciado))];
  const casas = casasPedidas(entrada.enunciado);

  /*
   * A marca é o FORMATO do enunciado: o texto literal com um número no lugar
   * de cada lacuna. Dois moldes diferentes nunca têm o mesmo formato — se
   * tivessem, seriam o mesmo molde —, e é isso que faz um resolvedor nunca
   * responder pela pergunta do outro, mesmo quando as chaves coincidem.
   */
  const escaparRegex = (texto) => texto.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const marca = entrada.enunciado
    .split(/\{[a-zA-Z_][a-zA-Z0-9_]*\}/)
    .map(escaparRegex)
    .join('-?[\\d.,\\s]+');

  /*
   * Quando o conjunto de chaves já é único no banco, a marca não é necessária
   * — e às vezes não existe: há enunciado que é quase só lacuna, e aí não
   * sobra trecho literal nenhum para citar.
   */
  const assinatura = [...citados].sort().join(',');
  const unicaPorChaves =
    banco.filter((outra) =>
      [...new Set(citadosEm(outra.enunciado))].sort().join(',') === assinatura,
    ).length === 1;

  /*
   * A marca entra SEMPRE, mesmo quando as chaves já são únicas neste banco.
   * O arquivo de enunciados tem milhares de entradas escritas antes desta
   * safra, e uma delas pode ter as mesmas chaves com outra conta — foi o que
   * aconteceu com juros compostos, em que o resolvedor novo respondia o
   * montante a uma pergunta que pedia os juros.
   */
  const marcaUtil = marca;
  const identidade = `${assinatura}|${marcaUtil}`;

  if (marcas.has(identidade)) {
    throw new Error(`${entrada.forma}: outra forma tem as mesmas chaves e o mesmo formato`);
  }
  marcas.add(identidade);

  /*
   * `respostaDoBanco` é a mesma conta escrita só com o que o arquivo guarda.
   * Ela existe porque o sorteio costuma partir de um valor que não vai ao
   * texto — o lado do quadrado, por exemplo, enquanto o enunciado dá o
   * perímetro —, e o resolvedor do site só tem as lacunas para trabalhar.
   */
  const expressao = entrada.respostaDoBanco ?? entrada.resposta;
  const nomes = [...new Set([...Object.keys(entrada.variaveis ?? {}), ...Object.keys(entrada.derivadas ?? {})])];
  const usadas = citadasNaExpressao(expressao, nomes).filter((nome) => citados.includes(nome));
  const derivadasNecessarias = Object.entries(entrada.derivadas ?? {}).filter(
    ([nome]) => citadasNaExpressao(expressao, [nome]).length > 0 && !citados.includes(nome),
  );

  // O resolvedor só sabe recalcular com o que o arquivo guarda: as lacunas.
  const faltando = citadasNaExpressao(expressao, nomes).filter(
    (nome) => !citados.includes(nome) && !derivadasNecessarias.some(([derivada]) => derivada === nome),
  );

  const podeRecalcular = faltando.length === 0 &&
    derivadasNecessarias.every(([, expr]) =>
      citadasNaExpressao(expr, nomes).every((nome) => citados.includes(nome)),
    );

  linhas.push({
    indice,
    topico: entrada.topico,
    forma: entrada.forma,
    marca: marcaUtil,
    chaves: citados,
    usadas,
    derivadas: derivadasNecessarias,
    expressao,
    tex: expressaoParaTex(expressao, [...citados, ...derivadasNecessarias.map(([nome]) => nome)]),
    descricao: entrada.passo.pt,
    casas,
    podeRecalcular,
  });
}

const semRecalculo = linhas.filter((l) => !l.podeRecalcular);
if (semRecalculo.length > 0) {
  console.error('moldes cuja resposta não se recalcula só com as lacunas do arquivo:');
  for (const l of semRecalculo) console.error(`  ${l.topico}/${l.forma}`);
  process.exit(1);
}

const porTopicoResolvedor = new Map();
for (const linha of linhas) {
  const lista = porTopicoResolvedor.get(linha.topico) ?? [];
  lista.push(linha);
  porTopicoResolvedor.set(linha.topico, lista);
}

const escape = (texto) => texto.replace(/\\/g, '\\\\').replace(/'/g, "\\'");

const corpo = [...porTopicoResolvedor]
  .sort((a, b) => a[0].localeCompare(b[0]))
  .map(([topico, lista]) => {
    const itens = lista
      .map((l) => {
        const destruct = l.chaves.map((c) => `const ${c} = valorDe(dados, '${c}');`).join('\n      ');
        const derivadas = l.derivadas.map(([nome, expr]) => `const ${nome} = ${expr};`).join('\n      ');
        const tex = l.tex === null ? null : l.tex.replace(/\\/g, '\\\\');
        return `  (dados, texto) => {
    if (!exatamente(dados, ${l.chaves.map((c) => `'${c}'`).join(', ')})) return null;
${l.marca === '' ? '' : `    if (!/${l.marca.replace(/\//g, '\\/')}/.test(texto)) return null;\n`}
    ${destruct}
    ${derivadas}
    const resposta = ${l.expressao};
    if (!Number.isFinite(resposta)) return null;
    const escrito = ${l.casas === null ? 'numeroDoBanco(resposta)' : `resposta.toFixed(${l.casas})`};
    return {
      valor: escrito,
      passos: [
        {
          descricao: '${escape(l.descricao)}',
          tex: ${tex === null ? "''" : `\`${tex}\``},
        },
        {
          descricao: 'Fazendo a conta com os números do enunciado.',
          tex: ${tex === null ? '`= ${escrito}`' : `\`${tex} = \${escrito}\``},
        },
      ],
    };
  },`;
      })
      .join('\n');
    return `const ${topico.replace(/-/g, '_').toUpperCase()}: readonly ResolvedorDoBanco[] = [\n${itens}\n];\n`;
  })
  .join('\n');

const mapa = [...porTopicoResolvedor]
  .sort((a, b) => a[0].localeCompare(b[0]))
  .map(([topico]) => `  '${topico}': ${topico.replace(/-/g, '_').toUpperCase()},`)
  .join('\n');

const arquivo = `/**
 * Os resolvedores das perguntas vindas do banco de moldes.
 *
 * ARQUIVO GERADO por \`npm run banco:materializar\`. Não edite à mão: o que se
 * edita é \`banco-de-enunciados.json\`, na raiz, e este arquivo se refaz a
 * partir dele.
 *
 * Cada resolvedor reconhece uma forma pelas CHAVES do \`dados-calculo\` e por um
 * trecho literal do enunciado, recalcula a resposta com a mesma conta que
 * gerou o arquivo e devolve a trilha. Recalcular — em vez de repetir o
 * \`total\` — é o que faz o guarda \`passos-do-banco.spec.ts\` conferir a conta:
 * se a fórmula daqui divergir da que escreveu a pergunta, o teste acusa.
 */
import type { Passo } from '@core/math/tipos/tipos';

/** Os dados de uma entrada, sem o \`total\`. */
type Dados = Readonly<Record<string, string>>;

interface ResolucaoDoBanco {
  readonly passos: readonly Passo[];
  readonly valor: string;
}

type ResolvedorDoBanco = (dados: Dados, texto: string) => ResolucaoDoBanco | null;

const valorDe = (dados: Dados, chave: string): number => Number(dados[chave] ?? '0');

const exatamente = (dados: Dados, ...chaves: readonly string[]): boolean =>
  Object.keys(dados).length === chaves.length && chaves.every((chave) => dados[chave] !== undefined);

/** O número como o arquivo o escreveu: sem casas quando é inteiro. */
const numeroDoBanco = (valor: number): string =>
  Number.isInteger(valor) ? String(valor) : String(Number(valor.toFixed(4)));

/*
 * Euclides em laço, e com os dois lados arredondados.
 *
 * A versão recursiva entrava em recursão infinita quando chegava um valor
 * quebrado — o resto entre decimais nunca alcança zero —, e o que o teste
 * mostrava era estouro de pilha, não a conta errada que o causou.
 */
const mdc = (a: number, b: number): number => {
  let x = Math.abs(Math.round(a));
  let y = Math.abs(Math.round(b));
  while (y > 0) {
    const resto = x % y;
    x = y;
    y = resto;
  }
  return x;
};
const mmc = (a: number, b: number): number => {
  const divisor = mdc(a, b);
  return divisor === 0 ? 0 : Math.abs(a * b) / divisor;
};
const divisores = (valor: number): readonly number[] => {
  const saida: number[] = [];
  for (let d = 1; d <= Math.abs(valor); d++) if (valor % d === 0) saida.push(d);
  return saida;
};
const nDivisores = (valor: number): number => divisores(valor).length;
const somaDivisores = (valor: number): number => divisores(valor).reduce((s, d) => s + d, 0);
const ehPrimo = (valor: number): boolean => valor > 1 && divisores(valor).length === 2;
const fatoresPrimos = (valor: number): readonly number[] => divisores(valor).filter(ehPrimo);
const somaAlgarismos = (valor: number): number =>
  String(Math.abs(valor))
    .split('')
    .reduce((s, d) => s + Number(d), 0);
const produtoAlgarismos = (valor: number): number =>
  String(Math.abs(valor))
    .split('')
    .reduce((s, d) => s * Number(d), 1);

${corpo}
/** Por tópico, na ordem em que o banco os traz. */
export const RESOLVEDORES_DO_BANCO: Readonly<Record<string, readonly ResolvedorDoBanco[]>> = {
${mapa}
};
`;

writeFileSync(RESOLVEDORES, arquivo, 'utf8');
console.log(`resolvedores gerados: ${linhas.length}, em ${porTopicoResolvedor.size} tópicos`);

console.log(`${escritos} perguntas escritas, em ${porTopico.size} tópicos`);
for (const [topico, n] of [...porTopico].sort((a, b) => b[1] - a[1])) {
  console.log(`  ${topico.padEnd(28)} ${n}`);
}
