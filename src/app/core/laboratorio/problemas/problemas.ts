import { AFIRMACOES } from '@core/laboratorio/problemas/afirmacoes';
import { TITULO_DO_CONCEITO } from '@core/teoria/registro-teorias/registro-teorias';
import type { Passo } from '@core/math/tipos/tipos';
import {
  enunciadoEm,
  semColisoes,
  type Armadilha,
  type Exercicio,
  type GeradorExercicio,
  type Nivel,
  type TraducaoDeTexto,
} from '@core/treino/models/treino.model';
import type { Rng } from '@core/treino/rng/rng';

/**
 * A ala «Resolver problemas» do Laboratório.
 *
 * ## O buraco que ela tapa
 *
 * Todo enunciado do site termina num número: calcule, e digite o resultado.
 * São mais de cinco mil assim, e eles treinam uma coisa só — EXECUTAR. Quem
 * executa bem ainda pode não saber ler uma resolução alheia, nem dizer onde
 * uma conta descarrilhou, nem nomear a regra que o próprio erro violou. Essas
 * três são justamente as que a prova cobra quando o enunciado muda de forma.
 *
 * ## Como sai quase de graça
 *
 * O motor já devolve `resolucao.passos` e `armadilhas` para cada exercício.
 * Isto aqui não gera matemática nova: pega um exercício QUALQUER de um gerador
 * que já existe e o reapresenta de outro jeito.
 *
 * - **complete o passo**: a resolução inteira, com uma linha em branco;
 * - **ache o erro**: a resolução inteira, com uma linha estragada;
 * - **que regra você violou?**: a resposta errada de um colega — que é uma
 *   armadilha do próprio gerador — e a pergunta de qual conceito ela fere.
 *
 * ## O erro é de verdade, e tem nome
 *
 * Estragar um passo não é embaralhar caracteres. As duas deturpações aqui são
 * as duas que de fato acontecem no papel: **o sinal que vira** ao passar o
 * termo para o outro lado, e o **número copiado errado** (12 virando 21). Por
 * isso cada opção errada carrega um diagnóstico com nome — a resposta errada
 * ensina, em vez de só reprovar.
 *
 * ## A resposta é texto canônico
 *
 * `passo:3`, `regra:afim.raiz`, `opcao:2`. Entra no `corrigir` de sempre, pelo
 * mesmo caminho das outras respostas, com armadilha e diagnóstico. Nada de
 * motor de correção paralelo.
 */

/** Os três formatos. */
export type FormatoDeProblema =
  | 'complete-o-passo'
  | 'ache-o-erro'
  | 'qual-regra'
  | 'monte-a-equacao'
  | 'verdadeiro-ou-falso';

/** Uma alternativa clicável. O id É a resposta canônica. */
export interface OpcaoDeProblema {
  /** `passo:3`, `regra:afim.raiz`, `opcao:2`. */
  readonly id: string;
  /** O que se lê no botão, quando há prosa a ler. */
  readonly rotulo: string;
  readonly rotuloTraducoes?: TraducaoDeTexto;
  /** A expressão da alternativa, quando a alternativa é uma expressão. */
  readonly tex?: string;
}

/** Um passo como ele aparece na tela do problema. */
export interface PassoDoProblema {
  /** 1 a n, como o aluno conta. */
  readonly numero: number;
  readonly descricao: string;
  /** Vazio quando é a lacuna: é o que o aluno vai escolher. */
  readonly tex: string;
  readonly nota?: string;
  /** Esta linha é a lacuna a preencher. */
  readonly lacuna?: boolean;
}

/**
 * O que a tela precisa para desenhar um problema.
 *
 * Mora no exercício, ao lado de `palco`, pelo mesmo motivo: o treino que já
 * funciona não precisa saber que isto existe.
 */
export interface ApresentacaoDeProblema {
  readonly formato: FormatoDeProblema;
  readonly passos: readonly PassoDoProblema[];
  readonly opcoes: readonly OpcaoDeProblema[];
}

/** O nome de uma deturpação, que vira o diagnóstico da opção errada. */
type Deslize = 'sinal' | 'numero';

interface Estragado {
  readonly tex: string;
  readonly deslize: Deslize;
}

/* ───────────────────────── estragar um passo ───────────────────────── */

