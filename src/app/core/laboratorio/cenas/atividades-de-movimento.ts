import {
  criarCenaDaMola,
  criarCenaDoCarrinho,
  criarCenaDoLancamento,
  type CenaDeMovimento,
} from '@core/laboratorio/cenas/cenas';
import { comparadorDeFiguras } from '@core/laboratorio/atividades/atividades';
import type { PalcoGrafico } from '@core/laboratorio/palco/palco';
import {
  analisarRespostaGrafica,
  serializarResposta,
  type RespostaGrafica,
} from '@core/laboratorio/resposta-grafica/resposta-grafica';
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

/**
 * Dois ângulos acertam o mesmo alvo: θ e o seu complemento.
 *
 * Recusar o complemento seria reprovar o tiro que o aluno acabou de ver
 * acertar na tela — e apagar justamente a simetria que o alcance tem.
 */
const proximosOuComplemento = (a: number, b: number): boolean =>
  proximos(a, b) || proximos(a, 90 - b);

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

const DICA_LANCAMENTO = {
  pt: 'O alcance é v₀²·sen(2θ)/g. Repare no 2: o ângulo entra dobrado.',
  fr: 'La portée est v₀²·sin(2θ)/g. Attention au 2 : l’angle entre doublé.',
  en: 'The range is v₀²·sin(2θ)/g. Mind the 2: the angle goes in doubled.',
};

/**
 * «Ajuste o ângulo até acertar o alvo.»
 *
 * A cada tecla a cena é remontada com o ângulo digitado, e o aluno VÊ o tiro
 * passar longe antes de conferir. É pontaria, não conta conferida no fim — e
 * é assim que se descobre, sem que ninguém conte, que DOIS ângulos acertam o
 * mesmo alvo: θ e o seu complemento. Por isso a correção aceita os dois.
 *
 * O alcance é v₀²·sen(2θ)/g, e é o 2 que produz a simetria: sen(2θ) e
 * sen(180° − 2θ) são o mesmo número.
 */
export function criarAtividadeLancamento(): AtividadeDeMovimento {
  return {
    topicoId: 'laboratorio-lancamento',
    formatoResposta: 'o ângulo em graus, ex.: 35',
    formatoRespostaTraducoes: {
      fr: 'l’angle en degrés, ex. : 35',
      en: 'the angle in degrees, e.g.: 35',
    },

    gerar(nivel: Nivel, rng: Rng): Exercicio<number> {
      const velocidade = rng.inteiro(nivel === 'facil' ? 8 : 6, 14);
      const angulo = rng.escolher(nivel === 'facil' ? [30, 45] : [30, 40, 50, 60]);

      const radianos = (angulo * Math.PI) / 180;
      const alvo = (velocidade * velocidade * Math.sin(2 * radianos)) / GRAVIDADE;

      return {
        id: `laboratorio-lancamento-${velocidade}-${angulo}-${rng.inteiro(0, 9999)}`,
        nivel,
        enunciado:
          `O canhão atira a ${velocidade} m/s e o alvo está a ${DUAS_CASAS.formatar(alvo)} m. ` +
          'Digite um ângulo, veja onde a bala cai, e ajuste até acertar.',
        traducoes: {
          fr: {
            enunciado:
              `Le canon tire à ${velocidade} m/s et la cible est à ${DUAS_CASAS.formatar(alvo)} m. ` +
              'Tapez un angle, regardez où la balle tombe, et ajustez jusqu’à toucher.',
            dica: DICA_LANCAMENTO.fr,
          },
          en: {
            enunciado:
              `The cannon fires at ${velocidade} m/s and the target is ${DUAS_CASAS.formatar(alvo)} m away. ` +
              'Type an angle, watch where the shot lands, and adjust until it hits.',
            dica: DICA_LANCAMENTO.en,
          },
        },
        enunciadoTex: `x = \\frac{v_0^2 \\operatorname{sen}(2\\theta)}{g}`,
        gabarito: angulo,
        resolucao: {
          resultado: angulo,
          passos: [
            {
              descricao: 'O alcance de um tiro que volta ao chão depende do ângulo pelo dobro.',
              tex: `${DUAS_CASAS.formatar(alvo)} = \\frac{${velocidade}^2 \\operatorname{sen}(2\\theta)}{${DUAS_CASAS.formatar(GRAVIDADE)}}`,
            },
            {
              descricao: 'Isolando o seno do ângulo dobrado.',
              tex: `\\operatorname{sen}(2\\theta) = ${DUAS_CASAS.formatar(Math.sin(2 * radianos))}`,
            },
            {
              descricao: 'E metade do arco-seno devolve o ângulo.',
              tex: `\\theta = ${angulo}^\\circ \\quad \\text{ou} \\quad \\theta = ${90 - angulo}^\\circ`,
              nota: 'Dois ângulos acertam o mesmo alvo, porque sen(2θ) e sen(180° − 2θ) são iguais. O menor é o tiro tenso; o maior, o tiro alto.',
            },
          ],
        },
        conceitos: ['laboratorio.movimento'],
        armadilhas: semColisoes(
          [
            {
              resposta: 2 * angulo,
              diagnostico:
                'Faltou dividir por dois: o arco-seno devolve 2θ, e o ângulo pedido é a metade ' +
                'dele.',
              diagnosticoTraducoes: {
                fr:
                  'Il manque la division par deux : l’arc sinus rend 2θ, et l’angle demandé en ' +
                  'est la moitié.',
                en:
                  'The halving is missing: the arcsine gives back 2θ, and the angle asked for ' +
                  'is half of it.',
              },
              passo: 2,
              conceito: 'laboratorio.movimento',
            },
            {
              resposta: angulo / 2,
              diagnostico:
                'O ângulo foi dividido uma vez a mais. O 2 já está dentro do seno: quem sai do ' +
                'arco-seno é 2θ, e dividir de novo encurta o tiro.',
              diagnosticoTraducoes: {
                fr:
                  'L’angle a été divisé une fois de trop. Le 2 est déjà dans le sinus : ce qui ' +
                  'sort de l’arc sinus est 2θ, et rediviser raccourcit le tir.',
                en:
                  'The angle was halved once too often. The 2 is already inside the sine: what ' +
                  'comes out of the arcsine is 2θ, and halving again falls short.',
              },
              passo: 2,
              conceito: 'laboratorio.movimento',
            },
            {
              resposta: 180 - angulo,
              diagnostico:
                'Acima de 90° o canhão aponta para trás: o tiro sai no sentido contrário. O ' +
                'complemento, 90° menos o ângulo, é que acerta o mesmo alvo.',
              diagnosticoTraducoes: {
                fr:
                  'Au-dessus de 90° le canon vise en arrière : le tir part dans l’autre sens. ' +
                  'C’est le complément, 90° moins l’angle, qui touche la même cible.',
                en:
                  'Above 90° the cannon points backwards: the shot goes the other way. It is ' +
                  'the complement, 90° minus the angle, that hits the same target.',
              },
              passo: 2,
              conceito: 'laboratorio.movimento',
            },
          ],
          angulo,
          proximosOuComplemento,
        ),
        dica: DICA_LANCAMENTO.pt,
        cena: criarCenaDoLancamento(velocidade, angulo, alvo),
        cenaDaTentativa: (entrada) => {
          const tentado = analisarNumero(entrada);
          if (tentado === null || tentado <= 0 || tentado >= 90) {
            return undefined;
          }

          return criarCenaDoLancamento(velocidade, tentado, alvo);
        },
      };
    },

    analisar: analisarNumero,
    /*
     * Os dois ângulos que acertam o alvo valem. Recusar o complemento seria
     * reprovar o tiro que o aluno viu ACERTAR na tela — e ensinar errado, de
     * quebra: a simetria do alcance é o conteúdo da atividade.
     */
    saoEquivalentes: proximosOuComplemento,
    formatar: DUAS_CASAS.formatar,
  };
}

