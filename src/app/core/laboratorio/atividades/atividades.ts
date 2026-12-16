import { folgaDoPalco, type PalcoGrafico } from '@core/laboratorio/palco/palco';
import {
  analisarRespostaGrafica,
  mesmaFigura,
  serializarResposta,
  type RespostaGrafica,
} from '@core/laboratorio/resposta-grafica/resposta-grafica';
import { Exercicio, GeradorExercicio, Nivel, semColisoes } from '@core/treino/models/treino.model';
import { Rng } from '@core/treino/rng/rng';

/**
 * As atividades do Laboratório: exercícios que se respondem DESENHANDO.
 *
 * ## Por que não são `*.gerador.ts`
 *
 * Todo arquivo com esse nome em `features` entra no registro de geradores, e
 * com ele na fila de revisão, no domínio e nas duas provas. O Laboratório, na
 * primeira versão, é treino livre: não mexe na trilha nem no domínio enquanto
 * as atividades não se provarem — correção sem falso negativo, boa no celular.
 * Quando se provarem, o tipo gráfico entra no gerador do tópico correspondente,
 * e aí sim conta.
 *
 * Elas implementam `GeradorExercicio` mesmo assim, porque é o que faz o
 * `corrigir` de sempre funcionar: armadilhas, diagnóstico e resolução em passos
 * saem de graça.
 *
 * ## O gabarito é texto
 *
 * O domínio destas atividades é a própria resposta canônica — `reta(0,-1)(2,3)`.
 * Comparar é comparar FIGURAS, não textos: `mesmaFigura` reduz cada desenho ao
 * que ele significa, e é por isso que duas alças diferentes na mesma reta
 * contam como certas.
 */

/** O que uma atividade precisa devolver além do exercício. */
type Atividade = GeradorExercicio<string>;

const comparar =
  (palco: () => PalcoGrafico | undefined) =>
  (a: string, b: string): boolean => {
    const esperada = analisarRespostaGrafica(a);
    const dada = analisarRespostaGrafica(b);
    const atual = palco();

    return (
      esperada !== null &&
      dada !== null &&
      mesmaFigura(esperada, dada, atual === undefined ? 0.25 : folgaDoPalco(atual))
    );
  };

/** Um valor da grade dentro de um intervalo fechado. */
function naGrade(rng: Rng, minimo: number, maximo: number, passo: number): number {
  const quantos = Math.round((maximo - minimo) / passo);
  return Number((minimo + rng.inteiro(0, quantos) * passo).toFixed(4));
}

/* ─────────────────────────── marcar pontos ─────────────────────────── */

/**
 * «Marque o ponto (2, −3)».
 *
 * A base de tudo, e o erro que ela caça é o mais teimoso do plano cartesiano:
 * trocar x por y. A armadilha existe sempre que os dois números são
 * diferentes — quando são iguais, trocar não muda nada, e oferecer a armadilha
 * seria oferecer o próprio gabarito.
 */
