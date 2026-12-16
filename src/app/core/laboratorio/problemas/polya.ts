import type { OpcaoDeProblema } from '@core/laboratorio/problemas/problemas';
import {
  semColisoes,
  type Armadilha,
  type Exercicio,
  type GeradorExercicio,
  type Nivel,
} from '@core/treino/models/treino.model';
import { analisarNumero, numeroComCasas } from '@core/treino/resposta-numerica/resposta-numerica';
import type { Rng } from '@core/treino/rng/rng';

/**
 * Os quatro passos de Pólya, um de cada vez.
 *
 * ## Por que um banco escrito, e não um gerador qualquer
 *
 * «Entender» e «planejar» não se extraem de uma resolução pronta: o que o
 * problema PEDE e que relação liga o dado ao pedido são coisas ditas em
 * português, e um gerador só devolve números e passos. Reapresentar um
 * exercício existente daria a execução — que é justamente o passo que o site
 * inteiro já treina.
 *
 * Então os problemas são escritos, com os quatro passos inteiros, e os
 * números variam a cada sorteio para que a resposta não se decore.
 *
 * ## Por que em quatro telas, e não numa
 *
 * Porque a ordem é o conteúdo. Quem lê «entender → planejar → executar →
 * conferir» numa página só faz o que sempre fez: procura o número. Separado em
 * passos, cada um precisa ser respondido antes de o seguinte aparecer — e o
 * aluno descobre que escolheu a relação errada ANTES de gastar a conta.
 *
 * ## O quarto passo não é enfeite
 *
 * «Conferir» é o passo que a escola pula e a engenharia não perdoa: a unidade
 * bate? a ordem de grandeza faz sentido? se o dado dobrar, a resposta dobra ou
 * cai pela metade? É a única checagem que pega erro de montagem depois que a
 * conta já saiu limpa.
 */

export type PassoDePolya = 'entender' | 'planejar' | 'executar' | 'conferir';

export const PASSOS_DE_POLYA: readonly PassoDePolya[] = [
  'entender',
  'planejar',
  'executar',
  'conferir',
];

/** Um texto nas três línguas do site. */
interface Trilingue {
  readonly pt: string;
  readonly fr: string;
  readonly en: string;
}

interface Alternativa {
  readonly id: string;
  readonly texto?: Trilingue;
  readonly tex?: string;
  readonly certa?: boolean;
  /** Por que esta está errada — vira o diagnóstico. */
  readonly porque?: Trilingue;
}

interface ProblemaDePolya {
  readonly id: string;
  readonly enunciado: Trilingue;
  readonly entender: readonly Alternativa[];
  readonly planejar: readonly Alternativa[];
  readonly resposta: number;
  readonly unidade: string;
  readonly execucao: Trilingue;
  readonly conferir: readonly Alternativa[];
}

/** Os dados sorteados viram texto nas três línguas. */
type Molde = (rng: Rng) => ProblemaDePolya;

