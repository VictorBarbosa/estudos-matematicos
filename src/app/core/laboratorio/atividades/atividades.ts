import { folgaDoPalco, type PalcoGrafico } from '@core/laboratorio/palco/palco';
import {
  analisarRespostaGrafica,
  mesmaFigura,
  serializarResposta,
  type PontoDesenhado,
  type RespostaGrafica,
} from '@core/laboratorio/resposta-grafica/resposta-grafica';
import {
  Exercicio,
  GeradorExercicio,
  Nivel,
  SEM_FORMULA,
  semColisoes,
} from '@core/treino/models/treino.model';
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

/**
 * O ponto cabe dentro do palco?
 *
 * Armadilha que o aluno não consegue desenhar é armadilha morta: ela nunca
 * casa com resposta nenhuma e só engorda a lista. Fora do palco, ela sai.
 */
function cabeNoPalco(palco: PalcoGrafico, ponto: PontoDesenhado): boolean {
  return (
    ponto.x >= palco.dominio.xMin &&
    ponto.x <= palco.dominio.xMax &&
    ponto.y >= (palco.dominio.yMin ?? -Infinity) &&
    ponto.y <= (palco.dominio.yMax ?? Infinity)
  );
}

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

/* ──────────────────── distância e ponto médio ──────────────────── */

/**
 * «Arraste M até o meio de AB».
 *
 * A e B são do enunciado e não se movem; o aluno leva M. O erro caçado é o
 * clássico das duas fórmulas parecidas: a do ponto médio SOMA e divide, a da
 * distância SUBTRAI. Quem troca uma pela outra chega à diferença B − A, que é
 * um vetor, não um lugar.
 *
 * As coordenadas de A e B nascem com a mesma paridade de propósito: o meio
 * precisa cair na grade, senão a alça nunca chega lá e o exercício é
 * impossível sem que nada acuse.
 */
export function criarAtividadePontoMedio(): Atividade {
  let ultimoPalco: PalcoGrafico | undefined;

  return {
    topicoId: 'laboratorio-ponto-medio',
    formatoResposta: 'arraste M até o meio',
    formatoRespostaTraducoes: {
      fr: 'faites glisser M jusqu’au milieu',
      en: 'drag M to the midpoint',
    },

    gerar(nivel: Nivel, rng: Rng): Exercicio<string> {
      const alcance = nivel === 'facil' ? 4 : 6;
      // Mesma paridade nas duas pontas: o meio cai em número inteiro.
      const par = (): number => rng.inteiro(-alcance / 2, alcance / 2) * 2;

      const a = { x: par(), y: par() };
      let b = { x: par(), y: par() };
      while (b.x === a.x && b.y === a.y) {
        b = { x: par(), y: par() };
      }

      const meio = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
      const diferenca = { x: b.x - a.x, y: b.y - a.y };

      const alvo: RespostaGrafica = { tipo: 'ponto', ponto: meio };

      const palco: PalcoGrafico = {
        dominio: {
          xMin: -alcance - 2,
          xMax: alcance + 2,
          yMin: -alcance - 2,
          yMax: alcance + 2,
        },
        passoGrade: 1,
        fixos: {
          pontos: [
            { x: a.x, y: a.y, rotulo: 'A' },
            { x: b.x, y: b.y, rotulo: 'B' },
          ],
          segmentos: [{ x1: a.x, y1: a.y, x2: b.x, y2: b.y, tracejado: true }],
        },
        alcas: [{ id: 'm', rotulo: 'M', x: 0, y: 0 }],
        leitura: 'ponto',
      };
      ultimoPalco = palco;

      const escritoA = `(${formatarNumero(a.x)}, ${formatarNumero(a.y)})`;
      const escritoB = `(${formatarNumero(b.x)}, ${formatarNumero(b.y)})`;

      return {
        id: `laboratorio-meio-${a.x}-${a.y}-${b.x}-${b.y}-${rng.inteiro(0, 9999)}`,
        nivel,
        enunciado: `A é ${escritoA} e B é ${escritoB}. Arraste M até o ponto médio de AB.`,
        traducoes: {
          fr: {
            enunciado: `A vaut ${escritoA} et B vaut ${escritoB}. Faites glisser M jusqu’au milieu de AB.`,
            dica: 'Le milieu est la MOYENNE des deux coordonnées, une à une.',
          },
          en: {
            enunciado: `A is ${escritoA} and B is ${escritoB}. Drag M to the midpoint of AB.`,
            dica: 'The midpoint is the AVERAGE of the two coordinates, one at a time.',
          },
        },
        enunciadoTex: `M = \\left(\\frac{x_A + x_B}{2},\; \\frac{y_A + y_B}{2}\\right)`,
        gabarito: serializarResposta(alvo),
        resolucao: {
          resultado: serializarResposta(alvo),
          passos: [
            {
              descricao: 'O meio de um segmento é a média das pontas, coordenada a coordenada.',
              tex: `x_M = \\frac{${formatarNumero(a.x)} + ${formatarNumero(b.x)}}{2} = ${formatarNumero(meio.x)}`,
            },
            {
              descricao: 'A mesma conta no outro eixo.',
              tex: `y_M = \\frac{${formatarNumero(a.y)} + ${formatarNumero(b.y)}}{2} = ${formatarNumero(meio.y)}`,
              nota: 'Média SOMA e divide. Quem subtrai está calculando a distância, que é outra pergunta.',
            },
          ],
        },
        conceitos: ['laboratorio.plano'],
        armadilhas: semColisoes(
          // A diferença pode cair fora do palco; quando cai, não há o que caçar.
          !cabeNoPalco(palco, diferenca)
            ? []
            : [
                {
                  resposta: serializarResposta({ tipo: 'ponto', ponto: diferenca }),
                  diagnostico:
                    'Isso é B − A, a DIFERENÇA entre os pontos — a conta da distância, não a do ' +
                    'meio. O ponto médio soma as coordenadas e divide por dois.',
                  diagnosticoTraducoes: {
                    fr:
                      'Ceci est B − A, la DIFFÉRENCE entre les points — le calcul de la distance, ' +
                      'pas celui du milieu. Le milieu additionne les coordonnées et divise par deux.',
                    en:
                      'That is B − A, the DIFFERENCE between the points — the distance computation, ' +
                      'not the midpoint one. The midpoint adds the coordinates and halves them.',
                  },
                  passo: 0,
                  conceito: 'laboratorio.plano',
                },
              ],
          serializarResposta(alvo),
          comparar(() => ultimoPalco),
        ),
        dica: 'O meio é a MÉDIA das duas coordenadas, uma de cada vez.',
        palco,
      };
    },

    analisar: (entrada) => (analisarRespostaGrafica(entrada) === null ? null : entrada),
    saoEquivalentes: comparar(() => ultimoPalco),
    formatar: (valor) => valor,
  };
}

/* ─────────────────── paralela e perpendicular ─────────────────── */

/**
 * «Desenhe a reta por P paralela (ou perpendicular) a esta».
 *
 * A reta dada aparece tracejada e P é fixo; o aluno move as duas alças. A
 * perpendicular é o caso que separa quem decorou de quem entendeu: a
 * inclinação não é −m, é −1/m — o inverso COM o sinal trocado. As duas
 * armadilhas são exatamente as duas metades que se esquecem.
 *
 * A segunda alça nasce em P + (m, −1) ou P + (1, m): as duas caem na grade, e
 * é isso que torna a perpendicular desenhável com passo 1.
 */