/** Posições de `+` e `-` que são operação, e não parte de um comando TeX. */
function posicoesDeSinal(tex: string): number[] {
  const posicoes: number[] = [];

  for (let i = 1; i < tex.length; i++) {
    const caractere = tex[i];
    if (caractere !== '+' && caractere !== '-') {
      continue;
    }
    // `\-` não existe, mas um `-` colado num comando (`\Rightarrow-`) ainda é
    // operação; o que não é operação é o traço dentro de `\\`.
    if (tex[i - 1] === '\\') {
      continue;
    }
    posicoes.push(i);
  }

  return posicoes;
}

/** O sinal trocado: o deslize de quem passou o termo para o outro lado. */
function comSinalTrocado(tex: string, rng: Rng): string | null {
  const posicoes = posicoesDeSinal(tex);
  if (posicoes.length === 0) {
    return null;
  }

  const i = rng.escolher(posicoes);
  const trocado = tex[i] === '+' ? '-' : '+';

  return tex.slice(0, i) + trocado + tex.slice(i + 1);
}

/** O número copiado errado: 12 virando 21, 7 virando 8. */
function comNumeroTrocado(tex: string, rng: Rng): string | null {
  const numeros = [...tex.matchAll(/\d+/g)];
  if (numeros.length === 0) {
    return null;
  }

  const escolhido = rng.escolher(numeros);
  const original = escolhido[0];
  const inicio = escolhido.index;

  let novo: string;
  if (original.length >= 2 && original[0] !== original[1]) {
    novo = original[1] + original[0] + original.slice(2);
  } else {
    const valor = Number(original[0]);
    novo = String(valor === 9 ? 8 : valor + 1) + original.slice(1);
  }

  if (novo === original) {
    return null;
  }

  return tex.slice(0, inicio) + novo + tex.slice(inicio + original.length);
}

/**
 * Até `quantas` versões estragadas e distintas de uma expressão.
 *
 * Tenta muitas vezes de propósito: as deturpações sorteiam onde mexer, e duas
 * tentativas podem cair no mesmo lugar. O que importa é o conjunto final ser
 * distinto — duas opções iguais na tela entregariam que nenhuma das duas é a
 * certa.
 */
export function estragar(tex: string, rng: Rng, quantas: number): readonly Estragado[] {
  const vistos = new Set<string>([tex]);
  const feitos: Estragado[] = [];

  for (let tentativa = 0; tentativa < quantas * 8 && feitos.length < quantas; tentativa++) {
    const deslize: Deslize = tentativa % 2 === 0 ? 'sinal' : 'numero';
    const candidato =
      deslize === 'sinal' ? comSinalTrocado(tex, rng) : comNumeroTrocado(tex, rng);

    if (candidato === null || vistos.has(candidato)) {
      continue;
    }

    vistos.add(candidato);
    feitos.push({ tex: candidato, deslize });
  }

  return feitos;
}

const DIAGNOSTICO_DO_DESLIZE: Readonly<Record<Deslize, string>> = {
  sinal:
    'Essa linha tem um sinal trocado. Trocar o sinal não é detalhe de escrita: ' +
    'muda o que a conta diz, e o erro viaja até o fim sem dar sinal de si.',
  numero:
    'Essa linha tem um número copiado errado — dois algarismos trocados de ' +
    'lugar. É o erro mais comum de todos, e o único que reler pega.',
};

const DIAGNOSTICO_DO_DESLIZE_TRADUZIDO: Readonly<Record<Deslize, TraducaoDeTexto>> = {
  sinal: {
    fr:
      'Cette ligne a un signe inversé. Changer un signe n’est pas un détail ' +
      'd’écriture : cela change ce que le calcul dit, et l’erreur voyage ' +
      'jusqu’au bout sans se montrer.',
    en:
      'That line has a flipped sign. Flipping a sign is not a writing detail: ' +
      'it changes what the computation says, and the error travels to the end ' +
      'without announcing itself.',
  },
  numero: {
    fr:
      'Cette ligne a un nombre mal recopié — deux chiffres interchangés. ' +
      'C’est l’erreur la plus fréquente, et la seule que relire attrape.',
    en:
      'That line has a miscopied number — two digits swapped. It is the most ' +
      'common slip of all, and the only one that rereading catches.',
  },
};