/* ───────────────────────── a mola ───────────────────────── */

type PerguntaDaMola = 'amplitude' | 'periodo' | 'omega' | 'fase';

const PERGUNTAS_DA_MOLA: Readonly<Record<Nivel, readonly PerguntaDaMola[]>> = {
  facil: ['amplitude', 'periodo'],
  medio: ['periodo', 'amplitude'],
  dificil: ['omega', 'periodo'],
  extremo: ['fase', 'omega'],
};

/**
 * «Case a sua oscilação com a que está na tela.»
 *
 * Dois corpos: o do enunciado em cima, o da tentativa embaixo, remontado a
 * cada tecla. Casar A, ω e φ é ver os dois andarem juntos — número nenhum diz
 * isso tão depressa, e é por isso que esta atividade não podia ser só uma
 * pergunta.
 *
 * A pergunta muda com o nível, e cada uma caça a confusão que lhe toca: a
 * amplitude com a distância total percorrida, o período com ω, e a fase com
 * o lugar onde o corpo começa.
 */
export function criarAtividadeMola(): AtividadeDeMovimento {
  return {
    topicoId: 'laboratorio-mola',
    formatoResposta: 'um número, ex.: 3,14',
    formatoRespostaTraducoes: {
      fr: 'un nombre, ex. : 3,14',
      en: 'a number, e.g.: 3.14',
    },

    gerar(nivel: Nivel, rng: Rng): Exercicio<number> {
      const pergunta = rng.escolher(PERGUNTAS_DA_MOLA[nivel]);
      const amplitude = rng.inteiro(2, 5);
      const omega = rng.escolher(nivel === 'facil' ? [1, 2] : [1, 2, 3, 4]);
      const faseEmGraus = pergunta === 'fase' ? rng.escolher([90, 180]) : 0;
      const fase = (faseEmGraus * Math.PI) / 180;

      const periodo = (2 * Math.PI) / omega;
      const alvo = { amplitude, omega, fase };

      const gabarito =
        pergunta === 'amplitude'
          ? amplitude
          : pergunta === 'periodo'
            ? periodo
            : pergunta === 'omega'
              ? omega
              : faseEmGraus;

      const comanda: Readonly<Record<PerguntaDaMola, Readonly<Record<'pt' | 'fr' | 'en', string>>>> =
        {
          amplitude: {
            pt: 'Qual é a amplitude do movimento na tela?',
            fr: 'Quelle est l’amplitude du mouvement à l’écran ?',
            en: 'What is the amplitude of the motion on screen?',
          },
          periodo: {
            pt: 'Quanto dura uma oscilação inteira? Use 2 casas decimais.',
            fr: 'Combien dure une oscillation entière ? Avec 2 décimales.',
            en: 'How long does one full oscillation take? Use 2 decimal places.',
          },
          omega: {
            pt: 'Qual é o ω do movimento na tela?',
            fr: 'Quel est le ω du mouvement à l’écran ?',
            en: 'What is the ω of the motion on screen?',
          },
          fase: {
            pt: 'Qual é a fase φ, em graus, do movimento na tela?',
            fr: 'Quelle est la phase φ, en degrés, du mouvement à l’écran ?',
            en: 'What is the phase φ, in degrees, of the motion on screen?',
          },
        };

      const aviso = {
        pt: ' Digite um valor e o segundo corpo aparece com ele: case os dois.',
        fr: ' Tapez une valeur et le second corps apparaît avec elle : accordez les deux.',
        en: ' Type a value and the second body appears with it: match the two.',
      };

      const armadilhas =
        pergunta === 'amplitude'
          ? [
              {
                resposta: 2 * amplitude,
                diagnostico:
                  'Isso é o percurso de ponta a ponta. A amplitude é a distância do CENTRO até ' +
                  'o extremo, que é a metade.',
                diagnosticoTraducoes: {
                  fr:
                    'C’est le trajet d’un bout à l’autre. L’amplitude est la distance du ' +
                    'CENTRE à l’extrême, c’est-à-dire la moitié.',
                  en:
                    'That is the end-to-end travel. The amplitude is the distance from the ' +
                    'CENTRE to the extreme, which is half of it.',
                },
                passo: 1,
                conceito: 'laboratorio.movimento',
              },
              {
                resposta: amplitude / 2,
                diagnostico:
                  'A amplitude é a distância inteira do centro até o extremo, não a metade dela.',
                diagnosticoTraducoes: {
                  fr:
                    'L’amplitude est toute la distance du centre à l’extrême, pas sa moitié.',
                  en:
                    'The amplitude is the whole distance from the centre to the extreme, not ' +
                    'half of it.',
                },
                passo: 1,
                conceito: 'laboratorio.movimento',
              },
              {
                resposta: omega,
                diagnostico:
                  'Esse é o ω, que diz a rapidez do vaivém. A amplitude é o tamanho dele.',
                diagnosticoTraducoes: {
                  fr:
                    'C’est le ω, qui dit la rapidité du va-et-vient. L’amplitude en est la ' +
                    'taille.',
                  en:
                    'That is the ω, which says how fast the to-and-fro is. The amplitude is ' +
                    'how big it is.',
                },
                passo: 0,
                conceito: 'laboratorio.movimento',
              },
            ]
          : pergunta === 'periodo'
            ? [
                {
                  resposta: omega,
                  diagnostico:
                    'ω não é tempo: é radiano por segundo. O período é 2π dividido por ele.',
                  diagnosticoTraducoes: {
                    fr:
                      'ω n’est pas un temps : c’est des radians par seconde. La période est 2π ' +
                      'divisé par lui.',
                    en:
                      'ω is not a time: it is radians per second. The period is 2π divided by ' +
                      'it.',
                  },
                  passo: 1,
                  conceito: 'laboratorio.movimento',
                },
                {
                  resposta: 1 / periodo,
                  diagnostico:
                    'Isso é a frequência — quantas oscilações por segundo. O período é o ' +
                    'inverso dela, e vem em segundos.',
                  diagnosticoTraducoes: {
                    fr:
                      'C’est la fréquence — combien d’oscillations par seconde. La période en ' +
                      'est l’inverse, et elle est en secondes.',
                    en:
                      'That is the frequency — how many oscillations per second. The period is ' +
                      'its reciprocal, and it comes in seconds.',
                  },
                  passo: 1,
                  conceito: 'laboratorio.movimento',
                },
                {
                  resposta: periodo / 2,
                  diagnostico:
                    'Isso é meia oscilação: o corpo foi até o outro extremo, mas ainda não ' +
                    'voltou. O período é a ida E a volta.',
                  diagnosticoTraducoes: {
                    fr:
                      'C’est une demi-oscillation : le corps est allé à l’autre extrême, mais ' +
                      'n’est pas revenu. La période, c’est l’aller ET le retour.',
                    en:
                      'That is half an oscillation: the body reached the far end but has not ' +
                      'come back. The period is there AND back.',
                  },
                  passo: 0,
                  conceito: 'laboratorio.movimento',
                },
              ]
            : pergunta === 'omega'
              ? [
                  {
                    resposta: periodo,
                    diagnostico:
                      'Esse é o período, em segundos. O ω é 2π dividido por ele, em radianos ' +
                      'por segundo.',
                    diagnosticoTraducoes: {
                      fr:
                        'C’est la période, en secondes. Le ω est 2π divisé par elle, en ' +
                        'radians par seconde.',
                      en:
                        'That is the period, in seconds. The ω is 2π divided by it, in radians ' +
                        'per second.',
                    },
                    passo: 1,
                    conceito: 'laboratorio.movimento',
                  },
                  {
                    resposta: 1 / omega,
                    diagnostico: 'O ω saiu de cabeça para baixo: ele multiplica o t, não o divide.',
                    diagnosticoTraducoes: {
                      fr:
                        'Le ω est à l’envers : il multiplie le t, il ne le divise pas.',
                      en:
                        'The ω came out upside down: it multiplies the t, it does not divide it.',
                    },
                    passo: 1,
                    conceito: 'laboratorio.movimento',
                  },
                  {
                    resposta: 2 * omega,
                    diagnostico:
                      'O dobro do ω faz o vaivém ir duas vezes mais depressa do que o da tela.',
                    diagnosticoTraducoes: {
                      fr:
                        'Le double du ω fait un va-et-vient deux fois plus rapide que celui de ' +
                        'l’écran.',
                      en:
                        'Twice the ω makes the to-and-fro go twice as fast as the one on screen.',
                    },
                    passo: 1,
                    conceito: 'laboratorio.movimento',
                  },
                ]
              : [
                  {
                    resposta: -faseEmGraus,
                    diagnostico:
                      'A fase saiu com o sinal trocado: o corpo começaria do outro lado. Repare ' +
                      'de que extremo ele parte, na tela.',
                    diagnosticoTraducoes: {
                      fr:
                        'La phase a le signe inversé : le corps partirait de l’autre côté. ' +
                        'Regardez de quel extrême il part, à l’écran.',
                      en:
                        'The phase came out with the wrong sign: the body would start from the ' +
                        'other side. Watch which end it sets off from, on screen.',
                    },
                    passo: 1,
                    conceito: 'laboratorio.movimento',
                  },
                  {
                    resposta: 0,
                    diagnostico:
                      'Com fase zero o corpo começa no extremo positivo, parado. Não é o que a ' +
                      'tela mostra.',
                    diagnosticoTraducoes: {
                      fr:
                        'Avec une phase nulle le corps part de l’extrême positif, à l’arrêt. Ce ' +
                        'n’est pas ce que montre l’écran.',
                      en:
                        'With zero phase the body starts at the positive end, at rest. That is ' +
                        'not what the screen shows.',
                    },
                    passo: 0,
                    conceito: 'laboratorio.movimento',
                  },
                  {
                    resposta: 360 - faseEmGraus,
                    diagnostico:
                      'Esse é o giro completo menos a fase — o mesmo lugar, sim, mas o enunciado ' +
                      'pede a fase entre 0° e 360° que descreve o começo do movimento.',
                    diagnosticoTraducoes: {
                      fr:
                        'C’est le tour complet moins la phase — le même endroit, oui, mais ' +
                        'l’énoncé demande la phase entre 0° et 360° qui décrit le début du ' +
                        'mouvement.',
                      en:
                        'That is the full turn minus the phase — the same place, yes, but the ' +
                        'question asks for the phase between 0° and 360° that describes how the ' +
                        'motion starts.',
                    },
                    passo: 1,
                    conceito: 'laboratorio.movimento',
                  },
                ];

      return {
        id: `laboratorio-mola-${pergunta}-${amplitude}-${omega}-${faseEmGraus}-${rng.inteiro(0, 9999)}`,
        nivel,
        enunciado: comanda[pergunta].pt + aviso.pt,
        traducoes: {
          fr: { enunciado: comanda[pergunta].fr + aviso.fr },
          en: { enunciado: comanda[pergunta].en + aviso.en },
        },
        enunciadoTex: `x(t) = A\\cos(\\omega t + \\varphi)`,
        gabarito,
        resolucao: {
          resultado: gabarito,
          passos: [
            {
              descricao: 'A amplitude é a distância do centro até o extremo; o período, a volta inteira.',
              tex: `A = ${amplitude} \\qquad T = ${DUAS_CASAS.formatar(periodo)}\\ \\text{s}`,
            },
            {
              descricao: 'E o ω liga os dois: ele é o giro de 2π dividido pelo período.',
              tex: `\\omega = \\frac{2\\pi}{T} = ${omega} \\qquad \\varphi = ${faseEmGraus}^\\circ`,
              nota: 'A amplitude não mexe no período: ir mais longe não faz a oscilação demorar mais.',
            },
          ],
        },
        conceitos: ['laboratorio.movimento'],
        armadilhas: semColisoes(armadilhas, gabarito, proximos),
        dica: 'A amplitude é o tamanho do vaivém; o período, o tempo de uma volta inteira.',
        cena: criarCenaDaMola(amplitude, omega, fase),
        cenaDaTentativa: (entrada) => {
          const tentado = analisarNumero(entrada);
          if (tentado === null || !Number.isFinite(tentado)) {
            return undefined;
          }

          // Só a grandeza perguntada muda: é isso que faz a comparação ser justa.
          const candidato =
            pergunta === 'amplitude'
              ? { ...alvo, amplitude: Math.min(8, Math.abs(tentado)) }
              : pergunta === 'periodo'
                ? { ...alvo, omega: tentado === 0 ? alvo.omega : (2 * Math.PI) / tentado }
                : pergunta === 'omega'
                  ? { ...alvo, omega: tentado }
                  : { ...alvo, fase: (tentado * Math.PI) / 180 };

          return criarCenaDaMola(amplitude, omega, fase, candidato);
        },
      };
    },

    analisar: analisarNumero,
    saoEquivalentes: proximos,
    formatar: DUAS_CASAS.formatar,
  };
}