const MOLDES: readonly Molde[] = [
  // ─────────────── o reservatório que esvazia ───────────────
  (rng) => {
    const inicial = rng.inteiro(8, 20) * 100;
    const taxa = rng.inteiro(2, 9) * 5;
    const horas = rng.inteiro(4, 12);
    const restante = inicial - taxa * horas;

    return {
      id: 'reservatorio',
      enunciado: {
        pt: `Um reservatório começou com ${inicial} litros e perde ${taxa} litros por hora. Depois de quantas horas ele chega a ${restante} litros?`,
        fr: `Un réservoir contenait ${inicial} litres et perd ${taxa} litres par heure. Au bout de combien d’heures atteint-il ${restante} litres ?`,
        en: `A tank started with ${inicial} litres and loses ${taxa} litres per hour. After how many hours does it reach ${restante} litres?`,
      },
      entender: [
        {
          id: 'tempo',
          certa: true,
          texto: {
            pt: 'Um tempo, em horas',
            fr: 'Un temps, en heures',
            en: 'A time, in hours',
          },
        },
        {
          id: 'volume',
          texto: {
            pt: 'Um volume, em litros',
            fr: 'Un volume, en litres',
            en: 'A volume, in litres',
          },
          porque: {
            pt: 'Litros são os DADOS do problema; a pergunta é «depois de quantas horas».',
            fr: 'Les litres sont les DONNÉES ; la question est « au bout de combien d’heures ».',
            en: 'Litres are the problem’s DATA; the question asks «after how many hours».',
          },
        },
        {
          id: 'vazao',
          texto: {
            pt: 'Uma vazão, em litros por hora',
            fr: 'Un débit, en litres par heure',
            en: 'A flow, in litres per hour',
          },
          porque: {
            pt: 'A vazão já foi dada no enunciado. O que falta é o tempo.',
            fr: 'Le débit est déjà donné dans l’énoncé. Ce qui manque est le temps.',
            en: 'The flow is already given in the statement. What is missing is the time.',
          },
        },
      ],
      planejar: [
        { id: 'certa', certa: true, tex: `${inicial} - ${taxa}\\,t = ${restante}` },
        {
          id: 'soma',
          tex: `${inicial} + ${taxa}\\,t = ${restante}`,
          porque: {
            pt: 'O reservatório PERDE água: a taxa entra subtraindo.',
            fr: 'Le réservoir PERD de l’eau : le débit entre en soustraction.',
            en: 'The tank LOSES water: the rate comes in as a subtraction.',
          },
        },
        {
          id: 'trocado',
          tex: `${restante} - ${taxa}\\,t = ${inicial}`,
          porque: {
            pt: 'O começo e o fim trocaram de lugar: sai-se de onde se começou.',
            fr: 'Le début et la fin ont échangé : on part de là où l’on a commencé.',
            en: 'The start and the end swapped: you set off from where you started.',
          },
        },
        {
          id: 'sem-tempo',
          tex: `${inicial} - ${taxa} = ${restante}`,
          porque: {
            pt: 'Sem o t não há o que descobrir: a taxa age uma vez por hora.',
            fr: 'Sans le t il n’y a rien à trouver : le débit agit une fois par heure.',
            en: 'Without the t there is nothing to find: the rate acts once per hour.',
          },
        },
      ],
      resposta: horas,
      unidade: 'h',
      execucao: {
        pt: `Isolando: t = (${inicial} − ${restante})/${taxa} = ${horas}.`,
        fr: `En isolant : t = (${inicial} − ${restante})/${taxa} = ${horas}.`,
        en: `Isolating: t = (${inicial} − ${restante})/${taxa} = ${horas}.`,
      },
      conferir: [
        {
          id: 'dobro',
          certa: true,
          texto: {
            pt: 'Se a vazão dobrasse, o tempo cairia pela metade',
            fr: 'Si le débit doublait, le temps tomberait de moitié',
            en: 'If the flow doubled, the time would halve',
          },
        },
        {
          id: 'dobro-errado',
          texto: {
            pt: 'Se a vazão dobrasse, o tempo dobraria',
            fr: 'Si le débit doublait, le temps doublerait',
            en: 'If the flow doubled, the time would double',
          },
          porque: {
            pt: 'Perder mais depressa esvazia ANTES: tempo e vazão são inversamente proporcionais.',
            fr: 'Perdre plus vite vide AVANT : le temps et le débit sont inversement proportionnels.',
            en: 'Losing faster empties SOONER: time and flow are inversely proportional.',
          },
        },
        {
          id: 'independe',
          texto: {
            pt: 'O tempo não mudaria se a vazão dobrasse',
            fr: 'Le temps ne changerait pas si le débit doublait',
            en: 'The time would not change if the flow doubled',
          },
          porque: {
            pt: 'A vazão está na equação: mudar ela muda o tempo, necessariamente.',
            fr: 'Le débit est dans l’équation : le changer change le temps, nécessairement.',
            en: 'The flow is in the equation: changing it must change the time.',
          },
        },
      ],
    };
  },

  // ─────────────── o desconto ───────────────
  (rng) => {
    const preco = rng.inteiro(4, 20) * 50;
    const desconto = rng.escolher([10, 20, 25, 40]);
    const pago = (preco * (100 - desconto)) / 100;

    return {
      id: 'desconto',
      enunciado: {
        pt: `Uma peça de ${preco} reais está com ${desconto}% de desconto. Quanto se paga por ela?`,
        fr: `Un article de ${preco} reais est en promotion à ${desconto} % de remise. Combien paie-t-on ?`,
        en: `An item of ${preco} reais has a ${desconto}% discount. How much do you pay for it?`,
      },
      entender: [
        {
          id: 'preco-final',
          certa: true,
          texto: {
            pt: 'O preço final, em reais',
            fr: 'Le prix final, en reais',
            en: 'The final price, in reais',
          },
        },
        {
          id: 'desconto',
          texto: {
            pt: 'O valor do desconto, em reais',
            fr: 'Le montant de la remise, en reais',
            en: 'The discount amount, in reais',
          },
          porque: {
            pt: 'O desconto é um passo do caminho; a pergunta é quanto se PAGA.',
            fr: 'La remise est une étape du chemin ; la question est combien on PAIE.',
            en: 'The discount is a step along the way; the question is how much you PAY.',
          },
        },
        {
          id: 'porcentagem',
          texto: {
            pt: 'Uma porcentagem',
            fr: 'Un pourcentage',
            en: 'A percentage',
          },
          porque: {
            pt: 'A porcentagem foi dada. O que se pede é um valor em reais.',
            fr: 'Le pourcentage est donné. Ce qu’on demande est un montant en reais.',
            en: 'The percentage was given. What is asked for is an amount in reais.',
          },
        },
      ],
      planejar: [
        { id: 'certa', certa: true, tex: `${preco} \\cdot \\frac{${100 - desconto}}{100}` },
        {
          id: 'so-desconto',
          tex: `${preco} \\cdot \\frac{${desconto}}{100}`,
          porque: {
            pt: 'Isso é o desconto, não o preço pago. Quem paga leva o que SOBRA.',
            fr: 'C’est la remise, pas le prix payé. On paie ce qui RESTE.',
            en: 'That is the discount, not the price paid. You pay what is LEFT.',
          },
        },
        {
          id: 'soma',
          tex: `${preco} \\cdot \\frac{${100 + desconto}}{100}`,
          porque: {
            pt: 'Desconto DIMINUI o preço; somar a porcentagem seria um aumento.',
            fr: 'Une remise DIMINUE le prix ; ajouter le pourcentage serait une hausse.',
            en: 'A discount LOWERS the price; adding the percentage would be a rise.',
          },
        },
        {
          id: 'subtrai-direto',
          tex: `${preco} - ${desconto}`,
          porque: {
            pt: 'A porcentagem não se subtrai do preço: ela é uma FRAÇÃO dele.',
            fr: 'Le pourcentage ne se soustrait pas du prix : il en est une FRACTION.',
            en: 'The percentage is not subtracted from the price: it is a FRACTION of it.',
          },
        },
      ],
      resposta: pago,
      unidade: 'reais',
      execucao: {
        pt: `Pagam-se ${100 - desconto}% de ${preco}, que dá ${pago}.`,
        fr: `On paie ${100 - desconto} % de ${preco}, soit ${pago}.`,
        en: `You pay ${100 - desconto}% of ${preco}, which is ${pago}.`,
      },
      conferir: [
        {
          id: 'menor',
          certa: true,
          texto: {
            pt: `O resultado tem de ser menor que ${preco}`,
            fr: `Le résultat doit être inférieur à ${preco}`,
            en: `The result has to be less than ${preco}`,
          },
        },
        {
          id: 'maior',
          texto: {
            pt: `O resultado tem de ser maior que ${preco}`,
            fr: `Le résultat doit être supérieur à ${preco}`,
            en: `The result has to be greater than ${preco}`,
          },
          porque: {
            pt: 'Com desconto se paga MENOS. Uma resposta maior já estaria errada antes da conta.',
            fr: 'Avec une remise on paie MOINS. Une réponse plus grande serait fausse avant même le calcul.',
            en: 'With a discount you pay LESS. A bigger answer would be wrong before the arithmetic.',
          },
        },
        {
          id: 'metade',
          texto: {
            pt: 'O resultado tem de ser exatamente a metade do preço',
            fr: 'Le résultat doit être exactement la moitié du prix',
            en: 'The result has to be exactly half the price',
          },
          porque: {
            pt: 'Metade só com 50% de desconto. A checagem boa é de ORDEM DE GRANDEZA, não de valor exato.',
            fr: 'La moitié, seulement avec 50 % de remise. La bonne vérification porte sur l’ORDRE DE GRANDEUR.',
            en: 'Half only with a 50% discount. The useful check is of ORDER OF MAGNITUDE, not exact value.',
          },
        },
      ],
    };
  },

  // ─────────────── a viagem ───────────────
  (rng) => {
    const velocidade = rng.inteiro(6, 12) * 10;
    const tempo = rng.inteiro(2, 6);
    const distancia = velocidade * tempo;

    return {
      id: 'viagem',
      enunciado: {
        pt: `Um carro mantém ${velocidade} km/h e percorre ${distancia} km. Quanto tempo durou a viagem?`,
        fr: `Une voiture maintient ${velocidade} km/h et parcourt ${distancia} km. Combien de temps a duré le trajet ?`,
        en: `A car keeps ${velocidade} km/h and covers ${distancia} km. How long did the trip take?`,
      },
      entender: [
        {
          id: 'tempo',
          certa: true,
          texto: { pt: 'Um tempo, em horas', fr: 'Un temps, en heures', en: 'A time, in hours' },
        },
        {
          id: 'distancia',
          texto: {
            pt: 'Uma distância, em quilômetros',
            fr: 'Une distance, en kilomètres',
            en: 'A distance, in kilometres',
          },
          porque: {
            pt: 'A distância é dado, não pergunta. O que falta é o tempo.',
            fr: 'La distance est une donnée, pas la question. Ce qui manque est le temps.',
            en: 'The distance is data, not the question. What is missing is the time.',
          },
        },
        {
          id: 'velocidade',
          texto: {
            pt: 'Uma velocidade, em km/h',
            fr: 'Une vitesse, en km/h',
            en: 'A speed, in km/h',
          },
          porque: {
            pt: 'A velocidade também foi dada. Repare na unidade que a resposta deve ter.',
            fr: 'La vitesse est aussi donnée. Regardez l’unité que la réponse doit avoir.',
            en: 'The speed was also given. Look at the unit the answer must carry.',
          },
        },
      ],
      planejar: [
        { id: 'certa', certa: true, tex: `t = \\frac{${distancia}}{${velocidade}}` },
        {
          id: 'invertida',
          tex: `t = \\frac{${velocidade}}{${distancia}}`,
          porque: {
            pt: 'De cabeça para baixo: isso daria horas por quilômetro ao contrário. Confira pela unidade — km dividido por km/h dá h.',
            fr: 'À l’envers : cela donnerait l’inverse. Vérifiez par l’unité — des km divisés par des km/h donnent des h.',
            en: 'Upside down: that would give the reciprocal. Check by the unit — km over km/h gives h.',
          },
        },
        {
          id: 'produto',
          tex: `t = ${distancia} \\cdot ${velocidade}`,
          porque: {
            pt: 'Multiplicar dá km²/h, que não é tempo. A unidade sozinha já reprova a montagem.',
            fr: 'Multiplier donne des km²/h, qui n’est pas un temps. L’unité seule rejette le montage.',
            en: 'Multiplying gives km²/h, which is not a time. The unit alone rejects the setup.',
          },
        },
        {
          id: 'diferenca',
          tex: `t = ${distancia} - ${velocidade}`,
          porque: {
            pt: 'Não se subtraem grandezas diferentes: km menos km/h não é nada.',
            fr: 'On ne soustrait pas des grandeurs différentes : des km moins des km/h ne font rien.',
            en: 'You do not subtract different quantities: km minus km/h is nothing.',
          },
        },
      ],
      resposta: tempo,
      unidade: 'h',
      execucao: {
        pt: `${distancia} ÷ ${velocidade} = ${tempo}.`,
        fr: `${distancia} ÷ ${velocidade} = ${tempo}.`,
        en: `${distancia} ÷ ${velocidade} = ${tempo}.`,
      },
      conferir: [
        {
          id: 'unidade',
          certa: true,
          texto: {
            pt: 'km dividido por km/h dá h: a unidade bate',
            fr: 'des km divisés par des km/h donnent des h : l’unité correspond',
            en: 'km divided by km/h gives h: the unit checks out',
          },
        },
        {
          id: 'unidade-errada',
          texto: {
            pt: 'km dividido por km/h dá km: a unidade bate',
            fr: 'des km divisés par des km/h donnent des km : l’unité correspond',
            en: 'km divided by km/h gives km: the unit checks out',
          },
          porque: {
            pt: 'Os quilômetros se cancelam na divisão, e o que sobra é hora.',
            fr: 'Les kilomètres se simplifient dans la division, et il reste l’heure.',
            en: 'The kilometres cancel in the division, and what is left is the hour.',
          },
        },
        {
          id: 'sem-unidade',
          texto: {
            pt: 'A unidade não importa, o número está certo',
            fr: 'L’unité n’a pas d’importance, le nombre est juste',
            en: 'The unit does not matter, the number is right',
          },
          porque: {
            pt: 'A unidade é metade da resposta: é ela que pega a divisão invertida antes de a conta sair.',
            fr: 'L’unité est la moitié de la réponse : c’est elle qui attrape la division inversée.',
            en: 'The unit is half the answer: it is what catches the flipped division.',
          },
        },
      ],
    };
  },
];