/* ──────────────────────── escolher onde mexer ──────────────────────── */

/**
 * Qual passo vira a lacuna, ou o erro.
 *
 * No Fácil é o último: a conclusão, que se verifica olhando o passo de cima.
 * Subindo o nível, o ponto anda para trás — e um passo do meio é mais caro
 * porque tudo que vem depois dele continua escrito, e continua coerente com o
 * valor errado.
 */
function ondeMexer(quantos: number, nivel: Nivel, rng: Rng): number {
  if (quantos <= 1) {
    return 0;
  }

  switch (nivel) {
    case 'facil':
      return quantos - 1;
    case 'medio':
      return Math.max(1, quantos - 2);
    default:
      return rng.inteiro(1, quantos - 1);
  }
}

/** Quantas alternativas o nível oferece. */
function quantasOpcoes(nivel: Nivel): number {
  switch (nivel) {
    case 'facil':
    case 'medio':
      return 3;
    case 'dificil':
      return 4;
    default:
      return 5;
  }
}

/* ────────────────────────── o gerador ────────────────────────── */

const FRASES: Readonly<Record<FormatoDeProblema, Readonly<Record<'pt' | 'fr' | 'en', string>>>> = {
  'complete-o-passo': {
    pt: 'Esta resolução está com uma linha em branco. Qual expressão entra nela?',
    fr: 'Cette résolution a une ligne vide. Quelle expression y entre ?',
    en: 'This worked solution has one blank line. Which expression goes in it?',
  },
  'ache-o-erro': {
    pt: 'Esta resolução chega a um resultado errado. Em qual passo está o erro?',
    fr: 'Cette résolution arrive à un résultat faux. À quelle étape est l’erreur ?',
    en: 'This worked solution reaches a wrong result. Which step holds the mistake?',
  },
  'qual-regra': {
    pt: 'Um colega respondeu isto, e errou. Que regra ele deixou passar?',
    fr: 'Un camarade a répondu ceci, et s’est trompé. Quelle règle a-t-il laissé passer ?',
    en: 'A classmate answered this, and got it wrong. Which rule did they miss?',
  },
  'monte-a-equacao': {
    pt: 'Não resolva: só diga qual expressão traduz este enunciado.',
    fr: 'Ne résolvez pas : dites seulement quelle expression traduit cet énoncé.',
    en: 'Do not solve: just say which expression translates this statement.',
  },
  'verdadeiro-ou-falso': {
    pt: 'Verdadeiro ou falso? Se for falso, escolha o valor que derruba a afirmação.',
    fr: 'Vrai ou faux ? Si c’est faux, choisissez la valeur qui fait tomber l’affirmation.',
    en: 'True or false? If it is false, pick the value that brings the claim down.',
  },
};

const FORMATO_DA_RESPOSTA: Readonly<
  Record<FormatoDeProblema, Readonly<Record<'pt' | 'fr' | 'en', string>>>
> = {
  'complete-o-passo': {
    pt: 'toque na expressão que falta',
    fr: 'touchez l’expression manquante',
    en: 'tap the missing expression',
  },
  'ache-o-erro': {
    pt: 'toque no passo errado',
    fr: 'touchez l’étape fautive',
    en: 'tap the faulty step',
  },
  'qual-regra': {
    pt: 'toque na regra violada',
    fr: 'touchez la règle enfreinte',
    en: 'tap the rule that was broken',
  },
  'monte-a-equacao': {
    pt: 'toque na expressão que traduz o enunciado',
    fr: 'touchez l’expression qui traduit l’énoncé',
    en: 'tap the expression that translates the statement',
  },
  'verdadeiro-ou-falso': {
    pt: 'toque em «verdadeiro» ou no contraexemplo',
    fr: 'touchez « vrai » ou le contre-exemple',
    en: 'tap «true» or the counterexample',
  },
};

/** Um problema montado, antes de virar `Exercicio`. */
interface Montado {
  readonly apresentacao: ApresentacaoDeProblema;
  readonly gabarito: string;
  readonly armadilhas: readonly Armadilha<string>[];
  readonly passos: readonly Passo[];
  readonly resumoTex: string;
}

function numerar(passos: readonly Passo[]): PassoDoProblema[] {
  return passos.map((passo, i) => ({
    numero: i + 1,
    descricao: passo.descricao,
    tex: passo.tex,
    nota: passo.nota,
  }));
}