export function criarAtividadeParalelaPerpendicular(): Atividade {
  let ultimoPalco: PalcoGrafico | undefined;

  return {
    topicoId: 'laboratorio-paralela-perpendicular',
    formatoResposta: 'arraste os dois pontos da reta',
    formatoRespostaTraducoes: {
      fr: 'faites glisser les deux points de la droite',
      en: 'drag the two points of the line',
    },

    gerar(nivel: Nivel, rng: Rng): Exercicio<string> {
      const m = rng.escolher(nivel === 'facil' ? [1, 2, -1, -2] : [1, 2, 3, -1, -2, -3]);
      const b = naGrade(rng, -3, 3, 1);
      const perpendicular = nivel === 'facil' ? false : rng.booleano();

      const p = { x: naGrade(rng, -3, 3, 1), y: naGrade(rng, -3, 3, 1) };

      // Direção que cai na grade nos dois casos.
      const direcao = perpendicular ? { x: m, y: -1 } : { x: 1, y: m };
      const segundo = { x: p.x + direcao.x, y: p.y + direcao.y };

      const alvo: RespostaGrafica = { tipo: 'reta', de: p, ate: segundo };

      const palco: PalcoGrafico = {
        dominio: { xMin: -8, xMax: 8, yMin: -8, yMax: 8 },
        passoGrade: 1,
        fixos: {
          curvas: [{ fn: (x) => m * x + b, tracejada: true, rotulo: 'r' }],
          pontos: [{ x: p.x, y: p.y, rotulo: 'P' }],
        },
        alcas: [
          { id: 'a', rotulo: 'A', x: -5, y: 0 },
          { id: 'b', rotulo: 'B', x: 5, y: 0 },
        ],
        leitura: 'reta',
      };
      ultimoPalco = palco;

      const reta = `y = ${m === 1 ? '' : m === -1 ? '-' : m}x ${b >= 0 ? '+' : '-'} ${Math.abs(b)}`;
      const escritoP = `(${formatarNumero(p.x)}, ${formatarNumero(p.y)})`;

      const comando = perpendicular
        ? `Desenhe a reta que passa por P = ${escritoP} e é PERPENDICULAR a ${reta}.`
        : `Desenhe a reta que passa por P = ${escritoP} e é PARALELA a ${reta}.`;

      return {
        id: `laboratorio-pp-${perpendicular ? 'perp' : 'par'}-${m}-${p.x}-${p.y}-${rng.inteiro(0, 9999)}`,
        nivel,
        enunciado: comando,
        traducoes: {
          fr: {
            enunciado: perpendicular
              ? `Tracez la droite qui passe par P = ${escritoP} et est PERPENDICULAIRE à ${reta}.`
              : `Tracez la droite qui passe par P = ${escritoP} et est PARALLÈLE à ${reta}.`,
            dica: perpendicular
              ? 'La pente perpendiculaire est l’inverse AVEC le signe changé : −1/m.'
              : 'Parallèle veut dire même pente ; seul le point de passage change.',
          },
          en: {
            enunciado: perpendicular
              ? `Draw the line through P = ${escritoP} PERPENDICULAR to ${reta}.`
              : `Draw the line through P = ${escritoP} PARALLEL to ${reta}.`,
            dica: perpendicular
              ? 'The perpendicular slope is the reciprocal WITH the sign flipped: −1/m.'
              : 'Parallel means the same slope; only the point it goes through changes.',
          },
        },
        enunciadoTex: perpendicular ? `m_\\perp = -\\frac{1}{m}` : `m_\\parallel = m`,
        gabarito: serializarResposta(alvo),
        resolucao: {
          resultado: serializarResposta(alvo),
          passos: [
            {
              descricao: 'A inclinação da reta dada se lê no coeficiente de x.',
              tex: `m = ${formatarNumero(m)}`,
            },
            {
              descricao: perpendicular
                ? 'A perpendicular tem inclinação −1/m: o inverso, com o sinal trocado.'
                : 'A paralela tem a MESMA inclinação; o que muda é por onde ela passa.',
              tex: perpendicular
                ? `m_\\perp = -\\frac{1}{${formatarNumero(m)}}`
                : `m_\\parallel = ${formatarNumero(m)}`,
              nota: perpendicular
                ? 'O produto das duas inclinações é −1. É assim que se confere sem desenhar.'
                : 'Duas paralelas distintas nunca se cruzam, e é a inclinação igual que garante isso.',
            },
            {
              descricao: 'Pela inclinação e pelo ponto dado, a reta está determinada.',
              tex: `y - ${formatarNumero(p.y)} = m\\,(x - ${formatarNumero(p.x)})`,
            },
          ],
        },
        conceitos: ['laboratorio.reta'],
        armadilhas: semColisoes(
          [
            {
              resposta: serializarResposta({
                tipo: 'reta',
                de: p,
                ate: perpendicular ? { x: p.x + 1, y: p.y + m } : { x: p.x + m, y: p.y - 1 },
              }),
              diagnostico: perpendicular
                ? 'Essa reta é PARALELA à dada, não perpendicular: você repetiu a inclinação em ' +
                  'vez de tomar −1/m.'
                : 'Essa reta é PERPENDICULAR à dada, não paralela: paralela mantém a inclinação ' +
                  'como ela é.',
              diagnosticoTraducoes: {
                fr: perpendicular
                  ? 'Cette droite est PARALLÈLE à celle donnée, pas perpendiculaire : vous avez ' +
                    'repris la pente au lieu de prendre −1/m.'
                  : 'Cette droite est PERPENDICULAIRE à celle donnée, pas parallèle : une ' +
                    'parallèle garde la pente telle quelle.',
                en: perpendicular
                  ? 'That line is PARALLEL to the given one, not perpendicular: you repeated the ' +
                    'slope instead of taking −1/m.'
                  : 'That line is PERPENDICULAR to the given one, not parallel: a parallel keeps ' +
                    'the slope as it is.',
              },
              passo: 1,
              conceito: 'laboratorio.reta',
            },
            {
              resposta: serializarResposta({
                tipo: 'reta',
                de: p,
                ate: { x: p.x + 1, y: p.y - m },
              }),
              diagnostico:
                'Trocar o sinal da inclinação é metade do caminho. A perpendicular pede o ' +
                'INVERSO com o sinal trocado — −1/m, e não −m.',
              diagnosticoTraducoes: {
                fr:
                  'Changer le signe de la pente n’est que la moitié du chemin. La perpendiculaire ' +
                  'demande l’INVERSE avec le signe changé — −1/m, et non −m.',
                en:
                  'Flipping the sign of the slope is only half the way. The perpendicular asks ' +
                  'for the RECIPROCAL with the sign flipped — −1/m, not −m.',
              },
              passo: 1,
              conceito: 'laboratorio.reta',
            },
          ],
          serializarResposta(alvo),
          comparar(() => ultimoPalco),
        ),
        dica: perpendicular
          ? 'Perpendicular não é −m: é −1/m, o inverso COM o sinal trocado.'
          : 'Paralela é a mesma inclinação; só o ponto por onde passa muda.',
        palco,
      };
    },

    analisar: (entrada) => (analisarRespostaGrafica(entrada) === null ? null : entrada),
    saoEquivalentes: comparar(() => ultimoPalco),
    formatar: (valor) => valor,
  };
}

/* ───────────────────────── a parábola ───────────────────────── */

/**
 * «Arraste o vértice e um ponto até ter y = a(x − h)² + k».
 *
 * O erro de sinal do vértice é o mais caro do segundo grau: em y = (x − 3)², o
 * vértice está em x = +3, e o 3 que se lê na fórmula vem com menos. Quem lê o
 * sinal escrito desenha a parábola espelhada em relação ao eixo y.
 *
 * O segundo ponto nasce a um passo do vértice, em (h + 1, k + a), que está na
 * grade sempre que a é inteiro.
 */
export function criarAtividadeParabola(): Atividade {
  let ultimoPalco: PalcoGrafico | undefined;

  return {
    topicoId: 'laboratorio-parabola',
    formatoResposta: 'arraste o vértice e um ponto',
    formatoRespostaTraducoes: {
      fr: 'faites glisser le sommet et un point',
      en: 'drag the vertex and one point',
    },

    gerar(nivel: Nivel, rng: Rng): Exercicio<string> {
      const h = naGrade(rng, -4, 4, 1);
      const k = naGrade(rng, -4, 4, 1);
      const a = rng.escolher(nivel === 'facil' ? [1, -1] : [1, -1, 2, -2]);

      const vertice = { x: h, y: k };
      const por = { x: h + 1, y: k + a };
      const alvo: RespostaGrafica = { tipo: 'parabola', vertice, por };

      const palco: PalcoGrafico = {
        dominio: { xMin: -8, xMax: 8, yMin: -8, yMax: 8 },
        passoGrade: 1,
        alcas: [
          { id: 'v', rotulo: 'vértice', x: 0, y: 0 },
          { id: 'p', rotulo: 'ponto', x: 1, y: 1 },
        ],
        leitura: 'parabola',
      };
      ultimoPalco = palco;

      const sinalH = h >= 0 ? '-' : '+';
      const escrita =
        `y = ${a === 1 ? '' : a === -1 ? '-' : a}(x ${sinalH} ${Math.abs(h)})^2 ` +
        `${k >= 0 ? '+' : '-'} ${Math.abs(k)}`;

      return {
        id: `laboratorio-parabola-${a}-${h}-${k}-${rng.inteiro(0, 9999)}`,
        nivel,
        enunciado: `Desenhe a parábola ${escrita}: arraste o vértice e um ponto dela.`,
        traducoes: {
          fr: {
            enunciado: `Tracez la parabole ${escrita} : faites glisser le sommet et un de ses points.`,
            dica: 'Le sommet est en (h, k), et le h apparaît dans la formule AVEC le signe contraire.',
          },
          en: {
            enunciado: `Draw the parabola ${escrita}: drag the vertex and one point of it.`,
            dica: 'The vertex is at (h, k), and the h shows up in the formula WITH the opposite sign.',
          },
        },
        enunciadoTex: escrita,
        gabarito: serializarResposta(alvo),
        resolucao: {
          resultado: serializarResposta(alvo),
          passos: [
            {
              descricao:
                'Na forma do vértice, o h aparece com o sinal trocado dentro do parêntese.',
              tex: `(x ${sinalH} ${Math.abs(h)})^2 \;\\Rightarrow\; h = ${formatarNumero(h)}`,
            },
            {
              descricao: 'O k é a altura do vértice, e vai somado por fora.',
              tex: `V = (${formatarNumero(h)},\; ${formatarNumero(k)})`,
            },
            {
              descricao: 'O a diz a abertura: ande 1 para o lado e suba a.',
              tex: `(${formatarNumero(por.x)},\; ${formatarNumero(por.y)})`,
              nota: 'a negativo abre para baixo; |a| maior que 1 fecha a boca da parábola.',
            },
          ],
        },
        conceitos: ['laboratorio.parabola'],
        armadilhas: semColisoes(
          [
            {
              resposta: serializarResposta({
                tipo: 'parabola',
                vertice: { x: -h, y: k },
                por: { x: -h + 1, y: k + a },
              }),
              diagnostico:
                'O vértice saiu no x oposto. Em (x − 3)² o vértice está em +3: o sinal que se lê ' +
                'na fórmula é o CONTRÁRIO do lugar onde a parábola fica.',
              diagnosticoTraducoes: {
                fr:
                  'Le sommet est sorti au x opposé. Dans (x − 3)² le sommet est en +3 : le signe ' +
                  'qu’on lit dans la formule est le CONTRAIRE de l’endroit où la parabole se place.',
                en:
                  'The vertex came out at the opposite x. In (x − 3)² the vertex sits at +3: the ' +
                  'sign you read in the formula is the OPPOSITE of where the parabola lives.',
              },
              passo: 0,
              conceito: 'laboratorio.parabola',
            },
            {
              resposta: serializarResposta({
                tipo: 'parabola',
                vertice,
                por: { x: h + 1, y: k - a },
              }),
              diagnostico:
                'A boca está virada para o lado errado: é o sinal de a que decide se a parábola ' +
                'abre para cima ou para baixo.',
              diagnosticoTraducoes: {
                fr:
                  'L’ouverture est du mauvais côté : c’est le signe de a qui décide si la ' +
                  'parabole s’ouvre vers le haut ou vers le bas.',
                en:
                  'The opening faces the wrong way: it is the sign of a that decides whether the ' +
                  'parabola opens upwards or downwards.',
              },
              passo: 2,
              conceito: 'laboratorio.parabola',
            },
          ],
          serializarResposta(alvo),
          comparar(() => ultimoPalco),
        ),
        dica: 'O vértice é (h, k) — e o h aparece na fórmula com o sinal trocado.',
        palco,
      };
    },

    analisar: (entrada) => (analisarRespostaGrafica(entrada) === null ? null : entrada),
    saoEquivalentes: comparar(() => ultimoPalco),
    formatar: (valor) => valor,
  };
}