const { saoEquivalentes: proximos, formatar } = numeroComCasas(2, 1e-4);

const COMANDO: Readonly<Record<PassoDePolya, Trilingue>> = {
  entender: {
    pt: 'Passo 1, entender: o que o problema PEDE?',
    fr: 'Étape 1, comprendre : que DEMANDE le problème ?',
    en: 'Step 1, understand: what does the problem ASK for?',
  },
  planejar: {
    pt: 'Passo 2, planejar: que relação liga o dado ao pedido?',
    fr: 'Étape 2, planifier : quelle relation lie la donnée à la question ?',
    en: 'Step 2, plan: which relation links the data to what is asked?',
  },
  executar: {
    pt: 'Passo 3, executar: agora sim, faça a conta.',
    fr: 'Étape 3, exécuter : maintenant, faites le calcul.',
    en: 'Step 3, carry out: now do the arithmetic.',
  },
  conferir: {
    pt: 'Passo 4, conferir: qual destas checagens é honesta?',
    fr: 'Étape 4, vérifier : laquelle de ces vérifications est honnête ?',
    en: 'Step 4, look back: which of these checks is an honest one?',
  },
};

const FORMATO: Readonly<Record<PassoDePolya, Trilingue>> = {
  entender: {
    pt: 'toque no que se pede',
    fr: 'touchez ce qui est demandé',
    en: 'tap what is asked for',
  },
  planejar: {
    pt: 'toque na relação certa',
    fr: 'touchez la bonne relation',
    en: 'tap the right relation',
  },
  executar: { pt: 'um número, ex.: 12', fr: 'un nombre, ex. : 12', en: 'a number, e.g.: 12' },
  conferir: { pt: 'toque na checagem', fr: 'touchez la vérification', en: 'tap the check' },
};