function montarCompleteOPasso(
  origem: Exercicio<unknown>,
  nivel: Nivel,
  rng: Rng,
): Montado | null {
  const passos = origem.resolucao.passos;
  if (passos.length < 2) {
    return null;
  }

  const alvo = ondeMexer(passos.length, nivel, rng);
  const certo = passos[alvo]!.tex.trim();
  if (certo === '') {
    return null;
  }

  const erradas = estragar(certo, rng, quantasOpcoes(nivel) - 1);
  if (erradas.length < 2) {
    return null;
  }

  const baralho = rng.embaralhar([
    { tex: certo, deslize: null as Deslize | null },
    ...erradas.map((e) => ({ tex: e.tex, deslize: e.deslize })),
  ]);

  const opcoes: OpcaoDeProblema[] = baralho.map((item, i) => ({
    id: `opcao:${i + 1}`,
    rotulo: '',
    tex: item.tex,
  }));

  const gabarito = `opcao:${baralho.findIndex((item) => item.deslize === null) + 1}`;

  const armadilhas: Armadilha<string>[] = baralho.flatMap((item, i) =>
    item.deslize === null
      ? []
      : [
          {
            resposta: `opcao:${i + 1}`,
            diagnostico: DIAGNOSTICO_DO_DESLIZE[item.deslize],
            diagnosticoTraducoes: DIAGNOSTICO_DO_DESLIZE_TRADUZIDO[item.deslize],
            passo: alvo,
            conceito: origem.conceitos[0],
          },
        ],
  );

  return {
    apresentacao: {
      formato: 'complete-o-passo',
      passos: numerar(passos).map((passo, i) =>
        i === alvo ? { ...passo, tex: '', lacuna: true } : passo,
      ),
      opcoes,
    },
    gabarito,
    armadilhas,
    passos,
    resumoTex: certo,
  };
}

/**
 * «Qual destas expressões traduz o enunciado?»
 *
 * Montar a equação é o passo que o site inteiro pulava: todo exercício já
 * chegava com a conta armada. Aqui a conta é a RESPOSTA, e não se resolve
 * nada — o que se mede é a tradução do português para a álgebra.
 *
 * As alternativas erradas são deturpações da expressão certa: um sinal que
 * vira, um número copiado trocado. São os dois deslizes de quem traduz
 * depressa, e nenhum deles se percebe depois, porque a conta seguinte sai
 * limpa a partir da equação errada.
 */
function montarMonteAEquacao(
  origem: Exercicio<unknown>,
  nivel: Nivel,
  rng: Rng,
): Montado | null {
  const certa = origem.enunciadoTex.trim();
  if (certa === '') {
    return null;
  }

  const erradas = estragar(certa, rng, quantasOpcoes(nivel) - 1);
  if (erradas.length < 2) {
    return null;
  }

  const baralho = rng.embaralhar([
    { tex: certa, deslize: null as Deslize | null },
    ...erradas.map((e) => ({ tex: e.tex, deslize: e.deslize })),
  ]);

  const opcoes: OpcaoDeProblema[] = baralho.map((item, i) => ({
    id: `opcao:${i + 1}`,
    rotulo: '',
    tex: item.tex,
  }));

  const armadilhas: Armadilha<string>[] = baralho.flatMap((item, i) =>
    item.deslize === null
      ? []
      : [
          {
            resposta: `opcao:${i + 1}`,
            diagnostico: DIAGNOSTICO_DO_DESLIZE[item.deslize],
            diagnosticoTraducoes: DIAGNOSTICO_DO_DESLIZE_TRADUZIDO[item.deslize],
            passo: 0,
            conceito: origem.conceitos[0],
          },
        ],
  );

  return {
    apresentacao: { formato: 'monte-a-equacao', passos: [], opcoes },
    gabarito: `opcao:${baralho.findIndex((item) => item.deslize === null) + 1}`,
    armadilhas,
    // A resolução só aparece depois de conferir: ela é a conta inteira, e
    // mostrá-la antes responderia a pergunta seguinte.
    passos: origem.resolucao.passos,
    resumoTex: certa,
  };
}

