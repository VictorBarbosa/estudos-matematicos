import {
  criarCenaDaMola,
  criarCenaDoCarrinho,
  criarCenaDoLancamento,
  type CenaDeMovimento,
} from '@core/laboratorio/cenas/cenas';
import { GRAVIDADE } from '@core/math/fisica/cinematica/cinematica';
import {
  analisarNumero,
  numeroComCasas,
} from '@core/treino/resposta-numerica/resposta-numerica';
import {
  semColisoes,
  type Exercicio,
  type GeradorExercicio,
  type Nivel,
} from '@core/treino/models/treino.model';
import type { Rng } from '@core/treino/rng/rng';

/**
 * As atividades do módulo Movimento: assistir, ler e responder.
 *
 * A pergunta não se responde da fórmula sozinha nem do desenho sozinho. O
 * aluno vê o carrinho parar, vê o projétil cair, vê o corpo voltar — e aí
 * responde com um número. Ver primeiro é o que faz a conta ter sobre o que
 * falar; e é por isso que estas atividades têm `cena` e não `palco`.
 *
 * A física vem de `core/math/fisica`, a mesma que os exercícios de lançamento
 * usam. Nenhuma conta é reescrita aqui.
 */

type AtividadeDeMovimento = GeradorExercicio<number>;

/**
 * Duas casas: é a precisão que um mostrador de cena permite ler.
 *
 * Exibir e comparar saem do MESMO número de casas, senão o site recusaria
 * exatamente o valor que acabou de mostrar como certo.
 */
const DUAS_CASAS = numeroComCasas(2, 1e-3);
const proximos = DUAS_CASAS.saoEquivalentes;

/* ─────────────────────── o carrinho na reta ─────────────────────── */

/**
 * «Em que instante o carrinho para?»
 *
 * O instante da parada é onde v muda de sinal, e o aluno vê isso acontecer no
 * mostrador antes de calcular. As duas armadilhas são as duas que a conta
 * oferece: esquecer o sinal da aceleração, e responder a POSIÇÃO em vez do
 * instante — números diferentes do mesmo movimento.
 */