/* ──────────────── qual gráfico é este movimento? ──────────────── */

/**
 * «Assista ao carrinho e desenhe o gráfico de s(t).»
 *
 * O movimento vira gráfico — o segundo objetivo do módulo, e o que nenhuma
 * pergunta numérica alcança. O aluno vê o carrinho andar e precisa dizer, com
 * o desenho, que forma a posição tem no tempo: reta quando a velocidade é
 * constante, parábola quando há aceleração.
 *
 * A armadilha que dá nome à atividade é a de sempre: confundir o gráfico da
 * posição com o da velocidade. Uma reta inclinada em s(t) é velocidade
 * CONSTANTE, não crescente.
 */
export function criarAtividadeQualGrafico(): GeradorExercicio<string> {
  let ultimoPalco: PalcoGrafico | undefined;
  const comparar = comparadorDeFiguras(() => ultimoPalco);

  return {
    topicoId: 'laboratorio-qual-grafico',
    formatoResposta: 'arraste as alças até o gráfico de s(t)',
    formatoRespostaTraducoes: {
      fr: 'faites glisser les poignées jusqu’au graphe de s(t)',
      en: 'drag the handles onto the graph of s(t)',
    },

    gerar(nivel: Nivel, rng: Rng): Exercicio<string> {
      const comAceleracao = nivel === 'dificil' || nivel === 'extremo';
      const s0 = rng.inteiro(1, 3);

      if (!comAceleracao) {
        const v0 = rng.inteiro(1, 2);
        const alvo: RespostaGrafica = {
          tipo: 'reta',
          de: { x: 0, y: s0 },
          ate: { x: 4, y: s0 + 4 * v0 },
        };

        const palco: PalcoGrafico = {
          dominio: { xMin: 0, xMax: 6, yMin: 0, yMax: 14 },
          passoGrade: 1,
          alcas: [
            { id: 'a', rotulo: 'A', x: 1, y: 0 },
            { id: 'b', rotulo: 'B', x: 5, y: 0 },
          ],
          leitura: 'reta',
        };
        ultimoPalco = palco;

        return {
          id: `laboratorio-qualgrafico-reta-${s0}-${v0}-${rng.inteiro(0, 9999)}`,
          nivel,
          enunciado:
            'Assista ao carrinho e desenhe o gráfico da POSIÇÃO em função do tempo: o eixo ' +
            'horizontal é t, o vertical é s.',
          traducoes: {
            fr: {
              enunciado:
                'Regardez le chariot et tracez le graphe de la POSITION en fonction du temps : ' +
                'l’axe horizontal est t, le vertical est s.',
              dica: 'Vitesse constante donne une droite ; la pente EST la vitesse.',
            },
            en: {
              enunciado:
                'Watch the cart and draw the graph of POSITION against time: the horizontal ' +
                'axis is t, the vertical one is s.',
              dica: 'Constant speed gives a straight line; the slope IS the speed.',
            },
          },
          enunciadoTex: `s(t) = s_0 + v\\,t`,
          gabarito: serializarResposta(alvo),
          resolucao: {
            resultado: serializarResposta(alvo),
            passos: [
              {
                descricao: 'Em t = 0 o carrinho já estava onde o enunciado disse.',
                tex: `s(0) = ${s0}`,
              },
              {
                descricao: 'Velocidade constante dá reta, e a inclinação dela É a velocidade.',
                tex: `s(t) = ${s0} + ${v0}\\,t`,
                nota: 'A reta sobe sempre igual: é isso que «velocidade constante» desenha.',
              },
            ],
          },
          conceitos: ['laboratorio.movimento'],
          armadilhas: semColisoes(
            [
              {
                resposta: serializarResposta({
                  tipo: 'reta',
                  de: { x: 0, y: s0 },
                  ate: { x: 4, y: s0 },
                }),
                diagnostico:
                  'Reta horizontal é o gráfico de quem está PARADO. O carrinho andou, então s ' +
                  'tem de crescer com o tempo.',
                diagnosticoTraducoes: {
                  fr:
                    'Une droite horizontale est le graphe de ce qui est À L’ARRÊT. Le chariot a ' +
                    'avancé, donc s doit croître avec le temps.',
                  en:
                    'A horizontal line is the graph of something STANDING STILL. The cart ' +
                    'moved, so s has to grow with time.',
                },
                passo: 1,
                conceito: 'laboratorio.movimento',
              },
              {
                resposta: serializarResposta({
                  tipo: 'reta',
                  de: { x: 0, y: 0 },
                  ate: { x: 4, y: 4 * v0 },
                }),
                diagnostico:
                  'A inclinação está certa, mas o gráfico começa na origem: o carrinho não ' +
                  `partiu do zero, partiu de ${s0} m.`,
                diagnosticoTraducoes: {
                  fr:
                    'La pente est juste, mais le graphe part de l’origine : le chariot n’est ' +
                    `pas parti de zéro, il est parti de ${s0} m.`,
                  en:
                    'The slope is right, but the graph starts at the origin: the cart did not ' +
                    `set off from zero, it set off from ${s0} m.`,
                },
                passo: 0,
                conceito: 'laboratorio.movimento',
              },
              {
                resposta: serializarResposta({
                  tipo: 'reta',
                  de: { x: 0, y: s0 },
                  ate: { x: 4, y: s0 + 4 * v0 * 2 },
                }),
                diagnostico:
                  'A reta sobe depressa demais: em 4 s o carrinho não chegou tão longe. Conte ' +
                  'quanto ele anda em 1 s — é esse o passo da subida.',
                diagnosticoTraducoes: {
                  fr:
                    'La droite monte trop vite : en 4 s le chariot n’est pas allé si loin. ' +
                    'Comptez ce qu’il parcourt en 1 s — c’est le pas de la montée.',
                  en:
                    'The line rises too fast: in 4 s the cart did not get that far. Count how ' +
                    'much it travels in 1 s — that is the step of the climb.',
                },
                passo: 1,
                conceito: 'laboratorio.movimento',
              },
            ],
            serializarResposta(alvo),
            comparar,
          ),
          dica: 'Velocidade constante dá reta, e a inclinação É a velocidade.',
          palco,
          cena: criarCenaDoCarrinho(s0, v0, 0),
        };
      }

      // Com aceleração: a posição é parábola, e o vértice é onde o carrinho para.
      const v0 = rng.escolher([2, 4]);
      const a = -1;
      const tParada = v0;
      const sMaxima = s0 + (v0 * v0) / 2;

      const alvo: RespostaGrafica = {
        tipo: 'parabola',
        vertice: { x: tParada, y: sMaxima },
        por: { x: tParada + 2, y: sMaxima - 2 },
      };

      const palco: PalcoGrafico = {
        dominio: { xMin: 0, xMax: 10, yMin: -2, yMax: 14 },
        passoGrade: 1,
        alcas: [
          { id: 'v', rotulo: 'vértice', x: 1, y: 0 },
          { id: 'p', rotulo: 'ponto', x: 3, y: 0 },
        ],
        leitura: 'parabola',
      };
      ultimoPalco = palco;

      return {
        id: `laboratorio-qualgrafico-parabola-${s0}-${v0}-${rng.inteiro(0, 9999)}`,
        nivel,
        enunciado:
          'Assista ao carrinho, que freia e volta, e desenhe o gráfico da POSIÇÃO no tempo: ' +
          'arraste o vértice e um ponto.',
        traducoes: {
          fr: {
            enunciado:
              'Regardez le chariot, qui freine et revient, et tracez le graphe de la POSITION ' +
              'dans le temps : amenez le sommet et un point.',
            dica: 'Le sommet du graphe est l’instant où il s’arrête : là, la pente est nulle.',
          },
          en: {
            enunciado:
              'Watch the cart brake and come back, and draw the graph of POSITION over time: ' +
              'drag the vertex and one point.',
            dica: 'The vertex of the graph is the instant it stops: there the slope is zero.',
          },
        },
        enunciadoTex: `s(t) = s_0 + v_0 t + \\frac{a t^2}{2}`,
        gabarito: serializarResposta(alvo),
        resolucao: {
          resultado: serializarResposta(alvo),
          passos: [
            {
              descricao: 'Parar é ter velocidade zero — a posição não precisa ser zero nenhuma.',
              tex: `t = ${tParada}\\ \\text{s}`,
            },
            {
              descricao:
                'No gráfico da posição, esse instante é o VÉRTICE: ali a curva fica horizontal.',
              tex: `V = (${tParada},\; ${sMaxima})`,
              nota: 'Depois do vértice a posição diminui, porque o carrinho volta.',
            },
          ],
        },
        conceitos: ['laboratorio.movimento', 'laboratorio.derivada'],
        armadilhas: semColisoes(
          [
            {
              resposta: serializarResposta({
                tipo: 'parabola',
                vertice: { x: 0, y: s0 },
                por: { x: 2, y: s0 - 2 },
              }),
              diagnostico:
                'O vértice ficou em t = 0, como se o carrinho já começasse parando. Ele parte ' +
                'com velocidade e só para depois.',
              diagnosticoTraducoes: {
                fr:
                  'Le sommet est resté en t = 0, comme si le chariot commençait déjà à ' +
                  's’arrêter. Il part avec une vitesse et ne s’arrête qu’après.',
                en:
                  'The vertex ended up at t = 0, as if the cart were already stopping. It sets ' +
                  'off with speed and only stops later.',
              },
              passo: 0,
              conceito: 'laboratorio.movimento',
            },
            {
              resposta: serializarResposta({
                tipo: 'parabola',
                vertice: { x: tParada, y: sMaxima },
                por: { x: tParada + 2, y: sMaxima + 2 },
              }),
              diagnostico:
                'A boca está virada para cima: assim o carrinho estaria acelerando depois de ' +
                'parar. Com freio, a parábola abre para BAIXO.',
              diagnosticoTraducoes: {
                fr:
                  'L’ouverture est vers le haut : le chariot accélérerait après s’être arrêté. ' +
                  'Avec un freinage, la parabole s’ouvre vers le BAS.',
                en:
                  'The opening faces up: that would have the cart speeding up after stopping. ' +
                  'With braking, the parabola opens DOWNWARDS.',
              },
              passo: 1,
              conceito: 'laboratorio.movimento',
            },
            {
              resposta: serializarResposta({
                tipo: 'parabola',
                vertice: { x: tParada, y: s0 },
                por: { x: tParada + 2, y: s0 - 2 },
              }),
              diagnostico:
                'O instante está certo, mas a altura não: no vértice o carrinho está na posição ' +
                'MAIS DISTANTE que alcançou, e não na de partida.',
              diagnosticoTraducoes: {
                fr:
                  'L’instant est juste, mais pas la hauteur : au sommet le chariot est à la ' +
                  'position la PLUS LOINTAINE qu’il a atteinte, pas à celle du départ.',
                en:
                  'The instant is right but the height is not: at the vertex the cart is at the ' +
                  'FARTHEST position it reached, not at the starting one.',
              },
              passo: 1,
              conceito: 'laboratorio.movimento',
            },
          ],
          serializarResposta(alvo),
          comparar,
        ),
        dica: 'O vértice do gráfico é o instante em que ele para.',
        palco,
        cena: criarCenaDoCarrinho(s0, v0, a),
      };
    },

    analisar: (entrada) => (analisarRespostaGrafica(entrada) === null ? null : entrada),
    saoEquivalentes: comparar,
    formatar: (valor) => valor,
  };
}