export function criarAtividadePontos(): Atividade {
  let ultimoPalco: PalcoGrafico | undefined;

  return {
    topicoId: 'laboratorio-pontos',
    formatoResposta: 'arraste o ponto até o lugar',
    formatoRespostaTraducoes: {
      fr: 'faites glisser le point jusqu’à sa place',
      en: 'drag the point to its place',
    },

    gerar(nivel: Nivel, rng: Rng): Exercicio<string> {
      const alcance = nivel === 'facil' ? 4 : 6;
      const passo = nivel === 'extremo' ? 0.5 : 1;

      const x = naGrade(rng, -alcance, alcance, passo);
      const y = naGrade(rng, -alcance, alcance, passo);

      const alvo: RespostaGrafica = { tipo: 'ponto', ponto: { x, y } };
      const trocado: RespostaGrafica = { tipo: 'ponto', ponto: { x: y, y: x } };

      const palco: PalcoGrafico = {
        dominio: { xMin: -alcance - 1, xMax: alcance + 1, yMin: -alcance - 1, yMax: alcance + 1 },
        passoGrade: passo,
        // A alça começa na origem: o aluno a leva, e não a encontra pronta.
        alcas: [{ id: 'p', rotulo: 'P', x: 0, y: 0 }],
        leitura: 'ponto',
      };
      ultimoPalco = palco;

      const escrito = `(${formatarNumero(x)}, ${formatarNumero(y)})`;

      return {
        id: `laboratorio-ponto-${x}-${y}-${rng.inteiro(0, 9999)}`,
        nivel,
        enunciado: `Arraste o ponto P até ${escrito}.`,
        traducoes: {
          fr: {
            enunciado: `Faites glisser le point P jusqu’à ${escrito}.`,
            dica: 'Le premier nombre est l’horizontale, le second la verticale.',
          },
          en: {
            enunciado: `Drag point P to ${escrito}.`,
            dica: 'The first number is the horizontal one, the second the vertical one.',
          },
        },
        enunciadoTex: `P = ${escrito}`,
        gabarito: serializarResposta(alvo),
        resolucao: {
          resultado: serializarResposta(alvo),
          passos: [
            {
              descricao: 'O primeiro número é o horizontal; o segundo, o vertical.',
              tex: `x = ${formatarNumero(x)} \\qquad y = ${formatarNumero(y)}`,
            },
            {
              descricao: 'Ande no eixo x e depois no eixo y, nessa ordem.',
              tex: `P = ${escrito}`,
              nota: 'A ordem do par é sempre x antes de y — é o que «par ordenado» quer dizer.',
            },
          ],
        },
        conceitos: ['laboratorio.plano'],
        armadilhas: semColisoes(
          x === y
            ? []
            : [
                {
                  resposta: serializarResposta(trocado),
                  diagnostico:
                    'Os dois números foram trocados de lugar. No par ordenado, o primeiro é o ' +
                    'horizontal e o segundo é o vertical — por isso ele é «ordenado».',
                  diagnosticoTraducoes: {
                    fr:
                      'Les deux nombres ont été intervertis. Dans le couple, le premier est ' +
                      'l’horizontale et le second la verticale — c’est pour cela qu’il est ordonné.',
                    en:
                      'The two numbers were swapped. In the ordered pair the first is the ' +
                      'horizontal one and the second the vertical one — that is what «ordered» means.',
                  },
                  passo: 0,
                  conceito: 'laboratorio.plano',
                },
              ],
          serializarResposta(alvo),
          comparar(() => ultimoPalco),
        ),
        dica: 'O primeiro número é o horizontal; o segundo, o vertical.',
        palco,
      };
    },

    analisar: (entrada) => (analisarRespostaGrafica(entrada) === null ? null : entrada),
    saoEquivalentes: comparar(() => ultimoPalco),
    formatar: (valor) => valor,
  };
}

/* ───────────────────────────── a reta ───────────────────────────── */

/**
 * «Desenhe a reta y = 2x − 1».
 *
 * Duas alças, e a correção compara a RETA — não o par de pontos. É o que
 * permite ao aluno escolher quaisquer dois pontos dela, que é o que se faz no
 * papel.
 *
 * As duas armadilhas são as do teste de qualificação: inclinação com o sinal
 * trocado, e inclinação invertida por calcular Δx/Δy.
 */