/* ──────────────────────── a circunferência ──────────────────────── */

/**
 * «Arraste o centro e um ponto da borda».
 *
 * Duas confusões, e as duas aparecem no teste de qualificação: o centro com o
 * sinal lido da fórmula, e o raio confundido com o número do lado direito —
 * que é r², não r. Quem desenha raio 25 onde cabia 5 não errou de conta:
 * esqueceu de tirar a raiz.
 */
export function criarAtividadeCircunferencia(): Atividade {
  let ultimoPalco: PalcoGrafico | undefined;

  return {
    topicoId: 'laboratorio-circunferencia',
    formatoResposta: 'arraste o centro e um ponto da borda',
    formatoRespostaTraducoes: {
      fr: 'faites glisser le centre et un point du bord',
      en: 'drag the centre and a point on the rim',
    },

    gerar(nivel: Nivel, rng: Rng): Exercicio<string> {
      const h = naGrade(rng, -3, 3, 1);
      const k = naGrade(rng, -3, 3, 1);
      const raio = rng.inteiro(nivel === 'facil' ? 2 : 1, 4);

      const centro = { x: h, y: k };
      const alvo: RespostaGrafica = { tipo: 'circunferencia', centro, raio };

      const palco: PalcoGrafico = {
        dominio: { xMin: -9, xMax: 9, yMin: -9, yMax: 9 },
        passoGrade: 1,
        alcas: [
          { id: 'c', rotulo: 'centro', x: 0, y: 0 },
          { id: 'b', rotulo: 'borda', x: 1, y: 0 },
        ],
        leitura: 'circunferencia',
      };
      ultimoPalco = palco;

      const sinalH = h >= 0 ? '-' : '+';
      const sinalK = k >= 0 ? '-' : '+';
      const escrita = `(x ${sinalH} ${Math.abs(h)})^2 + (y ${sinalK} ${Math.abs(k)})^2 = ${raio * raio}`;

      return {
        id: `laboratorio-circ-${h}-${k}-${raio}-${rng.inteiro(0, 9999)}`,
        nivel,
        enunciado: `Desenhe a circunferência ${escrita}.`,
        traducoes: {
          fr: {
            enunciado: `Tracez le cercle ${escrita}.`,
            dica: 'Le nombre de droite est r², pas r : prenez la racine avant de poser le bord.',
          },
          en: {
            enunciado: `Draw the circle ${escrita}.`,
            dica: 'The number on the right is r², not r: take the square root before placing the rim.',
          },
        },
        enunciadoTex: escrita,
        gabarito: serializarResposta(alvo),
        resolucao: {
          resultado: serializarResposta(alvo),
          passos: [
            {
              descricao: 'O centro sai dos parênteses com o sinal trocado.',
              tex: `C = (${formatarNumero(h)},\; ${formatarNumero(k)})`,
            },
            {
              descricao: 'O número do lado direito é o raio ao quadrado.',
              tex: `r = \\sqrt{${raio * raio}} = ${raio}`,
              nota: 'Esquecer a raiz é o erro mais comum aqui, e ele multiplica o desenho por r.',
            },
          ],
        },
        conceitos: ['laboratorio.circunferencia'],
        armadilhas: semColisoes(
          [
            // Raio r² só é desenhável quando a borda ainda cabe no palco.
            ...(cabeNoPalco(palco, { x: h + raio * raio, y: k })
              ? [
                  {
                    resposta: serializarResposta({
                      tipo: 'circunferencia',
                      centro,
                      raio: raio * raio,
                    }),
                    diagnostico:
                      'O raio ficou valendo r². O número à direita do igual é o QUADRADO do raio: ' +
                      'antes de marcar a borda, tire a raiz.',
                    diagnosticoTraducoes: {
                      fr:
                        'Le rayon vaut r². Le nombre à droite du signe égal est le CARRÉ du rayon : ' +
                        'avant de poser le bord, prenez la racine.',
                      en:
                        'The radius came out as r². The number on the right of the equals sign is the ' +
                        'SQUARE of the radius: take the root before placing the rim.',
                    },
                    passo: 1,
                    conceito: 'laboratorio.circunferencia',
                  },
                ]
              : []),
            {
              resposta: serializarResposta({
                tipo: 'circunferencia',
                centro: { x: -h, y: -k },
                raio,
              }),
              diagnostico:
                'O centro saiu espelhado: o que está escrito dentro do parêntese vem com o sinal ' +
                'trocado em relação ao lugar do centro.',
              diagnosticoTraducoes: {
                fr:
                  'Le centre est sorti en miroir : ce qui est écrit dans la parenthèse a le signe ' +
                  'contraire de la position du centre.',
                en:
                  'The centre came out mirrored: what is written inside the parenthesis carries ' +
                  'the opposite sign of where the centre sits.',
              },
              passo: 0,
              conceito: 'laboratorio.circunferencia',
            },
          ],
          serializarResposta(alvo),
          comparar(() => ultimoPalco),
        ),
        dica: 'O número da direita é r², não r — e o centro vem com o sinal trocado.',
        palco,
      };
    },

    analisar: (entrada) => (analisarRespostaGrafica(entrada) === null ? null : entrada),
    saoEquivalentes: comparar(() => ultimoPalco),
    formatar: (valor) => valor,
  };
}

/* ─────────────────────── transformações ─────────────────────── */

/** As funções-base das transformações: todas com f(0) = 0 e f(1) = 1. */
const BASES_DA_TRANSFORMACAO = [
  { nome: 'x^2', fn: (x: number) => x * x },
  { nome: '|x|', fn: (x: number) => Math.abs(x) },
  { nome: 'x^3', fn: (x: number) => x ** 3 },
] as const;

/**
 * «Arraste P e Q até onde eles vão parar depois da transformação».
 *
 * A curva tracejada é f. O aluno não desenha a curva inteira — desenha para
 * onde vão DOIS pontos dela: a origem, que carrega h e k, e o ponto (1, 1),
 * que carrega também o a. Três números conferidos com duas alças.
 *
 * As três bases têm f(0) = 0 e f(1) = 1 de propósito: com isso as imagens são
 * (h, k) e (h + 1, a + k), que caem na grade sempre que a, h e k são inteiros.
 * Sem essa escolha, a alça nunca alcançaria o alvo.
 */