export function criarAtividadeCarrinho(): AtividadeDeMovimento {
  let ultimaCena: CenaDeMovimento | undefined;

  return {
    topicoId: 'laboratorio-carrinho',
    formatoResposta: 'o instante em segundos, ex.: 2,5',
    formatoRespostaTraducoes: {
      fr: 'l’instant en secondes, ex. : 2,5',
      en: 'the instant in seconds, e.g.: 2.5',
    },

    gerar(nivel: Nivel, rng: Rng): Exercicio<number> {
      const v0 = rng.inteiro(nivel === 'facil' ? 4 : 3, 12);
      const a = -rng.escolher(nivel === 'facil' ? [1, 2] : [1, 2, 3, 4]);
      const s0 = nivel === 'facil' ? 0 : rng.inteiro(0, 3);

      const parada = -v0 / a;
      const posicaoNaParada = s0 + v0 * parada + (a * parada * parada) / 2;

      ultimaCena = criarCenaDoCarrinho(s0, v0, a);

      return {
        id: `laboratorio-carrinho-${s0}-${v0}-${a}-${rng.inteiro(0, 9999)}`,
        nivel,
        enunciado:
          `O carrinho parte de s₀ = ${s0} m com v₀ = ${v0} m/s e aceleração ${a} m/s². ` +
          'Assista ao movimento: em que instante ele para?',
        traducoes: {
          fr: {
            enunciado:
              `Le chariot part de s₀ = ${s0} m avec v₀ = ${v0} m/s et une accélération de ` +
              `${a} m/s². Regardez le mouvement : à quel instant s’arrête-t-il ?`,
            dica: 'S’arrêter veut dire v = 0, pas s = 0.',
          },
          en: {
            enunciado:
              `The cart starts at s₀ = ${s0} m with v₀ = ${v0} m/s and acceleration ${a} m/s². ` +
              'Watch the motion: at what instant does it stop?',
            dica: 'Stopping means v = 0, not s = 0.',
          },
        },
        enunciadoTex: `v(t) = ${v0} ${a < 0 ? '-' : '+'} ${Math.abs(a)}\\,t`,
        gabarito: parada,
        resolucao: {
          resultado: parada,
          passos: [
            {
              descricao: 'Parar é ter velocidade zero — a posição não precisa ser zero nenhuma.',
              tex: `v(t) = ${v0} ${a < 0 ? '-' : '+'} ${Math.abs(a)}\\,t = 0`,
            },
            {
              descricao: 'Isolando o instante.',
              tex: `t = ${DUAS_CASAS.formatar(parada)}\\ \\text{s}`,
              nota: 'Depois desse instante a velocidade troca de sinal, e o carrinho volta.',
            },
          ],
        },
        conceitos: ['laboratorio.movimento'],
        armadilhas: semColisoes(
          [
            {
              resposta: posicaoNaParada,
              diagnostico:
                'Esse é o LUGAR em que ele para, não o instante. A pergunta é sobre o relógio, ' +
                'e o relógio marca segundos.',
              diagnosticoTraducoes: {
                fr:
                  'C’est l’ENDROIT où il s’arrête, pas l’instant. La question porte sur ' +
                  'l’horloge, et l’horloge marque des secondes.',
                en:
                  'That is WHERE it stops, not when. The question is about the clock, and the ' +
                  'clock reads seconds.',
              },
              passo: 1,
              conceito: 'laboratorio.movimento',
            },
            {
              resposta: v0 / a,
              diagnostico:
                'O sinal se perdeu: a aceleração é negativa, e por isso o instante da parada é ' +
                'positivo. Tempo negativo seria antes de o carrinho sair.',
              diagnosticoTraducoes: {
                fr:
                  'Le signe s’est perdu : l’accélération est négative, et c’est pour cela que ' +
                  'l’instant d’arrêt est positif. Un temps négatif serait avant le départ.',
                en:
                  'The sign got lost: the acceleration is negative, which is why the stopping ' +
                  'instant is positive. A negative time would be before the cart set off.',
              },
              passo: 1,
              conceito: 'laboratorio.movimento',
            },
          ],
          parada,
          proximos,
        ),
        dica: 'Parar é v = 0. O relógio responde em segundos.',
        cena: ultimaCena,
      };
    },

    analisar: analisarNumero,
    saoEquivalentes: proximos,
    formatar: DUAS_CASAS.formatar,
  };
}

/* ───────────────────────── o lançamento ───────────────────────── */

/**
 * «A que distância ele cai?»
 *
 * A cena mostra a parábola nascendo do movimento, que é o ponto: a trajetória
 * não foi desenhada, ela ACONTECEU. A armadilha principal é a altura máxima —
 * o outro número notável do mesmo voo, e o que se responde quando se lê a
 * pergunta pela metade.
 */