function montarAcheOErro(origem: Exercicio<unknown>, nivel: Nivel, rng: Rng): Montado | null {
  const passos = origem.resolucao.passos;
  if (passos.length < 3) {
    return null;
  }

  const alvo = ondeMexer(passos.length, nivel, rng);
  const estragados = estragar(passos[alvo]!.tex.trim(), rng, 1);
  if (estragados.length === 0) {
    return null;
  }

  const estragado = estragados[0]!;
  const exibidos = numerar(passos).map((passo, i) =>
    i === alvo ? { ...passo, tex: estragado.tex } : passo,
  );

  const opcoes: OpcaoDeProblema[] = exibidos.map((passo) => ({
    id: `passo:${passo.numero}`,
    rotulo: `Passo ${passo.numero}`,
    rotuloTraducoes: { fr: `Étape ${passo.numero}`, en: `Step ${passo.numero}` },
  }));

  /*
   * As duas armadilhas são as duas leituras apressadas: parar no passo
   * seguinte, que já está errado porque herdou o erro, e acusar o primeiro,
   * que só repete o enunciado.
   */
  const armadilhas: Armadilha<string>[] = [];
  if (alvo + 1 < passos.length) {
    armadilhas.push({
      resposta: `passo:${alvo + 2}`,
      diagnostico:
        'Esse passo está errado, sim — mas por herança. O erro nasceu antes, e ' +
        'daí em diante toda linha carrega o valor estragado. Procure a PRIMEIRA ' +
        'linha que não se explica pela de cima.',
      diagnosticoTraducoes: {
        fr:
          'Cette étape est fausse, oui — mais par héritage. L’erreur est née ' +
          'avant, et depuis chaque ligne porte la valeur abîmée. Cherchez la ' +
          'PREMIÈRE ligne que celle du dessus n’explique pas.',
        en:
          'That step is wrong, yes — but by inheritance. The mistake was born ' +
          'earlier, and from there every line carries the spoiled value. Look ' +
          'for the FIRST line the one above does not explain.',
      },
      passo: alvo,
      conceito: origem.conceitos[0],
    });
  }
  armadilhas.push({
    resposta: 'passo:1',
    diagnostico:
      'O primeiro passo só escreve o que o enunciado deu. Ele pode estar feio, ' +
      'mas não pode estar errado: não há conta nele ainda.',
    diagnosticoTraducoes: {
      fr:
        'La première étape ne fait qu’écrire ce que l’énoncé a donné. Elle peut ' +
        'être laide, mais pas fausse : il n’y a pas encore de calcul dedans.',
      en:
        'The first step only writes down what the statement gave. It may be ' +
        'ugly, but it cannot be wrong: there is no computation in it yet.',
    },
    passo: 0,
    conceito: origem.conceitos[0],
  });

  return {
    apresentacao: { formato: 'ache-o-erro', passos: exibidos, opcoes },
    gabarito: `passo:${alvo + 1}`,
    armadilhas,
    passos,
    resumoTex: estragado.tex,
  };
}

/** Conceitos do mesmo assunto, para servirem de alternativa plausível. */
function vizinhosDoConceito(conceito: string, quantos: number, rng: Rng): readonly string[] {
  const prefixo = conceito.slice(0, conceito.indexOf('.') + 1);
  const irmaos = Object.keys(TITULO_DO_CONCEITO).filter(
    (id) => id !== conceito && prefixo !== '.' && id.startsWith(prefixo),
  );

  return rng.embaralhar(irmaos).slice(0, quantos);
}