export function criarAtividadeTransformacoes(): Atividade {
  let ultimoPalco: PalcoGrafico | undefined;

  return {
    topicoId: 'laboratorio-transformacoes',
    formatoResposta: 'arraste os dois pontos marcados',
    formatoRespostaTraducoes: {
      fr: 'faites glisser les deux points marqués',
      en: 'drag the two marked points',
    },

    gerar(nivel: Nivel, rng: Rng): Exercicio<string> {
      const base = rng.escolher(BASES_DA_TRANSFORMACAO);
      const h = naGrade(rng, -3, 3, 1);
      const k = naGrade(rng, -3, 3, 1);
      const a = nivel === 'facil' ? 1 : rng.escolher([1, -1, 2, -2]);

      const imagemDaOrigem = { x: h, y: k };
      const imagemDoUm = { x: h + 1, y: a + k };
      const alvo: RespostaGrafica = { tipo: 'pontos', pontos: [imagemDaOrigem, imagemDoUm] };

      const palco: PalcoGrafico = {
        dominio: { xMin: -8, xMax: 8, yMin: -8, yMax: 8 },
        passoGrade: 1,
        fixos: {
          curvas: [{ fn: base.fn, tracejada: true, rotulo: 'f' }],
          pontos: [
            { x: 0, y: 0, rotulo: 'O' },
            { x: 1, y: 1, rotulo: 'U' },
          ],
        },
        alcas: [
          { id: 'p', rotulo: 'imagem de O', x: -6, y: -6 },
          { id: 'q', rotulo: 'imagem de U', x: -5, y: -6 },
        ],
        leitura: 'pontos',
      };
      ultimoPalco = palco;

      const sinalH = h >= 0 ? '-' : '+';
      const escrita =
        `g(x) = ${a === 1 ? '' : a === -1 ? '-' : a}f(x ${sinalH} ${Math.abs(h)}) ` +
        `${k >= 0 ? '+' : '-'} ${Math.abs(k)}`;

      return {
        id: `laboratorio-transf-${base.nome}-${a}-${h}-${k}-${rng.inteiro(0, 9999)}`,
        nivel,
        enunciado:
          `A tracejada é f(x) = ${base.nome}, com O = (0, 0) e U = (1, 1) marcados. ` +
          `Arraste as duas alças até onde O e U vão parar no gráfico de ${escrita}.`,
        traducoes: {
          fr: {
            enunciado:
              `La courbe en pointillés est f(x) = ${base.nome}, avec O = (0, 0) et U = (1, 1) ` +
              `marqués. Faites glisser les deux poignées là où O et U arrivent sur ${escrita}.`,
            dica: 'Le h déplace à l’horizontale AVEC le signe contraire ; le k monte ; le a étire.',
          },
          en: {
            enunciado:
              `The dashed curve is f(x) = ${base.nome}, with O = (0, 0) and U = (1, 1) marked. ` +
              `Drag the two handles to where O and U land on ${escrita}.`,
            dica: 'The h shifts sideways WITH the opposite sign; the k lifts; the a stretches.',
          },
        },
        enunciadoTex: escrita,
        gabarito: serializarResposta(alvo),
        resolucao: {
          resultado: serializarResposta(alvo),
          passos: [
            {
              descricao: 'O h desloca na horizontal, e com o sinal contrário ao que está escrito.',
              tex: `x \\mapsto x + ${formatarNumero(h)}`,
            },
            {
              descricao: 'O a estica na vertical, e o k levanta tudo no fim.',
              tex: `y \\mapsto ${formatarNumero(a)}\\,y + ${formatarNumero(k)}`,
              nota: 'A ordem importa: estica primeiro, levanta depois. Trocar as duas muda o resultado.',
            },
            {
              descricao: 'As duas imagens, então.',
              tex:
                `O \\mapsto (${formatarNumero(h)},\; ${formatarNumero(k)}) \\qquad ` +
                `U \\mapsto (${formatarNumero(h + 1)},\; ${formatarNumero(a + k)})`,
            },
          ],
        },
        conceitos: ['laboratorio.transformacoes'],
        armadilhas: semColisoes(
          [
            {
              resposta: serializarResposta({
                tipo: 'pontos',
                pontos: [
                  { x: -h, y: k },
                  { x: -h + 1, y: a + k },
                ],
              }),
              diagnostico:
                'O deslocamento horizontal saiu para o lado errado. Em f(x − 3) o gráfico anda ' +
                'para a DIREITA: o sinal que se lê dentro do parêntese é o contrário do movimento.',
              diagnosticoTraducoes: {
                fr:
                  'Le décalage horizontal est parti du mauvais côté. Dans f(x − 3) le graphe va ' +
                  'vers la DROITE : le signe lu dans la parenthèse est l’inverse du mouvement.',
                en:
                  'The horizontal shift went the wrong way. In f(x − 3) the graph moves RIGHT: ' +
                  'the sign you read inside the parenthesis is the opposite of the motion.',
              },
              passo: 0,
              conceito: 'laboratorio.transformacoes',
            },
            {
              resposta: serializarResposta({
                tipo: 'pontos',
                pontos: [
                  { x: h, y: k },
                  { x: h + 1, y: 1 + k },
                ],
              }),
              diagnostico:
                'O a ficou de fora: ele multiplica a ALTURA, então o ponto (1, 1) sobe para a, e ' +
                'só depois o k entra.',
              diagnosticoTraducoes: {
                fr:
                  'Le a est resté dehors : il multiplie la HAUTEUR, donc le point (1, 1) monte ' +
                  'à a, et seulement ensuite le k s’ajoute.',
                en:
                  'The a was left out: it multiplies the HEIGHT, so the point (1, 1) rises to a, ' +
                  'and only then does k come in.',
              },
              passo: 1,
              conceito: 'laboratorio.transformacoes',
            },
          ],
          serializarResposta(alvo),
          comparar(() => ultimoPalco),
        ),
        dica: 'O h anda na horizontal com o sinal trocado; o a estica; o k levanta.',
        palco,
      };
    },

    analisar: (entrada) => (analisarRespostaGrafica(entrada) === null ? null : entrada),
    saoEquivalentes: comparar(() => ultimoPalco),
    formatar: (valor) => valor,
  };
}

/* ───────────────────────── função racional ───────────────────────── */

/**
 * «Marque a assíntota vertical e o buraco».
 *
 * O fator que cancela e o que não cancela parecem iguais na folha e fazem
 * coisas opostas no gráfico: um abre um buraco — um único ponto que falta —, o
 * outro levanta uma parede. Trocar os dois é o erro, e é a primeira armadilha.
 *
 * A alça da assíntota anda só em x, presa a y = 0: deixá-la subir ofereceria
 * um grau de liberdade que a matemática não tem.
 */
export function criarAtividadeFuncaoRacional(): Atividade {
  let ultimoPalco: PalcoGrafico | undefined;

  return {
    topicoId: 'laboratorio-funcao-racional',
    formatoResposta: 'arraste a assíntota e o buraco',
    formatoRespostaTraducoes: {
      fr: 'faites glisser l’asymptote et le trou',
      en: 'drag the asymptote and the hole',
    },

    gerar(nivel: Nivel, rng: Rng): Exercicio<string> {
      const polo = naGrade(rng, -4, 4, 1);
      let buraco = naGrade(rng, -4, 4, 1);
      while (buraco === polo) {
        buraco = naGrade(rng, -4, 4, 1);
      }

      // O zero nasce de um múltiplo da distância: assim o valor do buraco é
      // inteiro, e a alça consegue pousar nele.
      const salto = rng.escolher(nivel === 'facil' ? [1, -1] : [1, -1, 2, -2]);
      const zero = buraco - salto * (buraco - polo);
      const alturaDoBuraco = salto;

      const alvo: RespostaGrafica = {
        tipo: 'pontos',
        pontos: [
          { x: polo, y: 0 },
          { x: buraco, y: alturaDoBuraco },
        ],
      };

      const palco: PalcoGrafico = {
        dominio: { xMin: -8, xMax: 8, yMin: -8, yMax: 8 },
        passoGrade: 1,
        alcas: [
          { id: 'a', rotulo: 'assíntota vertical', x: 0, y: 0, trilho: 'x' },
          { id: 'b', rotulo: 'buraco', x: 6, y: 6 },
        ],
        leitura: 'pontos',
      };
      ultimoPalco = palco;

      const fator = (raiz: number): string => `(x ${raiz >= 0 ? '-' : '+'} ${Math.abs(raiz)})`;
      const escrita = `f(x) = \\frac{${fator(buraco)}${fator(zero)}}{${fator(buraco)}${fator(polo)}}`;

      return {
        id: `laboratorio-racional-${polo}-${buraco}-${zero}-${rng.inteiro(0, 9999)}`,
        nivel,
        enunciado:
          'Na função ao lado, marque a assíntota vertical no eixo x e, com a outra alça, ' +
          'o buraco do gráfico.',
        traducoes: {
          fr: {
            enunciado:
              'Dans la fonction ci-contre, marquez l’asymptote verticale sur l’axe x et, avec ' +
              'l’autre poignée, le trou du graphe.',
            dica: 'Le facteur qui se simplifie fait un trou ; celui qui reste en bas fait un mur.',
          },
          en: {
            enunciado:
              'In the function shown, mark the vertical asymptote on the x axis and, with the ' +
              'other handle, the hole in the graph.',
            dica: 'The factor that cancels makes a hole; the one left downstairs makes a wall.',
          },
        },
        enunciadoTex: escrita,
        gabarito: serializarResposta(alvo),
        resolucao: {
          resultado: serializarResposta(alvo),
          passos: [
            {
              descricao: 'O fator que aparece em cima e embaixo cancela: ali falta um ponto só.',
              tex: `x = ${formatarNumero(buraco)}`,
            },
            {
              descricao: 'O fator que sobra no denominador zera sozinho: ali está a parede.',
              tex: `x = ${formatarNumero(polo)}`,
              nota: 'Buraco e assíntota saem do mesmo lugar da folha e fazem coisas opostas no gráfico.',
            },
            {
              descricao: 'A altura do buraco é o valor da expressão já simplificada.',
              tex:
                `\\lim_{x \\to ${formatarNumero(buraco)}} f(x) = ` +
                `${formatarNumero(alturaDoBuraco)}`,
            },
          ],
        },
        conceitos: ['laboratorio.racional'],
        armadilhas: semColisoes(
          [
            {
              resposta: serializarResposta({
                tipo: 'pontos',
                pontos: [
                  { x: buraco, y: 0 },
                  { x: polo, y: alturaDoBuraco },
                ],
              }),
              diagnostico:
                'Os dois trocaram de papel. O fator que CANCELA abre o buraco; o que fica ' +
                'sozinho no denominador levanta a assíntota.',
              diagnosticoTraducoes: {
                fr:
                  'Les deux ont échangé leurs rôles. Le facteur qui SE SIMPLIFIE ouvre le trou ; ' +
                  'celui qui reste seul au dénominateur dresse l’asymptote.',
                en:
                  'The two swapped roles. The factor that CANCELS opens the hole; the one left ' +
                  'alone in the denominator raises the asymptote.',
              },
              passo: 1,
              conceito: 'laboratorio.racional',
            },
            {
              resposta: serializarResposta({
                tipo: 'pontos',
                pontos: [
                  { x: -polo, y: 0 },
                  { x: buraco, y: alturaDoBuraco },
                ],
              }),
              diagnostico:
                'A assíntota saiu no x oposto: (x − 2) zera em +2, não em −2. O sinal escrito é ' +
                'o contrário da raiz.',
              diagnosticoTraducoes: {
                fr:
                  'L’asymptote est sortie au x opposé : (x − 2) s’annule en +2, pas en −2. Le ' +
                  'signe écrit est l’inverse de la racine.',
                en:
                  'The asymptote came out at the opposite x: (x − 2) vanishes at +2, not at −2. ' +
                  'The written sign is the opposite of the root.',
              },
              passo: 1,
              conceito: 'laboratorio.racional',
            },
          ],
          serializarResposta(alvo),
          comparar(() => ultimoPalco),
        ),
        dica: 'O fator que cancela faz buraco; o que sobra embaixo faz parede.',
        palco,
      };
    },

    analisar: (entrada) => (analisarRespostaGrafica(entrada) === null ? null : entrada),
    saoEquivalentes: comparar(() => ultimoPalco),
    formatar: (valor) => valor,
  };
}