export function criarAtividadeLancamento(): AtividadeDeMovimento {
  let ultimaCena: CenaDeMovimento | undefined;

  return {
    topicoId: 'laboratorio-lancamento',
    formatoResposta: 'a distância em metros, ex.: 12,5',
    formatoRespostaTraducoes: {
      fr: 'la distance en mètres, ex. : 12,5',
      en: 'the distance in metres, e.g.: 12.5',
    },

    gerar(nivel: Nivel, rng: Rng): Exercicio<number> {
      const velocidade = rng.inteiro(nivel === 'facil' ? 8 : 6, 16);
      const angulo = rng.escolher(nivel === 'facil' ? [30, 45, 60] : [15, 30, 45, 60, 75]);

      const radianos = (angulo * Math.PI) / 180;
      const vx = velocidade * Math.cos(radianos);
      const vy = velocidade * Math.sin(radianos);
      const tempoDeVoo = (2 * vy) / GRAVIDADE;
      const alcance = vx * tempoDeVoo;
      const alturaMaxima = (vy * vy) / (2 * GRAVIDADE);

      ultimaCena = criarCenaDoLancamento(velocidade, angulo);

      return {
        id: `laboratorio-lancamento-${velocidade}-${angulo}-${rng.inteiro(0, 9999)}`,
        nivel,
        enunciado:
          `O corpo é lançado a ${velocidade} m/s, ${angulo}° acima da horizontal. ` +
          'Assista ao voo: a que distância do ponto de partida ele cai? Use 2 casas decimais.',
        traducoes: {
          fr: {
            enunciado:
              `Le corps est lancé à ${velocidade} m/s, ${angulo}° au-dessus de l’horizontale. ` +
              'Regardez le vol : à quelle distance du départ retombe-t-il ? Avec 2 décimales.',
            dica: 'La portée est vx multiplié par le temps de vol entier.',
          },
          en: {
            enunciado:
              `The body is launched at ${velocidade} m/s, ${angulo}° above the horizontal. ` +
              'Watch the flight: how far from the start does it land? Use 2 decimal places.',
            dica: 'The range is vx times the whole time of flight.',
          },
        },
        enunciadoTex: `v_0 = ${velocidade}\\ \\text{m/s} \\qquad \\theta = ${angulo}^\\circ`,
        gabarito: alcance,
        resolucao: {
          resultado: alcance,
          passos: [
            {
              descricao: 'A velocidade se parte em duas: uma horizontal, uma vertical.',
              tex:
                `v_x = ${DUAS_CASAS.formatar(vx)} \\qquad ` +
                `v_y = ${DUAS_CASAS.formatar(vy)}`,
            },
            {
              descricao: 'O voo dura o dobro do tempo de subida.',
              tex: `t_v = \\frac{2 v_y}{g} = ${DUAS_CASAS.formatar(tempoDeVoo)}\\ \\text{s}`,
              nota: 'Na horizontal não há aceleração: ali o movimento é uniforme do começo ao fim.',
            },
            {
              descricao: 'E a distância é a velocidade horizontal vezes esse tempo.',
              tex: `x = v_x\\,t_v = ${DUAS_CASAS.formatar(alcance)}\\ \\text{m}`,
            },
          ],
        },
        conceitos: ['laboratorio.movimento'],
        armadilhas: semColisoes(
          [
            {
              resposta: alturaMaxima,
              diagnostico:
                'Essa é a altura MÁXIMA, o outro número notável do mesmo voo. A pergunta é sobre ' +
                'a distância no chão.',
              diagnosticoTraducoes: {
                fr:
                  'C’est la hauteur MAXIMALE, l’autre nombre remarquable du même vol. La ' +
                  'question porte sur la distance au sol.',
                en:
                  'That is the MAXIMUM height, the other notable number of the same flight. The ' +
                  'question is about the distance along the ground.',
              },
              passo: 2,
              conceito: 'laboratorio.movimento',
            },
            {
              resposta: alcance / 2,
              diagnostico:
                'Isso é metade do caminho: é onde ele está no ápice, não onde ele cai. O voo ' +
                'inteiro dura o DOBRO da subida.',
              diagnosticoTraducoes: {
                fr:
                  'C’est la moitié du chemin : l’endroit du sommet, pas celui de la chute. Le ' +
                  'vol entier dure le DOUBLE de la montée.',
                en:
                  'That is halfway: where it is at the apex, not where it lands. The whole ' +
                  'flight lasts TWICE the climb.',
              },
              passo: 1,
              conceito: 'laboratorio.movimento',
            },
          ],
          alcance,
          proximos,
        ),
        dica: 'Alcance é vx vezes o tempo de voo INTEIRO.',
        cena: ultimaCena,
      };
    },

    analisar: analisarNumero,
    saoEquivalentes: proximos,
    formatar: DUAS_CASAS.formatar,
  };
}

/* ───────────────────────── a mola ───────────────────────── */

/**
 * «Qual é o período?»
 *
 * O aluno vê o corpo ir e voltar, e o mostrador do tempo marca. O período é o
 * tempo de uma volta inteira — e a armadilha é responder ω, que está escrito
 * na fórmula e não é tempo nenhum: é radiano por segundo.
 */