function montarQualRegra(
  origem: Exercicio<unknown>,
  formatarResposta: (valor: unknown) => string,
  nivel: Nivel,
  rng: Rng,
): Montado | null {
  const comConceito = origem.armadilhas.filter(
    (armadilha) =>
      armadilha.conceito !== undefined && TITULO_DO_CONCEITO[armadilha.conceito] !== undefined,
  );
  if (comConceito.length === 0) {
    return null;
  }

  const escolhida = rng.escolher(comConceito);
  const certo = escolhida.conceito!;

  const outros = [
    ...new Set([
      ...origem.conceitos.filter((id) => id !== certo && TITULO_DO_CONCEITO[id] !== undefined),
      ...comConceito.map((a) => a.conceito!).filter((id) => id !== certo),
    ]),
  ];
  const faltam = quantasOpcoes(nivel) - 1 - outros.length;
  // Dedupe no fim: um irmão de assunto pode já estar entre as armadilhas, e
  // duas opções iguais na tela entregam que nenhuma das duas é a certa.
  const candidatos = [
    ...new Set([
      ...outros,
      ...(faltam > 0 ? vizinhosDoConceito(certo, faltam + 2, rng) : []),
    ]),
  ].filter((id) => id !== certo);

  if (candidatos.length < 2) {
    return null;
  }

  const baralho = rng.embaralhar([certo, ...candidatos.slice(0, quantasOpcoes(nivel) - 1)]);
  const opcoes: OpcaoDeProblema[] = baralho.map((id) => ({
    id: `regra:${id}`,
    rotulo: TITULO_DO_CONCEITO[id] ?? id,
  }));

  return {
    apresentacao: { formato: 'qual-regra', passos: [], opcoes },
    gabarito: `regra:${certo}`,
    armadilhas: [],
    passos: origem.resolucao.passos,
    resumoTex: formatarResposta(escolhida.resposta),
  };
}

/** O enunciado nas três línguas, com a frase do formato à frente. */
function enunciadosDoProblema(
  origem: Exercicio<unknown>,
  formato: FormatoDeProblema,
  resumo: string,
): Readonly<Record<'pt' | 'fr' | 'en', string>> {
  const base = {
    pt: origem.enunciado,
    fr: enunciadoEm(origem, 'fr'),
    en: enunciadoEm(origem, 'en'),
  };

  const colega: Readonly<Record<'pt' | 'fr' | 'en', string>> = {
    pt: `Ele respondeu ${resumo}.`,
    fr: `Il a répondu ${resumo}.`,
    en: `They answered ${resumo}.`,
  };

  const idiomas = ['pt', 'fr', 'en'] as const;
  const montado = {} as Record<'pt' | 'fr' | 'en', string>;

  for (const idioma of idiomas) {
    montado[idioma] =
      formato === 'qual-regra'
        ? `${FRASES[formato][idioma]} «${base[idioma]}» ${colega[idioma]}`
        : `${FRASES[formato][idioma]} «${base[idioma]}»`;
  }

  return montado;
}

/**
 * Transforma um gerador qualquer num gerador de problemas.
 *
 * Tenta várias vezes antes de desistir: nem todo sorteio serve — há resoluções
 * de dois passos, há passo sem expressão, há exercício cujas armadilhas não
 * declaram conceito. Em vez de aceitar um problema capenga, sorteia-se outro.
 */
export function criarProblema<T>(
  base: GeradorExercicio<T>,
  formato: FormatoDeProblema,
): GeradorExercicio<string> {
  let rotulos: Readonly<Record<string, string>> = {};

  return {
    topicoId: `problema-${formato}-${base.topicoId}`,
    formatoResposta: FORMATO_DA_RESPOSTA[formato].pt,
    formatoRespostaTraducoes: {
      fr: FORMATO_DA_RESPOSTA[formato].fr,
      en: FORMATO_DA_RESPOSTA[formato].en,
    },

    gerar(nivel: Nivel, rng: Rng): Exercicio<string> {
      for (let tentativa = 0; tentativa < 24; tentativa++) {
        const origem = base.gerar(nivel, rng);

        const montado =
          formato === 'complete-o-passo'
            ? montarCompleteOPasso(origem, nivel, rng)
            : formato === 'ache-o-erro'
              ? montarAcheOErro(origem, nivel, rng)
              : formato === 'monte-a-equacao'
                ? montarMonteAEquacao(origem, nivel, rng)
                : montarQualRegra(origem, (valor) => base.formatar(valor as T), nivel, rng);

        if (montado === null) {
          continue;
        }

        const enunciados = enunciadosDoProblema(origem, formato, montado.resumoTex);

        rotulos = Object.fromEntries(
          montado.apresentacao.opcoes.map((opcao) => [
            opcao.id,
            opcao.rotulo || opcao.tex || opcao.id,
          ]),
        );

        return {
          id: `problema-${formato}-${origem.id}`,
          nivel,
          enunciado: enunciados.pt,
          traducoes: {
            fr: { enunciado: enunciados.fr },
            en: { enunciado: enunciados.en },
          },
          /*
           * Em «monte a equação» a fórmula do enunciado É a resposta: exibi-la
           * ao lado da pergunta entregaria o exercício.
           */
          enunciadoTex: formato === 'qual-regra' ? origem.enunciadoTex : '',
          gabarito: montado.gabarito,
          resolucao: { resultado: montado.gabarito, passos: montado.passos },
          conceitos: origem.conceitos,
          armadilhas: semColisoes(montado.armadilhas, montado.gabarito, (a, b) => a === b),
          problema: montado.apresentacao,
        };
      }

      throw new Error(
        `Nenhum sorteio de ${base.topicoId} serviu para o formato ${formato}. ` +
          'Escolha outro gerador de base: este não tem resolução longa o bastante, ' +
          'ou não declara conceito nas armadilhas.',
      );
    },

    /*
     * O aluno responde tocando, então a entrada já vem canônica. Aceitar também
     * o número solto é o que faz o teclado continuar servindo — e é o que
     * permite responder sem o mouse.
     */
    analisar(entrada: string): string | null {
      const texto = entrada.trim().toLowerCase();
      if (texto === '') {
        return null;
      }
      if (/^(passo|regra|opcao):/.test(texto)) {
        return texto;
      }
      if (/^\d+$/.test(texto)) {
        return formato === 'ache-o-erro' ? `passo:${texto}` : `opcao:${texto}`;
      }
      return null;
    },

    saoEquivalentes: (a, b) => a === b,
    formatar: (valor) => rotulos[valor] ?? valor,
  };
}