export function criarAtividadeReta(): Atividade {
  let ultimoPalco: PalcoGrafico | undefined;

  return {
    topicoId: 'laboratorio-reta',
    formatoResposta: 'arraste os dois pontos da reta',
    formatoRespostaTraducoes: {
      fr: 'faites glisser les deux points de la droite',
      en: 'drag the two points of the line',
    },

    gerar(nivel: Nivel, rng: Rng): Exercicio<string> {
      // Inclinação inteira pequena: a reta tem de passar por pontos da grade.
      const m = rng.escolher(nivel === 'facil' ? [1, 2, -1, -2] : [1, 2, 3, -1, -2, -3]);
      const b = naGrade(rng, -3, 3, 1);

      const noPonto = (x: number): { x: number; y: number } => ({ x, y: m * x + b });
      const alvo: RespostaGrafica = { tipo: 'reta', de: noPonto(0), ate: noPonto(2) };

      const palco: PalcoGrafico = {
        dominio: { xMin: -6, xMax: 6, yMin: -8, yMax: 8 },
        passoGrade: 1,
        alcas: [
          { id: 'a', rotulo: 'A', x: -4, y: 0 },
          { id: 'b', rotulo: 'B', x: 4, y: 0 },
        ],
        leitura: 'reta',
      };
      ultimoPalco = palco;

      const escrita = `y = ${m === 1 ? '' : m === -1 ? '-' : m}x ${b >= 0 ? '+' : '-'} ${Math.abs(b)}`;

      return {
        id: `laboratorio-reta-${m}-${b}-${rng.inteiro(0, 9999)}`,
        nivel,
        enunciado: `Arraste A e B até que a reta por eles seja ${escrita}.`,
        traducoes: {
          fr: {
            enunciado: `Faites glisser A et B pour que la droite qui les joint soit ${escrita}.`,
            dica: 'Le b est la hauteur où la droite coupe l’axe vertical ; le m dit combien elle monte quand x avance de 1.',
          },
          en: {
            enunciado: `Drag A and B so that the line through them is ${escrita}.`,
            dica: 'The b is where the line crosses the vertical axis; the m says how much it rises when x moves by 1.',
          },
        },
        enunciadoTex: escrita,
        gabarito: serializarResposta(alvo),
        resolucao: {
          resultado: serializarResposta(alvo),
          passos: [
            {
              descricao: 'O b é a altura em que a reta corta o eixo vertical.',
              tex: `x = 0 \\;\\Rightarrow\\; y = ${formatarNumero(b)}`,
            },
            {
              descricao: 'O m diz quanto a reta sobe quando x avança 1.',
              tex: `x = 1 \\;\\Rightarrow\\; y = ${formatarNumero(m + b)}`,
              nota: 'Dois pontos quaisquer da reta servem: o que se compara é a reta, não os pontos.',
            },
          ],
        },
        conceitos: ['laboratorio.reta'],
        armadilhas: semColisoes(
          [
            {
              resposta: serializarResposta({
                tipo: 'reta',
                de: { x: 0, y: b },
                ate: { x: 2, y: -m * 2 + b },
              }),
              diagnostico:
                'A reta ficou espelhada: a inclinação está com o sinal trocado. Inclinação ' +
                'positiva SOBE da esquerda para a direita; negativa, desce.',
              diagnosticoTraducoes: {
                fr:
                  'La droite est inversée : la pente a le signe contraire. Une pente positive ' +
                  'MONTE de gauche à droite ; une pente négative descend.',
                en:
                  'The line came out mirrored: the slope has the wrong sign. A positive slope ' +
                  'RISES from left to right; a negative one falls.',
              },
              passo: 1,
              conceito: 'laboratorio.reta',
            },
            ...(Math.abs(m) === 1
              ? []
              : [
                  {
                    resposta: serializarResposta({
                      tipo: 'reta',
                      de: { x: 0, y: b },
                      ate: { x: 2, y: 2 / m + b },
                    }),
                    diagnostico:
                      'A inclinação saiu invertida: é Δy sobre Δx, o quanto SOBE dividido pelo ' +
                      'quanto anda. Trocar a ordem dá o inverso dela.',
                    diagnosticoTraducoes: {
                      fr:
                        'La pente est inversée : c’est Δy sur Δx, ce qu’on MONTE divisé par ce ' +
                        'qu’on avance. Inverser l’ordre donne son inverse.',
                      en:
                        'The slope came out upside down: it is Δy over Δx, the RISE divided by ' +
                        'the run. Swapping the order gives its reciprocal.',
                    },
                    passo: 1,
                    conceito: 'laboratorio.reta',
                  },
                ]),
          ],
          serializarResposta(alvo),
          comparar(() => ultimoPalco),
        ),
        dica: 'O b é onde a reta corta o eixo vertical; o m, quanto ela sobe quando x anda 1.',
        palco,
      };
    },

    analisar: (entrada) => (analisarRespostaGrafica(entrada) === null ? null : entrada),
    saoEquivalentes: comparar(() => ultimoPalco),
    formatar: (valor) => valor,
  };
}

/** Número curto para o enunciado, com vírgula brasileira. */
function formatarNumero(valor: number): string {
  return Number(valor.toFixed(2)).toLocaleString('pt-BR', { maximumFractionDigits: 2 });
}