export function criarAtividadeMola(): AtividadeDeMovimento {
  let ultimaCena: CenaDeMovimento | undefined;

  return {
    topicoId: 'laboratorio-mola',
    formatoResposta: 'o período em segundos, ex.: 3,14',
    formatoRespostaTraducoes: {
      fr: 'la période en secondes, ex. : 3,14',
      en: 'the period in seconds, e.g.: 3.14',
    },

    gerar(nivel: Nivel, rng: Rng): Exercicio<number> {
      const amplitude = rng.inteiro(2, 5);
      const omega = rng.escolher(nivel === 'facil' ? [1, 2] : [1, 2, 3, 4]);
      const fase = nivel === 'facil' ? 0 : rng.escolher([0, Math.PI / 2, Math.PI]);

      const periodo = (2 * Math.PI) / omega;
      ultimaCena = criarCenaDaMola(amplitude, omega, fase);

      return {
        id: `laboratorio-mola-${amplitude}-${omega}-${rng.inteiro(0, 9999)}`,
        nivel,
        enunciado:
          `O corpo oscila com x(t) = ${amplitude}·cos(${omega}t${fase === 0 ? '' : ' + φ'}). ` +
          'Assista: quanto dura uma oscilação inteira? Use 2 casas decimais.',
        traducoes: {
          fr: {
            enunciado:
              `Le corps oscille selon x(t) = ${amplitude}·cos(${omega}t${fase === 0 ? '' : ' + φ'}). ` +
              'Regardez : combien dure une oscillation entière ? Avec 2 décimales.',
            dica: 'La période est 2π divisé par ω, et elle se mesure en secondes.',
          },
          en: {
            enunciado:
              `The body oscillates as x(t) = ${amplitude}·cos(${omega}t${fase === 0 ? '' : ' + φ'}). ` +
              'Watch: how long does one full oscillation take? Use 2 decimal places.',
            dica: 'The period is 2π over ω, and it is measured in seconds.',
          },
        },
        enunciadoTex: `x(t) = ${amplitude}\\cos(${omega}t${fase === 0 ? '' : ' + \\varphi'})`,
        gabarito: periodo,
        resolucao: {
          resultado: periodo,
          passos: [
            {
              descricao: 'O cosseno se repete a cada 2π do seu argumento.',
              tex: `${omega}\\,T = 2\\pi`,
            },
            {
              descricao: 'Daí o período.',
              tex: `T = \\frac{2\\pi}{${omega}} = ${DUAS_CASAS.formatar(periodo)}\\ \\text{s}`,
              nota: 'A amplitude não entra: ir mais longe não faz a oscilação demorar mais.',
            },
          ],
        },
        conceitos: ['laboratorio.movimento'],
        armadilhas: semColisoes(
          [
            {
              resposta: omega,
              diagnostico:
                'ω não é tempo: é radiano por segundo, a rapidez do giro. O período é 2π ' +
                'dividido por ele.',
              diagnosticoTraducoes: {
                fr:
                  'ω n’est pas un temps : c’est des radians par seconde, la vitesse de rotation. ' +
                  'La période est 2π divisé par lui.',
                en:
                  'ω is not a time: it is radians per second, the speed of the turning. The ' +
                  'period is 2π divided by it.',
              },
              passo: 1,
              conceito: 'laboratorio.movimento',
            },
            {
              resposta: 1 / periodo,
              diagnostico:
                'Isso é a frequência — quantas oscilações por segundo. O período é o inverso ' +
                'dela, e vem em segundos.',
              diagnosticoTraducoes: {
                fr:
                  'C’est la fréquence — combien d’oscillations par seconde. La période en est ' +
                  'l’inverse, et elle est en secondes.',
                en:
                  'That is the frequency — how many oscillations per second. The period is its ' +
                  'reciprocal, and it comes in seconds.',
              },
              passo: 1,
              conceito: 'laboratorio.movimento',
            },
          ],
          periodo,
          proximos,
        ),
        dica: 'Período é o tempo de UMA volta inteira: 2π dividido por ω.',
        cena: ultimaCena,
      };
    },

    analisar: analisarNumero,
    saoEquivalentes: proximos,
    formatar: DUAS_CASAS.formatar,
  };
}