/* ───────────────────────── ler o gráfico ───────────────────────── */

/**
 * «Marque os zeros de f».
 *
 * O gráfico está desenhado e a pergunta é de leitura — a leitura que o MATH
 * 203 supõe e que nenhum exercício do site pedia, porque todos davam a função
 * escrita. Aqui a função não aparece escrita em lugar nenhum: só a curva.
 *
 * As alças andam presas a y = 0, porque zero de função é ponto do eixo x, e
 * deixá-las subir deixaria passar «quase no eixo» como resposta.
 */
export function criarAtividadeLerOGrafico(): Atividade {
  let ultimoPalco: PalcoGrafico | undefined;

  return {
    topicoId: 'laboratorio-ler-o-grafico',
    formatoResposta: 'arraste as alças até os zeros',
    formatoRespostaTraducoes: {
      fr: 'faites glisser les poignées jusqu’aux zéros',
      en: 'drag the handles onto the zeros',
    },

    gerar(nivel: Nivel, rng: Rng): Exercicio<string> {
      const quantos = nivel === 'facil' || nivel === 'medio' ? 2 : 3;

      const raizes: number[] = [];
      while (raizes.length < quantos) {
        const candidata = naGrade(rng, -4, 4, 1);
        if (!raizes.includes(candidata)) {
          raizes.push(candidata);
        }
      }
      raizes.sort((a, b) => a - b);

      // Escala pequena: com três raízes o cúbico sobe depressa demais.
      const escala = quantos === 3 ? 0.25 : 0.5;
      const fn = (x: number): number =>
        escala * raizes.reduce((produto, raiz) => produto * (x - raiz), 1);

      const alvo: RespostaGrafica = {
        tipo: 'pontos',
        pontos: raizes.map((raiz) => ({ x: raiz, y: 0 })),
      };

      const palco: PalcoGrafico = {
        dominio: { xMin: -7, xMax: 7, yMin: -8, yMax: 8 },
        passoGrade: 1,
        fixos: { curvas: [{ fn, rotulo: 'f' }] },
        alcas: raizes.map((_, i) => ({
          id: `z${i}`,
          rotulo: `zero ${i + 1}`,
          x: -6 + i,
          y: 0,
          trilho: 'x' as const,
        })),
        leitura: 'pontos',
      };
      ultimoPalco = palco;

      return {
        id: `laboratorio-zeros-${raizes.join('-')}-${rng.inteiro(0, 9999)}`,
        nivel,
        enunciado: `O gráfico de f está desenhado. Arraste as ${quantos} alças até os zeros de f.`,
        traducoes: {
          fr: {
            enunciado: `Le graphe de f est tracé. Faites glisser les ${quantos} poignées jusqu’aux zéros de f.`,
            dica: 'Un zéro est un endroit où la courbe TOUCHE l’axe horizontal.',
          },
          en: {
            enunciado: `The graph of f is drawn. Drag the ${quantos} handles onto the zeros of f.`,
            dica: 'A zero is a place where the curve MEETS the horizontal axis.',
          },
        },
        enunciadoTex: SEM_FORMULA,
        gabarito: serializarResposta(alvo),
        resolucao: {
          resultado: serializarResposta(alvo),
          passos: [
            {
              descricao: 'Zero de função é onde o gráfico cruza o eixo horizontal.',
              tex: `f(x) = 0`,
            },
            {
              descricao: 'Lendo os cruzamentos no desenho.',
              tex: raizes.map((raiz) => `x = ${formatarNumero(raiz)}`).join(' \\qquad '),
              nota: 'Onde a curva corta o eixo VERTICAL é f(0), que é outra pergunta.',
            },
          ],
        },
        conceitos: ['laboratorio.leitura'],
        armadilhas: semColisoes(
          [
            {
              resposta: serializarResposta({
                tipo: 'pontos',
                pontos: raizes.map((raiz) => ({ x: -raiz, y: 0 })),
              }),
              diagnostico:
                'Os zeros saíram espelhados. Leia o lugar em que a curva encosta no eixo, e não ' +
                'o sinal que apareceria numa fatoração.',
              diagnosticoTraducoes: {
                fr:
                  'Les zéros sont sortis en miroir. Lisez l’endroit où la courbe touche l’axe, ' +
                  'et non le signe qui apparaîtrait dans une factorisation.',
                en:
                  'The zeros came out mirrored. Read where the curve meets the axis, not the ' +
                  'sign that a factorisation would show.',
              },
              passo: 1,
              conceito: 'laboratorio.leitura',
            },
          ],
          serializarResposta(alvo),
          comparar(() => ultimoPalco),
        ),
        dica: 'Zero é onde a curva ENCOSTA no eixo horizontal.',
        palco,
      };
    },

    analisar: (entrada) => (analisarRespostaGrafica(entrada) === null ? null : entrada),
    saoEquivalentes: comparar(() => ultimoPalco),
    formatar: (valor) => valor,
  };
}

/* ──────────────────── o círculo trigonométrico ──────────────────── */

/** Os ângulos notáveis, com o nome em radianos como o cálculo os escreve. */
const ANGULOS_NOTAVEIS: readonly { readonly graus: number; readonly tex: string }[] = [
  { graus: 30, tex: '\\frac{\\pi}{6}' },
  { graus: 45, tex: '\\frac{\\pi}{4}' },
  { graus: 60, tex: '\\frac{\\pi}{3}' },
  { graus: 90, tex: '\\frac{\\pi}{2}' },
  { graus: 120, tex: '\\frac{2\\pi}{3}' },
  { graus: 135, tex: '\\frac{3\\pi}{4}' },
  { graus: 150, tex: '\\frac{5\\pi}{6}' },
  { graus: 180, tex: '\\pi' },
  { graus: 210, tex: '\\frac{7\\pi}{6}' },
  { graus: 225, tex: '\\frac{5\\pi}{4}' },
  { graus: 240, tex: '\\frac{4\\pi}{3}' },
  { graus: 270, tex: '\\frac{3\\pi}{2}' },
  { graus: 300, tex: '\\frac{5\\pi}{3}' },
  { graus: 315, tex: '\\frac{7\\pi}{4}' },
  { graus: 330, tex: '\\frac{11\\pi}{6}' },
];

/**
 * «Gire o raio até 2π/3».
 *
 * A alça não anda na grade cartesiana: anda na BORDA do círculo, de 15 em 15
 * graus. É o único jeito honesto — cos 120° = −1/2 cai na grade, mas
 * sen 120° = √3/2 não cai em grade nenhuma que se possa desenhar, e pedir ao
 * aluno que acerte 0,866 no arrasto seria pedir o impossível.
 *
 * As duas armadilhas são as duas confusões de quadrante: girar para o lado
 * errado, e refletir no eixo y em vez de no x.
 */