function opcoesDe(alternativas: readonly Alternativa[], rng: Rng): readonly OpcaoDeProblema[] {
  return rng.embaralhar([...alternativas]).map((alternativa) => ({
    id: `opcao:${alternativa.id}`,
    rotulo: alternativa.texto?.pt ?? '',
    rotuloTraducoes:
      alternativa.texto === undefined
        ? undefined
        : { fr: alternativa.texto.fr, en: alternativa.texto.en },
    tex: alternativa.tex,
  }));
}

function armadilhasDe(alternativas: readonly Alternativa[]): readonly Armadilha<string>[] {
  return alternativas
    .filter((alternativa) => alternativa.certa !== true && alternativa.porque !== undefined)
    .map((alternativa) => ({
      resposta: `opcao:${alternativa.id}`,
      diagnostico: alternativa.porque!.pt,
      diagnosticoTraducoes: { fr: alternativa.porque!.fr, en: alternativa.porque!.en },
      passo: 0,
      conceito: 'laboratorio.polya',
    }));
}

/**
 * Um gerador por passo, todos sobre o MESMO problema quando a semente é a
 * mesma.
 *
 * É o que faz a sequência ser uma sequência: a tela troca de gerador ao
 * avançar, sem trocar de problema, porque o sorteio depende só da semente.
 */