/* ──────────── verdadeiro ou falso, com contraexemplo ──────────── */

const ROTULO_VERDADEIRO: Readonly<Record<'pt' | 'fr' | 'en', string>> = {
  pt: 'Verdadeiro: vale sempre',
  fr: 'Vrai : cela vaut toujours',
  en: 'True: it always holds',
};

/**
 * «Verdadeiro ou falso? Se for falso, qual valor derruba?»
 *
 * O formato que prepara o «mostre que W não é subespaço» do MATH 204. Dizer
 * «falso» é barato; o que a prova cobra é exibir a TESTEMUNHA — um valor em
 * que a afirmação falha. Por isso a resposta de uma afirmação falsa não é a
 * palavra, é o contraexemplo.
 *
 * Entre os candidatos há sempre valores que SATISFAZEM a afirmação falsa, e
 * escolher um deles tem diagnóstico próprio: é a confusão entre «um caso em
 * que vale» e «vale sempre», que é a confusão que o formato existe para
 * desfazer.
 */
export function criarAtividadeVerdadeiroOuFalso(): GeradorExercicio<string> {
  let rotulos: Readonly<Record<string, string>> = {};

  return {
    topicoId: 'laboratorio-verdadeiro-ou-falso',
    formatoResposta: FORMATO_DA_RESPOSTA['verdadeiro-ou-falso'].pt,
    formatoRespostaTraducoes: {
      fr: FORMATO_DA_RESPOSTA['verdadeiro-ou-falso'].fr,
      en: FORMATO_DA_RESPOSTA['verdadeiro-ou-falso'].en,
    },

    gerar(nivel: Nivel, rng: Rng): Exercicio<string> {
      /*
       * No Fácil só afirmações falsas, e com elas o aluno aprende o que é um
       * contraexemplo. As verdadeiras entram depois: elas são mais duras,
       * porque exigem concluir que NENHUM valor quebra — e é aí que a tentação
       * de chutar «falso» aparece.
       */
      const candidatas =
        nivel === 'facil' ? AFIRMACOES.filter((a) => !a.verdadeira) : AFIRMACOES;
      const afirmacao = rng.escolher(candidatas);

      const baralho = rng.embaralhar(afirmacao.candidatos);
      const opcoes: OpcaoDeProblema[] = [
        {
          id: 'vf:verdadeiro',
          rotulo: ROTULO_VERDADEIRO.pt,
          rotuloTraducoes: { fr: ROTULO_VERDADEIRO.fr, en: ROTULO_VERDADEIRO.en },
        },
        ...baralho.map((candidato) => ({
          id: `contra:${candidato.id}`,
          rotulo: '',
          tex: candidato.tex,
        })),
      ];

      const quebra = baralho.find((candidato) => candidato.quebra);
      const gabarito =
        afirmacao.verdadeira || quebra === undefined ? 'vf:verdadeiro' : `contra:${quebra.id}`;

      const armadilhas: Armadilha<string>[] = afirmacao.verdadeira
        ? baralho.map((candidato) => ({
            resposta: `contra:${candidato.id}`,
            diagnostico:
              'Esse valor não derruba nada: substitua e confira que os dois lados dão o mesmo. ' +
              'Quando nenhum caso quebra, a afirmação é verdadeira.',
            diagnosticoTraducoes: {
              fr:
                'Cette valeur ne fait rien tomber : substituez et vérifiez que les deux côtés ' +
                'donnent la même chose. Quand aucun cas ne casse, l’affirmation est vraie.',
              en:
                'That value brings nothing down: substitute it and check that both sides agree. ' +
                'When no case breaks, the claim is true.',
            },
            passo: 0,
            conceito: 'laboratorio.contraexemplo',
          }))
        : [
            {
              resposta: 'vf:verdadeiro',
              diagnostico:
                'A afirmação falha em algum valor — e achar esse valor é o exercício. Um caso ' +
                'em que ela funciona não a torna verdadeira.',
              diagnosticoTraducoes: {
                fr:
                  'L’affirmation échoue pour une certaine valeur — et trouver cette valeur est ' +
                  'l’exercice. Un cas où elle marche ne la rend pas vraie.',
                en:
                  'The claim fails for some value — and finding that value is the exercise. One ' +
                  'case where it works does not make it true.',
              },
              passo: 0,
              conceito: 'laboratorio.contraexemplo',
            },
            ...baralho
              .filter((candidato) => !candidato.quebra)
              .map((candidato) => ({
                resposta: `contra:${candidato.id}`,
                diagnostico:
                  'Nesse valor a afirmação SATISFAZ: os dois lados dão o mesmo número. Um ' +
                  'contraexemplo precisa quebrá-la, não confirmá-la.',
                diagnosticoTraducoes: {
                  fr:
                    'Pour cette valeur l’affirmation EST satisfaite : les deux côtés donnent le ' +
                    'même nombre. Un contre-exemple doit la casser, pas la confirmer.',
                  en:
                    'At that value the claim HOLDS: both sides give the same number. A ' +
                    'counterexample has to break it, not confirm it.',
                },
                passo: 0,
                conceito: 'laboratorio.contraexemplo',
              })),
          ];

      rotulos = Object.fromEntries(
        opcoes.map((opcao) => [opcao.id, opcao.rotulo || opcao.tex || opcao.id]),
      );

      return {
        id: `problema-vf-${afirmacao.id}-${rng.inteiro(0, 9999)}`,
        nivel,
        enunciado: FRASES['verdadeiro-ou-falso'].pt,
        traducoes: {
          fr: { enunciado: FRASES['verdadeiro-ou-falso'].fr },
          en: { enunciado: FRASES['verdadeiro-ou-falso'].en },
        },
        enunciadoTex: afirmacao.tex,
        gabarito,
        resolucao: {
          resultado: gabarito,
          passos: [
            {
              descricao: afirmacao.verdadeira
                ? 'Nenhum valor derruba esta: ela vale sempre.'
                : 'Basta UM valor em que ela falhe, e esse valor é a resposta.',
              tex: afirmacao.tex,
            },
            {
              descricao: afirmacao.porque,
              tex: quebra === undefined ? afirmacao.tex : quebra.tex,
              nota: 'Contraexemplo é prova: um caso que quebra derruba a afirmação inteira. Já mil casos que funcionam não a demonstram.',
            },
          ],
        },
        conceitos: ['laboratorio.contraexemplo'],
        armadilhas: semColisoes(armadilhas, gabarito, (a, b) => a === b),
        problema: { formato: 'verdadeiro-ou-falso', passos: [], opcoes },
      };
    },

    analisar(entrada: string): string | null {
      const texto = entrada.trim().toLowerCase();
      if (/^(vf|contra):/.test(texto)) {
        return texto;
      }
      // «v» e «f» pelo teclado: quem responde sem mouse também joga.
      if (texto === 'v' || texto === 'verdadeiro') {
        return 'vf:verdadeiro';
      }
      return null;
    },

    saoEquivalentes: (a, b) => a === b,
    formatar: (valor) => rotulos[valor] ?? valor,
  };
}