export function criarAtividadeCirculoTrigonometrico(): Atividade {
  let ultimoPalco: PalcoGrafico | undefined;

  return {
    topicoId: 'laboratorio-circulo-trigonometrico',
    formatoResposta: 'gire o raio até o ângulo',
    formatoRespostaTraducoes: {
      fr: 'faites tourner le rayon jusqu’à l’angle',
      en: 'turn the radius to the angle',
    },

    gerar(nivel: Nivel, rng: Rng): Exercicio<string> {
      const candidatos =
        nivel === 'facil'
          ? ANGULOS_NOTAVEIS.filter((a) => a.graus <= 90)
          : nivel === 'medio'
            ? ANGULOS_NOTAVEIS.filter((a) => a.graus <= 180)
            : ANGULOS_NOTAVEIS;

      const escolhido = rng.escolher(candidatos);
      const alvo: RespostaGrafica = { tipo: 'angulo', graus: escolhido.graus };

      const palco: PalcoGrafico = {
        dominio: { xMin: -1.4, xMax: 1.4, yMin: -1.4, yMax: 1.4 },
        // A grade não governa esta alça, mas governa a leitura dos eixos.
        passoGrade: 0.5,
        fixos: {
          curvas: [
            { fn: (x) => Math.sqrt(Math.max(0, 1 - x * x)), tracejada: true },
            { fn: (x) => -Math.sqrt(Math.max(0, 1 - x * x)), tracejada: true },
          ],
        },
        alcas: [{ id: 'r', rotulo: 'ponta do raio', x: 1, y: 0, trilho: 'circulo' }],
        leitura: 'angulo',
      };
      ultimoPalco = palco;

      const radianos = (escolhido.graus * Math.PI) / 180;
      const cosseno = Math.cos(radianos);
      const seno = Math.sin(radianos);
      const quadrante = Math.floor((((escolhido.graus % 360) + 360) % 360) / 90) + 1;

      return {
        id: `laboratorio-circulo-${escolhido.graus}-${rng.inteiro(0, 9999)}`,
        nivel,
        enunciado: `Gire a ponta do raio até o ângulo ao lado.`,
        traducoes: {
          fr: {
            enunciado: 'Faites tourner le bout du rayon jusqu’à l’angle ci-contre.',
            dica: 'On compte depuis l’axe x positif, dans le sens inverse des aiguilles.',
          },
          en: {
            enunciado: 'Turn the tip of the radius to the angle shown.',
            dica: 'You count from the positive x axis, counter-clockwise.',
          },
        },
        enunciadoTex: `\\theta = ${escolhido.tex}`,
        gabarito: serializarResposta(alvo),
        resolucao: {
          resultado: serializarResposta(alvo),
          passos: [
            {
              descricao: 'Em graus, o ângulo pedido é este.',
              tex: `${escolhido.tex} = ${escolhido.graus}^\\circ`,
            },
            {
              descricao: 'Conta-se do eixo x positivo, girando no sentido anti-horário.',
              tex: `\\text{quadrante } ${quadrante}`,
              nota: 'O quadrante é o que decide os sinais do cosseno e do seno, antes de qualquer conta.',
            },
            {
              descricao: 'E a ponta do raio pousa com estas coordenadas.',
              tex:
                `(\\cos\\theta,\; \\operatorname{sen}\\theta) = ` +
                `(${formatarNumero(cosseno)},\; ${formatarNumero(seno)})`,
            },
          ],
        },
        conceitos: ['laboratorio.circulo-trigonometrico'],
        armadilhas: semColisoes(
          [
            {
              resposta: serializarResposta({ tipo: 'angulo', graus: 360 - escolhido.graus }),
              diagnostico:
                'O giro foi para o lado errado. O ângulo positivo anda no sentido ANTI-HORÁRIO; ' +
                'no horário ele seria negativo.',
              diagnosticoTraducoes: {
                fr:
                  'La rotation est partie du mauvais côté. L’angle positif tourne dans le sens ' +
                  'INVERSE des aiguilles ; dans l’autre sens il serait négatif.',
                en:
                  'The turn went the wrong way. A positive angle goes COUNTER-CLOCKWISE; the ' +
                  'other way round it would be negative.',
              },
              passo: 1,
              conceito: 'laboratorio.circulo-trigonometrico',
            },
            {
              resposta: serializarResposta({ tipo: 'angulo', graus: 180 - escolhido.graus }),
              diagnostico:
                'Esse é o reflexo no eixo vertical: ele tem o mesmo seno, e por isso parece ' +
                'certo até você olhar o cosseno, que trocou de sinal.',
              diagnosticoTraducoes: {
                fr:
                  'C’est le reflet par l’axe vertical : il a le même sinus, et il paraît donc ' +
                  'juste jusqu’à ce qu’on regarde le cosinus, qui a changé de signe.',
                en:
                  'That is the reflection across the vertical axis: it has the same sine, so it ' +
                  'looks right until you check the cosine, which changed sign.',
              },
              passo: 1,
              conceito: 'laboratorio.circulo-trigonometrico',
            },
          ],
          serializarResposta(alvo),
          comparar(() => ultimoPalco),
        ),
        dica: 'Conta-se do eixo x positivo, no sentido anti-horário.',
        palco,
      };
    },

    analisar: (entrada) => (analisarRespostaGrafica(entrada) === null ? null : entrada),
    saoEquivalentes: comparar(() => ultimoPalco),
    formatar: (valor) => valor,
  };
}

/* ───────────────────────── a tangente ───────────────────────── */

/**
 * «Arraste a reta até ela tangenciar a curva em P».
 *
 * A inclinação da tangente é a derivada, e esta é a primeira vez em que o
 * aluno a produz em vez de calculá-la. A armadilha é a confusão que o conceito
 * `derivada.secante` existe para desfazer: a reta que PASSA por P e por outro
 * ponto da curva é a secante, não a tangente — ela corta onde a tangente
 * encosta.
 *
 * A base é x²/2 porque sua derivada é o próprio x: com P em x par, o ponto e a
 * inclinação caem ambos na grade, e a reta é desenhável.
 */
export function criarAtividadeTangente(): Atividade {
  let ultimoPalco: PalcoGrafico | undefined;

  return {
    topicoId: 'laboratorio-tangente',
    formatoResposta: 'arraste os dois pontos da reta',
    formatoRespostaTraducoes: {
      fr: 'faites glisser les deux points de la droite',
      en: 'drag the two points of the line',
    },

    gerar(nivel: Nivel, rng: Rng): Exercicio<string> {
      const concavidade = nivel === 'facil' ? 1 : rng.escolher([1, -1]);
      const fn = (x: number): number => (concavidade * x * x) / 2;
      const derivada = (x: number): number => concavidade * x;

      const a = rng.escolher(nivel === 'facil' ? [2, -2] : [2, -2, 4, -4]);
      const p = { x: a, y: fn(a) };
      const m = derivada(a);

      const alvo: RespostaGrafica = { tipo: 'reta', de: p, ate: { x: p.x + 1, y: p.y + m } };

      const palco: PalcoGrafico = {
        dominio: { xMin: -7, xMax: 7, yMin: -10, yMax: 10 },
        passoGrade: 1,
        fixos: {
          curvas: [{ fn, rotulo: 'f' }],
          pontos: [{ x: p.x, y: p.y, rotulo: 'P' }],
        },
        alcas: [
          { id: 'a', rotulo: 'A', x: -6, y: -8 },
          { id: 'b', rotulo: 'B', x: -4, y: -8 },
        ],
        leitura: 'reta',
      };
      ultimoPalco = palco;

      const escritaF = concavidade === 1 ? 'f(x) = x^2/2' : 'f(x) = -x^2/2';

      return {
        id: `laboratorio-tangente-${concavidade}-${a}-${rng.inteiro(0, 9999)}`,
        nivel,
        enunciado: `A curva é ${escritaF}. Arraste A e B até a reta TANGENTE a ela em P.`,
        traducoes: {
          fr: {
            enunciado: `La courbe est ${escritaF}. Faites glisser A et B jusqu’à la TANGENTE en P.`,
            dica: 'La tangente touche sans traverser : sa pente est la dérivée au point.',
          },
          en: {
            enunciado: `The curve is ${escritaF}. Drag A and B to the line TANGENT to it at P.`,
            dica: 'The tangent touches without crossing: its slope is the derivative at the point.',
          },
        },
        enunciadoTex: `${escritaF} \\qquad P = (${formatarNumero(p.x)},\; ${formatarNumero(p.y)})`,
        gabarito: serializarResposta(alvo),
        resolucao: {
          resultado: serializarResposta(alvo),
          passos: [
            {
              descricao: 'A inclinação da tangente é a derivada no ponto.',
              tex: `f'(x) = ${concavidade === 1 ? 'x' : '-x'} \;\\Rightarrow\; m = ${formatarNumero(m)}`,
            },
            {
              descricao: 'E ela passa justamente por P.',
              tex: `y - ${formatarNumero(p.y)} = ${formatarNumero(m)}\\,(x - ${formatarNumero(p.x)})`,
              nota: 'Tangente encosta; secante corta. A secante vira tangente quando os dois pontos se juntam.',
            },
          ],
        },
        conceitos: ['laboratorio.tangente'],
        armadilhas: semColisoes(
          [
            {
              // A secante por P e pelo ponto da curva uma unidade adiante.
              resposta: serializarResposta({
                tipo: 'reta',
                de: p,
                ate: { x: p.x + 2, y: fn(a + 2) },
              }),
              diagnostico:
                'Essa é a SECANTE: ela passa por P e por outro ponto da curva, e por isso corta. ' +
                'A tangente encosta — e a secante só vira tangente quando os dois pontos se juntam.',
              diagnosticoTraducoes: {
                fr:
                  'C’est la SÉCANTE : elle passe par P et par un autre point de la courbe, donc ' +
                  'elle coupe. La tangente effleure — la sécante ne devient tangente que lorsque ' +
                  'les deux points se rejoignent.',
                en:
                  'That is the SECANT: it goes through P and another point of the curve, so it ' +
                  'cuts across. The tangent touches — and the secant only becomes the tangent ' +
                  'when the two points merge.',
              },
              passo: 0,
              conceito: 'laboratorio.tangente',
            },
            {
              resposta: serializarResposta({
                tipo: 'reta',
                de: p,
                ate: { x: p.x + 1, y: p.y - m },
              }),
              diagnostico:
                'A inclinação saiu com o sinal trocado: a reta desce onde a curva sobe. Confira ' +
                'o sinal de f′ no lado do eixo em que P está.',
              diagnosticoTraducoes: {
                fr:
                  'La pente a le signe contraire : la droite descend là où la courbe monte. ' +
                  'Vérifiez le signe de f′ du côté de l’axe où se trouve P.',
                en:
                  'The slope came out with the wrong sign: the line falls where the curve rises. ' +
                  'Check the sign of f′ on the side of the axis where P sits.',
              },
              passo: 0,
              conceito: 'laboratorio.tangente',
            },
          ],
          serializarResposta(alvo),
          comparar(() => ultimoPalco),
        ),
        dica: 'Tangente encosta sem cortar, e sua inclinação é f′ no ponto.',
        palco,
      };
    },

    analisar: (entrada) => (analisarRespostaGrafica(entrada) === null ? null : entrada),
    saoEquivalentes: comparar(() => ultimoPalco),
    formatar: (valor) => valor,
  };
}