/* ──────────────── desenhar v(t) para parar no alvo ──────────────── */

/**
 * «Desenhe a velocidade que faz o carrinho parar em cima do alvo.»
 *
 * A pergunta inverte o módulo inteiro: em vez de ler o movimento, o aluno o
 * PROJETA. E ela só se responde com a ideia que o curso quer: a distância
 * percorrida é a ÁREA sob v(t). Como v(t) é uma reta que cai de v₀ a zero, a
 * área é um triângulo — base T, altura v₀ —, e a conta é d = v₀T/2.
 *
 * Os números nascem de modo que v₀ caia na grade, senão a reta certa não seria
 * desenhável e o exercício seria impossível sem que nada acusasse.
 */
export function criarAtividadeDesenharVelocidade(): GeradorExercicio<string> {
  let ultimoPalco: PalcoGrafico | undefined;
  const comparar = comparadorDeFiguras(() => ultimoPalco);

  return {
    topicoId: 'laboratorio-desenhar-velocidade',
    formatoResposta: 'arraste os dois pontos da reta v(t)',
    formatoRespostaTraducoes: {
      fr: 'faites glisser les deux points de la droite v(t)',
      en: 'drag the two points of the line v(t)',
    },

    gerar(nivel: Nivel, rng: Rng): Exercicio<string> {
      /*
       * A reta tem de descer rápido: a correção aceita meio passo de folga na
       * inclinação, e com |a| ≤ 0,5 a reta HORIZONTAL — a armadilha de quem
       * não freia — contaria como certa. Por isso v₀ ≥ T, o que põe a
       * inclinação em 1 ou mais.
       */
      const tempo = rng.escolher(nivel === 'facil' ? [2, 3] : [2, 3, 4]);
      const v0 = rng.inteiro(tempo + 1, 6);
      // d = v₀T/2 — a área do triângulo sob v(t).
      const distancia = (v0 * tempo) / 2;
      const aceleracao = -v0 / tempo;

      const alvo: RespostaGrafica = {
        tipo: 'reta',
        de: { x: 0, y: v0 },
        ate: { x: tempo, y: 0 },
      };

      const palco: PalcoGrafico = {
        dominio: { xMin: 0, xMax: 6, yMin: -1, yMax: 8 },
        passoGrade: 1,
        alcas: [
          { id: 'a', rotulo: 'A', x: 1, y: 7 },
          { id: 'b', rotulo: 'B', x: 5, y: 7 },
        ],
        leitura: 'reta',
      };
      ultimoPalco = palco;

      return {
        id: `laboratorio-vt-${v0}-${tempo}-${rng.inteiro(0, 9999)}`,
        nivel,
        enunciado:
          `O carrinho sai da origem e tem de parar em cima do alvo, a ${distancia} m, ` +
          `exatamente em t = ${tempo} s. Desenhe v(t): o eixo horizontal é o tempo, o vertical ` +
          'é a velocidade.',
        traducoes: {
          fr: {
            enunciado:
              `Le chariot part de l’origine et doit s’arrêter sur la cible, à ${distancia} m, ` +
              `exactement à t = ${tempo} s. Tracez v(t) : l’axe horizontal est le temps, le ` +
              'vertical la vitesse.',
            dica: 'La distance est l’AIRE sous v(t) : ici un triangle de base T et de hauteur v₀.',
          },
          en: {
            enunciado:
              `The cart starts at the origin and must stop on the target, ${distancia} m away, ` +
              `exactly at t = ${tempo} s. Draw v(t): the horizontal axis is time, the vertical ` +
              'one is velocity.',
            dica: 'Distance is the AREA under v(t): here a triangle of base T and height v₀.',
          },
        },
        enunciadoTex: `d = \\int_0^{T} v(t)\\,dt = \\frac{v_0 T}{2}`,
        gabarito: serializarResposta(alvo),
        resolucao: {
          resultado: serializarResposta(alvo),
          passos: [
            {
              descricao: 'A distância percorrida é a área sob o gráfico da velocidade.',
              tex: `${distancia} = \\frac{v_0 \\cdot ${tempo}}{2}`,
            },
            {
              descricao: 'Daí sai a velocidade de partida.',
              tex: `v_0 = ${v0}\\ \\text{m/s}`,
            },
            {
              descricao: 'E ela tem de chegar a zero no instante pedido: a reta desce até o eixo.',
              tex: `a = ${DUAS_CASAS.formatar(aceleracao)}\\ \\text{m/s}^2`,
              nota: 'A inclinação do gráfico da velocidade É a aceleração.',
            },
          ],
        },
        conceitos: ['laboratorio.movimento'],
        armadilhas: semColisoes(
          [
            {
              resposta: serializarResposta({
                tipo: 'reta',
                de: { x: 0, y: distancia / tempo },
                ate: { x: tempo, y: 0 },
              }),
              diagnostico:
                'Essa velocidade inicial é a MÉDIA, e com ela a área do triângulo dá metade da ' +
                'distância. Para percorrer d freando até parar, é preciso sair com o dobro da ' +
                'média.',
              diagnosticoTraducoes: {
                fr:
                  'Cette vitesse initiale est la MOYENNE, et avec elle l’aire du triangle donne ' +
                  'la moitié de la distance. Pour parcourir d en freinant jusqu’à l’arrêt, il ' +
                  'faut partir au double de la moyenne.',
                en:
                  'That starting speed is the AVERAGE, and with it the triangle’s area is half ' +
                  'the distance. To cover d while braking to a stop you must set off at twice ' +
                  'the average.',
              },
              passo: 0,
              conceito: 'laboratorio.movimento',
            },
            {
              resposta: serializarResposta({
                tipo: 'reta',
                de: { x: 0, y: v0 },
                ate: { x: tempo, y: v0 },
              }),
              diagnostico:
                'Velocidade constante: assim o carrinho nunca para, e passa direto pelo alvo. ' +
                'A reta tem de CHEGAR ao eixo no instante pedido.',
              diagnosticoTraducoes: {
                fr:
                  'Vitesse constante : ainsi le chariot ne s’arrête jamais et dépasse la cible. ' +
                  'La droite doit ATTEINDRE l’axe à l’instant demandé.',
                en:
                  'Constant speed: that way the cart never stops and sails past the target. ' +
                  'The line must REACH the axis at the required instant.',
              },
              passo: 2,
              conceito: 'laboratorio.movimento',
            },
            {
              resposta: serializarResposta({
                tipo: 'reta',
                de: { x: 0, y: 0 },
                ate: { x: tempo, y: v0 },
              }),
              diagnostico:
                'Essa reta sobe: o carrinho acelera e termina mais rápido do que começou. Para ' +
                'parar, a velocidade tem de descer até zero.',
              diagnosticoTraducoes: {
                fr:
                  'Cette droite monte : le chariot accélère et finit plus vite qu’il n’a ' +
                  'commencé. Pour s’arrêter, la vitesse doit descendre jusqu’à zéro.',
                en:
                  'That line rises: the cart speeds up and ends faster than it started. To ' +
                  'stop, the velocity has to fall to zero.',
              },
              passo: 2,
              conceito: 'laboratorio.movimento',
            },
          ],
          serializarResposta(alvo),
          comparar,
        ),
        dica: 'A distância é a ÁREA sob v(t): um triângulo de base T e altura v₀.',
        palco,
        cena: criarCenaDoCarrinho(0, v0, aceleracao, distancia),
      };
    },

    analisar: (entrada) => (analisarRespostaGrafica(entrada) === null ? null : entrada),
    saoEquivalentes: comparar,
    formatar: (valor) => valor,
  };
}