export function criarPassoDePolya(passo: PassoDePolya): GeradorExercicio<string> {
  let rotulos: Readonly<Record<string, string>> = {};

  return {
    topicoId: `laboratorio-polya-${passo}`,
    formatoResposta: FORMATO[passo].pt,
    formatoRespostaTraducoes: { fr: FORMATO[passo].fr, en: FORMATO[passo].en },

    gerar(nivel: Nivel, rng: Rng): Exercicio<string> {
      const problema = rng.escolher(MOLDES)(rng);

      const base = {
        nivel,
        conceitos: ['laboratorio.polya'],
        enunciadoTex: '',
      };

      if (passo === 'executar') {
        const resolucao = {
          resultado: `${problema.resposta}`,
          passos: [
            { descricao: problema.execucao.pt, tex: `${formatar(problema.resposta)}\\ \\text{${problema.unidade}}` },
          ],
        };

        return {
          ...base,
          id: `polya-executar-${problema.id}-${problema.resposta}-${rng.inteiro(0, 9999)}`,
          enunciado: `${COMANDO.executar.pt} «${problema.enunciado.pt}»`,
          traducoes: {
            fr: { enunciado: `${COMANDO.executar.fr} « ${problema.enunciado.fr} »` },
            en: { enunciado: `${COMANDO.executar.en} «${problema.enunciado.en}»` },
          },
          gabarito: `${problema.resposta}`,
          resolucao,
          armadilhas: [],
        };
      }

      const alternativas =
        passo === 'entender'
          ? problema.entender
          : passo === 'planejar'
            ? problema.planejar
            : problema.conferir;

      const certa = alternativas.find((alternativa) => alternativa.certa === true)!;
      const opcoes = opcoesDe(alternativas, rng);
      rotulos = Object.fromEntries(opcoes.map((o) => [o.id, o.rotulo || o.tex || o.id]));

      return {
        ...base,
        id: `polya-${passo}-${problema.id}-${rng.inteiro(0, 9999)}`,
        enunciado: `${COMANDO[passo].pt} «${problema.enunciado.pt}»`,
        traducoes: {
          fr: { enunciado: `${COMANDO[passo].fr} « ${problema.enunciado.fr} »` },
          en: { enunciado: `${COMANDO[passo].en} «${problema.enunciado.en}»` },
        },
        gabarito: `opcao:${certa.id}`,
        resolucao: {
          resultado: `opcao:${certa.id}`,
          passos: [
            {
              descricao:
                passo === 'entender'
                  ? 'Antes de qualquer conta: o que se pede, e em que unidade.'
                  : passo === 'planejar'
                    ? 'A relação que liga o dado ao pedido, montada antes de calcular.'
                    : 'A checagem que pega erro de montagem depois de a conta sair limpa.',
              tex: certa.tex ?? '',
              nota:
                passo === 'conferir'
                  ? 'Conferir não é refazer a conta: é perguntar se a resposta PODE estar certa.'
                  : undefined,
            },
          ],
        },
        armadilhas: semColisoes(armadilhasDe(alternativas), `opcao:${certa.id}`, (a, b) => a === b),
        problema: { formato: 'complete-o-passo', passos: [], opcoes },
      };
    },

    analisar(entrada: string): string | null {
      const texto = entrada.trim().toLowerCase();
      if (texto === '') {
        return null;
      }
      if (passo === 'executar') {
        const numero = analisarNumero(texto);
        return numero === null ? null : `${numero}`;
      }
      return texto.startsWith('opcao:') ? texto : null;
    },

    saoEquivalentes(a: string, b: string): boolean {
      if (passo !== 'executar') {
        return a === b;
      }
      const esquerda = Number(a);
      const direita = Number(b);
      return Number.isFinite(esquerda) && Number.isFinite(direita)
        ? proximos(esquerda, direita)
        : a === b;
    },

    formatar: (valor) => rotulos[valor] ?? valor,
  };
}