/* ─────────────────────── de f para f′ ─────────────────────── */

/**
 * «Marque onde f′ zera».
 *
 * É a travessia que separa quem deriva de quem entende o que a derivada diz:
 * f′ = 0 é onde a curva fica HORIZONTAL, e não onde ela cruza o eixo. As duas
 * coisas estão desenhadas na mesma figura, e a armadilha é marcar a segunda.
 *
 * A família é f(x) = x³/3 − (p+q)x²/2 + pq·x, cuja derivada é exatamente
 * (x − p)(x − q): os dois extremos caem em números inteiros, e x = 0 é zero de
 * f — o que torna a armadilha desenhável, e não hipotética.
 */
export function criarAtividadeDeFParaFLinha(): Atividade {
  let ultimoPalco: PalcoGrafico | undefined;

  return {
    topicoId: 'laboratorio-de-f-para-f-linha',
    formatoResposta: 'arraste as alças até os pontos horizontais',
    formatoRespostaTraducoes: {
      fr: 'faites glisser les poignées jusqu’aux points horizontaux',
      en: 'drag the handles to the horizontal points',
    },

    gerar(nivel: Nivel, rng: Rng): Exercicio<string> {
      const p = naGrade(rng, -4, 0, 1);
      let q = naGrade(rng, 1, 4, 1);
      while (q === p) {
        q = naGrade(rng, 1, 4, 1);
      }

      // Escala pequena: sem ela o cúbico sai do palco antes do segundo extremo.
      const escala = 0.4;
      const fn = (x: number): number => escala * (x ** 3 / 3 - ((p + q) * x * x) / 2 + p * q * x);

      const alvo: RespostaGrafica = {
        tipo: 'pontos',
        pontos: [
          { x: p, y: 0 },
          { x: q, y: 0 },
        ],
      };

      const palco: PalcoGrafico = {
        dominio: { xMin: -7, xMax: 7, yMin: -9, yMax: 9 },
        passoGrade: 1,
        fixos: { curvas: [{ fn, rotulo: 'f' }] },
        alcas: [
          { id: 'c1', rotulo: 'primeiro ponto', x: -6, y: 0, trilho: 'x' },
          { id: 'c2', rotulo: 'segundo ponto', x: 6, y: 0, trilho: 'x' },
        ],
        leitura: 'pontos',
      };
      ultimoPalco = palco;

      return {
        id: `laboratorio-flinha-${p}-${q}-${rng.inteiro(0, 9999)}`,
        nivel,
        enunciado:
          'O gráfico de f está desenhado. Arraste as duas alças, no eixo x, até os valores em ' +
          'que f′ se anula.',
        traducoes: {
          fr: {
            enunciado:
              'Le graphe de f est tracé. Faites glisser les deux poignées, sur l’axe x, jusqu’aux ' +
              'valeurs où f′ s’annule.',
            dica: 'f′ = 0 là où la courbe est HORIZONTALE, pas là où elle croise l’axe.',
          },
          en: {
            enunciado:
              'The graph of f is drawn. Drag the two handles, on the x axis, to the values where ' +
              'f′ vanishes.',
            dica: 'f′ = 0 where the curve is HORIZONTAL, not where it crosses the axis.',
          },
        },
        enunciadoTex: SEM_FORMULA,
        gabarito: serializarResposta(alvo),
        resolucao: {
          resultado: serializarResposta(alvo),
          passos: [
            {
              descricao: 'A derivada é a inclinação, e ela zera onde a curva fica horizontal.',
              tex: `f'(x) = 0`,
            },
            {
              descricao: 'No desenho, são os dois cumes — o alto e o baixo.',
              tex: `x = ${formatarNumero(p)} \\qquad x = ${formatarNumero(q)}`,
              nota: 'Onde a curva CRUZA o eixo, f vale zero. Onde ela se deita, f′ vale zero. São perguntas diferentes.',
            },
          ],
        },
        conceitos: ['laboratorio.derivada'],
        armadilhas: semColisoes(
          [
            {
              resposta: serializarResposta({
                tipo: 'pontos',
                pontos: [
                  { x: 0, y: 0 },
                  { x: p, y: 0 },
                ],
              }),
              diagnostico:
                'x = 0 é onde f VALE zero — a curva cruza o eixo ali. O pedido é onde f′ vale ' +
                'zero, que é onde ela fica horizontal.',
              diagnosticoTraducoes: {
                fr:
                  'x = 0 est l’endroit où f VAUT zéro — la courbe y croise l’axe. On demande où ' +
                  'f′ vaut zéro, c’est-à-dire où elle devient horizontale.',
                en:
                  'x = 0 is where f IS zero — the curve crosses the axis there. The question asks ' +
                  'where f′ is zero, which is where the curve goes flat.',
              },
              passo: 1,
              conceito: 'laboratorio.derivada',
            },
          ],
          serializarResposta(alvo),
          comparar(() => ultimoPalco),
        ),
        dica: 'f′ = 0 onde a curva fica HORIZONTAL, não onde ela cruza o eixo.',
        palco,
      };
    },

    analisar: (entrada) => (analisarRespostaGrafica(entrada) === null ? null : entrada),
    saoEquivalentes: comparar(() => ultimoPalco),
    formatar: (valor) => valor,
  };
}

/* ──────────────────── zoom até virar reta ──────────────────── */

/**
 * «Aproxime tanto que a curva pareça reta, e desenhe essa reta».
 *
 * É a mesma reta da atividade Tangente, e a diferença é a janela — que é
 * justamente o assunto. Aqui o palco tem duas unidades de largura e passo de
 * 0,25: nessa escala a parábola é visualmente indistinguível da tangente, e é
 * disso que a linearização vive. Quem fez a atividade Tangente vê a mesma
 * conta; quem faz esta vê POR QUE a conta serve para aproximar.
 */