/* ─────────────────────────── as forças ─────────────────────────── */

/**
 * «Arraste a terceira força até a resultante zerar.»
 *
 * Equilíbrio é soma de vetores igual a zero, e a soma é componente a
 * componente — não é «tamanhos que se cancelam». Arrastar a ponta da terceira
 * seta até o corpo parar é a maneira mais curta de ver isso: a flecha que
 * falta é exatamente a oposta da soma das duas que estão lá.
 *
 * As duas forças dadas saem da grade, então a resposta também cai nela.
 */
export function criarAtividadeForcas(): GeradorExercicio<string> {
  let ultimoPalco: PalcoGrafico | undefined;
  const comparar = comparadorDeFiguras(() => ultimoPalco);

  return {
    topicoId: 'laboratorio-forcas',
    formatoResposta: 'arraste a ponta da terceira força',
    formatoRespostaTraducoes: {
      fr: 'faites glisser le bout de la troisième force',
      en: 'drag the tip of the third force',
    },

    gerar(nivel: Nivel, rng: Rng): Exercicio<string> {
      const limite = nivel === 'facil' ? 3 : 4;
      const f1 = { x: rng.inteiro(1, limite), y: rng.inteiro(-limite, -1) };
      let f2 = { x: rng.inteiro(-limite, -1), y: rng.inteiro(1, limite) };

      /*
       * Duas recusas: soma nula deixaria a terceira força na origem, onde ela
       * se confunde com a própria soma; e soma com componentes de mesmo módulo
       * faria a armadilha dos eixos trocados cair sobre o gabarito (quando os
       * sinais são iguais) ou sobre a outra armadilha (quando são opostos).
       */
      const recusado = (): boolean =>
        (f1.x + f2.x === 0 && f1.y + f2.y === 0) ||
        Math.abs(f1.x + f2.x) === Math.abs(f1.y + f2.y);

      for (let tentativa = 0; tentativa < 30 && recusado(); tentativa++) {
        f2 = { x: rng.inteiro(-limite, -1), y: rng.inteiro(1, limite) };
      }

      const soma = { x: f1.x + f2.x, y: f1.y + f2.y };
      const f3 = { x: -soma.x, y: -soma.y };

      const alvo: RespostaGrafica = { tipo: 'ponto', ponto: f3 };

      const palco: PalcoGrafico = {
        dominio: { xMin: -9, xMax: 9, yMin: -9, yMax: 9 },
        passoGrade: 1,
        fixos: {
          segmentos: [
            { x1: 0, y1: 0, x2: f1.x, y2: f1.y, seta: true, rotulo: 'F₁' },
            { x1: 0, y1: 0, x2: f2.x, y2: f2.y, seta: true, rotulo: 'F₂' },
          ],
        },
        alcas: [{ id: 'f3', rotulo: 'ponta de F₃', x: 6, y: 6 }],
        leitura: 'ponto',
      };
      ultimoPalco = palco;

      const escrito = (p: { x: number; y: number }): string => `(${p.x}, ${p.y})`;

      return {
        id: `laboratorio-forcas-${f1.x}-${f1.y}-${f2.x}-${f2.y}-${rng.inteiro(0, 9999)}`,
        nivel,
        enunciado:
          `Duas forças já puxam o corpo: F₁ = ${escrito(f1)} e F₂ = ${escrito(f2)}. Arraste a ` +
          'ponta de F₃ até a resultante ficar nula.',
        traducoes: {
          fr: {
            enunciado:
              `Deux forces tirent déjà le corps : F₁ = ${escrito(f1)} et F₂ = ${escrito(f2)}. ` +
              'Amenez le bout de F₃ jusqu’à ce que la résultante s’annule.',
            dica: 'On additionne composante par composante ; la troisième est l’opposée de la somme.',
          },
          en: {
            enunciado:
              `Two forces already pull the body: F₁ = ${escrito(f1)} and F₂ = ${escrito(f2)}. ` +
              'Drag the tip of F₃ until the resultant vanishes.',
            dica: 'You add component by component; the third one is the opposite of the sum.',
          },
        },
        enunciadoTex: `\\vec{F_1} + \\vec{F_2} + \\vec{F_3} = \\vec{0}`,
        gabarito: serializarResposta(alvo),
        resolucao: {
          resultado: serializarResposta(alvo),
          passos: [
            {
              descricao: 'Somam-se as forças componente a componente, nunca os comprimentos.',
              tex: `\\vec{F_1} + \\vec{F_2} = ${escrito(soma)}`,
            },
            {
              descricao: 'Para a soma dar zero, a que falta é a OPOSTA dessa.',
              tex: `\\vec{F_3} = ${escrito(f3)}`,
              nota: 'Equilíbrio não é ausência de forças: é soma nula.',
            },
          ],
        },
        conceitos: ['laboratorio.movimento'],
        armadilhas: semColisoes(
          [
            {
              resposta: serializarResposta({ tipo: 'ponto', ponto: soma }),
              diagnostico:
                'Essa é a própria soma de F₁ e F₂, e somada a elas daria o dobro. A terceira ' +
                'força é a OPOSTA da soma.',
              diagnosticoTraducoes: {
                fr:
                  'C’est la somme même de F₁ et F₂ ; ajoutée à elles, elle donnerait le double. ' +
                  'La troisième force est l’OPPOSÉE de la somme.',
                en:
                  'That is the sum of F₁ and F₂ itself; added to them it would give twice as ' +
                  'much. The third force is the OPPOSITE of the sum.',
              },
              passo: 1,
              conceito: 'laboratorio.movimento',
            },
            {
              resposta: serializarResposta({
                tipo: 'ponto',
                ponto: { x: -(f1.x - f2.x), y: -(f1.y - f2.y) },
              }),
              diagnostico:
                'As duas forças foram subtraídas. Elas atuam JUNTAS sobre o corpo: o que as ' +
                'combina é a soma.',
              diagnosticoTraducoes: {
                fr:
                  'Les deux forces ont été soustraites. Elles agissent ENSEMBLE sur le corps : ' +
                  'ce qui les combine est la somme.',
                en:
                  'The two forces were subtracted. They act TOGETHER on the body: what ' +
                  'combines them is the sum.',
              },
              passo: 0,
              conceito: 'laboratorio.movimento',
            },
            {
              resposta: serializarResposta({ tipo: 'ponto', ponto: { x: -soma.y, y: -soma.x } }),
              diagnostico:
                'As componentes trocaram de eixo. O que está em x soma com o que está em x — ' +
                'os dois eixos não se misturam.',
              diagnosticoTraducoes: {
                fr:
                  'Les composantes ont changé d’axe. Ce qui est en x s’ajoute à ce qui est en ' +
                  'x — les deux axes ne se mélangent pas.',
                en:
                  'The components swapped axes. What is in x adds to what is in x — the two ' +
                  'axes do not mix.',
              },
              passo: 0,
              conceito: 'laboratorio.movimento',
            },
          ],
          serializarResposta(alvo),
          comparar,
        ),
        dica: 'Soma componente a componente; a que falta é a oposta da soma.',
        palco,
      };
    },

    analisar: (entrada) => (analisarRespostaGrafica(entrada) === null ? null : entrada),
    saoEquivalentes: comparar,
    formatar: (valor) => valor,
  };
}
