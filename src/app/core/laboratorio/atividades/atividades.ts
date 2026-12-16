import { folgaDoPalco, type PalcoGrafico } from '@core/laboratorio/palco/palco';
import {
  analisarRespostaGrafica,
  mesmaFigura,
  serializarResposta,
  type PontoDesenhado,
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