export function criarAtividadeZoom(): Atividade {
  let ultimoPalco: PalcoGrafico | undefined;

  return {
    topicoId: 'laboratorio-zoom',
    formatoResposta: 'arraste os dois pontos da reta',
    formatoRespostaTraducoes: {
      fr: 'faites glisser les deux points de la droite',
      en: 'drag the two points of the line',
    },

    gerar(nivel: Nivel, rng: Rng): Exercicio<string> {
      const concavidade = nivel === 'facil' ? 1 : rng.escolher([1, -1]);
      const deslocamento = naGrade(rng, -1, 1, 0.5);
      const fn = (x: number): number => concavidade * x * x + deslocamento;

      // m = 2·concavidade·a é inteiro, e f(a) cai na grade de 0,25.
      const a = rng.escolher([0.5, -0.5, 1, -1]);
      const p = { x: a, y: fn(a) };
      const m = 2 * concavidade * a;

      const alvo: RespostaGrafica = {
        tipo: 'reta',
        de: p,
        ate: { x: p.x + 0.5, y: p.y + m * 0.5 },
      };

      const palco: PalcoGrafico = {
        dominio: { xMin: a - 1, xMax: a + 1, yMin: p.y - 1, yMax: p.y + 1 },
        passoGrade: 0.25,
        fixos: {
          curvas: [{ fn, rotulo: 'f' }],
          pontos: [{ x: p.x, y: p.y, rotulo: 'P' }],
        },
        alcas: [
          { id: 'a', rotulo: 'A', x: a - 0.75, y: p.y - 0.75 },
          { id: 'b', rotulo: 'B', x: a + 0.75, y: p.y - 0.75 },
        ],
        leitura: 'reta',
      };
      ultimoPalco = palco;

      const escritaF =
        `f(x) = ${concavidade === 1 ? '' : '-'}x^2 ` +
        `${deslocamento >= 0 ? '+' : '-'} ${Math.abs(deslocamento)}`;

      return {
        id: `laboratorio-zoom-${concavidade}-${a}-${deslocamento}-${rng.inteiro(0, 9999)}`,
        nivel,
        enunciado:
          `Esta é a vizinhança de P, bem de perto: nesta escala ${escritaF} já parece uma reta. ` +
          'Arraste A e B até essa reta.',
        traducoes: {
          fr: {
            enunciado:
              `Voici le voisinage de P, de tout près : à cette échelle ${escritaF} ressemble ` +
              'déjà à une droite. Faites glisser A et B jusqu’à cette droite.',
            dica: 'La droite qu’on voit de près est la tangente : c’est ça, la linéarisation.',
          },
          en: {
            enunciado:
              `This is the neighbourhood of P, up close: at this scale ${escritaF} already looks ` +
              'like a line. Drag A and B onto that line.',
            dica: 'The line you see up close is the tangent: that is what linearisation is.',
          },
        },
        enunciadoTex: `L(x) = f(${formatarNumero(a)}) + f'(${formatarNumero(a)})\\,(x - ${formatarNumero(a)})`,
        gabarito: serializarResposta(alvo),
        resolucao: {
          resultado: serializarResposta(alvo),
          passos: [
            {
              descricao: 'De perto, toda curva lisa parece a sua tangente.',
              tex: `f'(x) = ${2 * concavidade}x \;\\Rightarrow\; f'(${formatarNumero(a)}) = ${formatarNumero(m)}`,
            },
            {
              descricao: 'A reta que se vê é a linearização em torno do ponto.',
              tex: `L(x) = ${formatarNumero(p.y)} + ${formatarNumero(m)}\\,(x - ${formatarNumero(a)})`,
              nota: 'Longe de P a aproximação se desfaz — é por isso que ela se chama LOCAL.',
            },
          ],
        },
        conceitos: ['laboratorio.tangente'],
        armadilhas: semColisoes(
          [
            {
              resposta: serializarResposta({
                tipo: 'reta',
                de: p,
                ate: { x: p.x + 0.5, y: p.y },
              }),
              diagnostico:
                'A reta ficou horizontal. Ela só é horizontal onde f′ se anula, e aqui ' +
                `f'(${formatarNumero(a)}) = ${formatarNumero(m)}.`,
              diagnosticoTraducoes: {
                fr:
                  'La droite est restée horizontale. Elle ne l’est que là où f′ s’annule, et ici ' +
                  `f'(${formatarNumero(a)}) = ${formatarNumero(m)}.`,
                en:
                  'The line came out horizontal. It is only horizontal where f′ vanishes, and ' +
                  `here f'(${formatarNumero(a)}) = ${formatarNumero(m)}.`,
              },
              passo: 0,
              conceito: 'laboratorio.tangente',
            },
          ],
          serializarResposta(alvo),
          comparar(() => ultimoPalco),
        ),
        dica: 'De perto, a curva É a sua tangente — e a inclinação dela é f′(a).',
        palco,
      };
    },

    analisar: (entrada) => (analisarRespostaGrafica(entrada) === null ? null : entrada),
    saoEquivalentes: comparar(() => ultimoPalco),
    formatar: (valor) => valor,
  };
}

/* ─────────────────── esboço por traços ─────────────────── */

/**
 * «Esboce f marcando os zeros e o vértice».
 *
 * Nada está desenhado: a função vem escrita, e o esboço é a resposta. Confere-
 * se por TRAÇOS — os pontos que determinam a figura — e não por pixels, porque
 * desenho à mão livre não se corrige com segurança e porque os traços são
 * justamente o que a análise de uma função pede.
 *
 * As raízes nascem com a mesma paridade para que o vértice caia na grade.
 */
export function criarAtividadeEsbocoPorTracos(): Atividade {
  let ultimoPalco: PalcoGrafico | undefined;

  return {
    topicoId: 'laboratorio-esboco',
    formatoResposta: 'arraste os zeros e o vértice',
    formatoRespostaTraducoes: {
      fr: 'faites glisser les zéros et le sommet',
      en: 'drag the zeros and the vertex',
    },

    gerar(nivel: Nivel, rng: Rng): Exercicio<string> {
      const a = nivel === 'facil' ? 1 : rng.escolher([1, -1]);
      // Mesma paridade: o vértice cai em número inteiro.
      const r1 = rng.inteiro(-2, 0) * 2;
      const r2 = r1 + rng.escolher([2, 4]);

      const vertice = { x: (r1 + r2) / 2, y: -a * ((r2 - r1) / 2) ** 2 };

      const alvo: RespostaGrafica = {
        tipo: 'pontos',
        pontos: [{ x: r1, y: 0 }, { x: r2, y: 0 }, vertice],
      };

      const palco: PalcoGrafico = {
        dominio: { xMin: -8, xMax: 8, yMin: -8, yMax: 8 },
        passoGrade: 1,
        alcas: [
          { id: 'z1', rotulo: 'primeiro zero', x: -7, y: 0, trilho: 'x' },
          { id: 'z2', rotulo: 'segundo zero', x: 7, y: 0, trilho: 'x' },
          { id: 'v', rotulo: 'vértice', x: 0, y: 6 },
        ],
        leitura: 'pontos',
      };
      ultimoPalco = palco;

      const fator = (raiz: number): string => `(x ${raiz >= 0 ? '-' : '+'} ${Math.abs(raiz)})`;
      const escrita = `f(x) = ${a === 1 ? '' : '-'}${fator(r1)}${fator(r2)}`;

      return {
        id: `laboratorio-esboco-${a}-${r1}-${r2}-${rng.inteiro(0, 9999)}`,
        nivel,
        enunciado:
          'Esboce a função ao lado: arraste as duas alças do eixo x até os zeros, e a terceira ' +
          'até o vértice.',
        traducoes: {
          fr: {
            enunciado:
              'Esquissez la fonction ci-contre : amenez les deux poignées de l’axe x sur les ' +
              'zéros, et la troisième sur le sommet.',
            dica: 'Le sommet est à mi-chemin entre les zéros ; sa hauteur, on la calcule.',
          },
          en: {
            enunciado:
              'Sketch the function shown: drag the two handles on the x axis to the zeros, and ' +
              'the third to the vertex.',
            dica: 'The vertex sits halfway between the zeros; its height you work out.',
          },
        },
        enunciadoTex: escrita,
        gabarito: serializarResposta(alvo),
        resolucao: {
          resultado: serializarResposta(alvo),
          passos: [
            {
              descricao: 'Produto zero: cada fator dá um zero da função.',
              tex: `x = ${formatarNumero(r1)} \\qquad x = ${formatarNumero(r2)}`,
            },
            {
              descricao: 'O vértice fica na metade do caminho entre os zeros.',
              tex: `x_V = \\frac{${formatarNumero(r1)} + ${formatarNumero(r2)}}{2} = ${formatarNumero(vertice.x)}`,
            },
            {
              descricao: 'A altura sai de avaliar a função nesse ponto.',
              tex: `f(${formatarNumero(vertice.x)}) = ${formatarNumero(vertice.y)}`,
              nota: 'Com a boca para cima o vértice é o ponto mais BAIXO: a altura dele é negativa quando os zeros são distintos.',
            },
          ],
        },
        conceitos: ['laboratorio.esboco'],
        armadilhas: semColisoes(
          [
            {
              resposta: serializarResposta({
                tipo: 'pontos',
                pontos: [
                  { x: r1, y: 0 },
                  { x: r2, y: 0 },
                  { x: vertice.x, y: -vertice.y },
                ],
              }),
              diagnostico:
                'O vértice saiu do lado errado do eixo. Com a boca para cima ele é o ponto mais ' +
                'baixo; com a boca para baixo, o mais alto — é o sinal de a que decide.',
              diagnosticoTraducoes: {
                fr:
                  'Le sommet est sorti du mauvais côté de l’axe. Ouverte vers le haut, la ' +
                  'parabole a son point le plus BAS au sommet ; vers le bas, le plus haut — ' +
                  'c’est le signe de a qui décide.',
                en:
                  'The vertex came out on the wrong side of the axis. Opening upwards it is the ' +
                  'LOWEST point; opening downwards, the highest — the sign of a decides.',
              },
              passo: 2,
              conceito: 'laboratorio.esboco',
            },
            {
              resposta: serializarResposta({
                tipo: 'pontos',
                pontos: [
                  { x: -r1, y: 0 },
                  { x: -r2, y: 0 },
                  { x: -vertice.x, y: vertice.y },
                ],
              }),
              diagnostico:
                'Os zeros saíram espelhados: (x + 2) zera em −2, e (x − 2) zera em +2. O sinal ' +
                'escrito é o contrário da raiz.',
              diagnosticoTraducoes: {
                fr:
                  'Les zéros sont sortis en miroir : (x + 2) s’annule en −2, et (x − 2) en +2. ' +
                  'Le signe écrit est l’inverse de la racine.',
                en:
                  'The zeros came out mirrored: (x + 2) vanishes at −2, and (x − 2) at +2. The ' +
                  'written sign is the opposite of the root.',
              },
              passo: 0,
              conceito: 'laboratorio.esboco',
            },
          ],
          serializarResposta(alvo),
          comparar(() => ultimoPalco),
        ),
        dica: 'Cada fator dá um zero; o vértice fica na metade do caminho entre eles.',
        palco,
      };
    },

    analisar: (entrada) => (analisarRespostaGrafica(entrada) === null ? null : entrada),
    saoEquivalentes: comparar(() => ultimoPalco),
    formatar: (valor) => valor,
  };
}
