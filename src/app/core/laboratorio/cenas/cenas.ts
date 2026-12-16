import { GRAVIDADE, posicao, type Lancamento } from '@core/math/fisica/cinematica/cinematica';
import type { DominioPlot, SegmentoPlot } from '@shared/components/math-plot/models/math-plot.model';

/**
 * O módulo Movimento do Laboratório: a equação virando movimento.
 *
 * ## A regra que mantém isto honesto
 *
 * **A cena é uma função do tempo.** `estado(t)` é TypeScript puro, sem Angular
 * e sem relógio: dado t, devolve onde estão os corpos e o que os mostradores
 * marcam. Quem toca, pausa e rebobina é o componente.
 *
 * Isso não é organização por organização. Um motor de corpos rígidos — Rapier,
 * Matter.js — resolveria contato e vínculo com o próprio integrador, e o aluno
 * veria o movimento sem ver a equação; aqui o princípio do site é o contrário,
 * «resolver é devolver a demonstração». Com `estado(t)` puro, parar num
 * instante, voltar e testar com uma asserção saem de graça, e o instante 2,5 é
 * o mesmo tendo-se chegado nele correndo ou saltando.
 *
 * Nenhuma dependência nova: as três cenas têm solução fechada, e a física já
 * está em `core/math/fisica`.
 */

/** Um corpo desenhado na cena, no instante pedido. */
export interface CorpoNaCena {
  readonly x: number;
  readonly y: number;
  readonly rotulo?: string;
}

/** Um mostrador: o nome é símbolo, o valor já vem formatado. */
export interface LeituraDaCena {
  readonly nome: string;
  readonly valor: string;
}

/** O instante: onde tudo está, e o que os mostradores marcam. */
export interface EstadoDaCena {
  readonly corpos: readonly CorpoNaCena[];
  readonly leituras: readonly LeituraDaCena[];
  /** Setas: velocidade, força, o que a cena quiser mostrar. */
  readonly setas?: readonly SegmentoPlot[];
}

export interface CenaDeMovimento {
  readonly dominio: DominioPlot;
  /** Em segundos. */
  readonly duracao: number;
  /** De quanto em quanto o controle de tempo anda. */
  readonly passo: number;
  /** O caminho percorrido, para o olho ver por onde o corpo passou. */
  rastro?(t: number): { readonly x: number; readonly y: number };
  estado(t: number): EstadoDaCena;
}

/** Número curto, com vírgula brasileira — os mostradores são para ler. */
function escrever(valor: number, casas = 1): string {
  return Number(valor.toFixed(casas)).toLocaleString('pt-BR', { maximumFractionDigits: casas });
}

/* ───────────────────────── o carrinho na reta ───────────────────────── */

/**
 * s(t) = s₀ + v₀t + at²/2, com os três mostradores andando junto.
 *
 * É a cena em que a derivada deixa de ser regra e vira velocidade: v muda de
 * sinal no instante em que o carrinho para, e a partir dali s começa a
 * diminuir. Ver as duas coisas acontecerem ao mesmo tempo é o exercício.
 */
export function criarCenaDoCarrinho(
  s0: number,
  v0: number,
  a: number,
  alvo?: number,
): CenaDeMovimento {
  const s = (t: number): number => s0 + v0 * t + (a * t * t) / 2;
  const v = (t: number): number => v0 + a * t;

  // Vai até um pouco depois da parada, para que a volta apareça.
  const duracao = a === 0 ? 6 : Math.min(10, Math.max(4, (-v0 / a) * 2));

  return {
    dominio: { xMin: -2, xMax: 14, yMin: -3, yMax: 3 },
    duracao,
    passo: 0.1,
    estado(t: number): EstadoDaCena {
      const x = s(t);

      return {
        corpos:
          alvo === undefined
            ? [{ x, y: 0, rotulo: '' }]
            : // O alvo fica desenhado o tempo todo: é contra ele que o aluno
              // compara a parada.
              [
                { x, y: 0, rotulo: '' },
                { x: alvo, y: 0, rotulo: 'alvo' },
              ],
        leituras: [
          { nome: 't', valor: `${escrever(t)} s` },
          { nome: 's', valor: `${escrever(x)} m` },
          { nome: 'v', valor: `${escrever(v(t))} m/s` },
          { nome: 'a', valor: `${escrever(a)} m/s²` },
        ],
        // A seta da velocidade: o comprimento é o módulo, o lado é o sinal.
        setas: [{ x1: x, y1: 0, x2: x + v(t) / 2, y2: 0, seta: true, cor: 'acento' }],
      };
    },
    rastro(t: number) {
      return { x: s(t), y: 0 };
    },
  };
}

/* ───────────────────────── o lançamento ───────────────────────── */

/**
 * O lançamento oblíquo, com a parábola aparecendo atrás do corpo.
 *
 * Usa `posicao` de `core/math/fisica/cinematica` — a mesma função que os
 * exercícios de lançamento já usam. Se a física mudar ali, muda aqui, e não há
 * duas versões da mesma conta para envelhecerem em desacordo.
 */
export function criarCenaDoLancamento(
  velocidadeInicial: number,
  anguloGraus: number,
  alvo?: number,
): CenaDeMovimento {
  const lancamento: Lancamento = {
    velocidadeInicial,
    anguloGraus,
    alturaInicial: 0,
    gravidade: GRAVIDADE,
  };

  const radianos = (anguloGraus * Math.PI) / 180;
  const vy = velocidadeInicial * Math.sin(radianos);
  const vx = velocidadeInicial * Math.cos(radianos);
  const tempoDeVoo = (2 * vy) / GRAVIDADE;
  const alcance = vx * tempoDeVoo;
  const alturaMaxima = (vy * vy) / (2 * GRAVIDADE);

  return {
    dominio: {
      xMin: -1,
      // O alvo precisa caber na tela mesmo quando o tiro passa longe dele:
      // é vendo os dois juntos que o aluno sabe para onde corrigir.
      xMax: Math.max(Math.ceil(alcance), Math.ceil(alvo ?? 0)) + 2,
      yMin: -1,
      yMax: Math.ceil(alturaMaxima) + 2,
    },
    duracao: tempoDeVoo,
    passo: Math.max(0.05, Number((tempoDeVoo / 40).toFixed(2))),
    estado(t: number): EstadoDaCena {
      const onde = posicao(lancamento, t);

      return {
        corpos:
          alvo === undefined
            ? [{ x: onde.x, y: Math.max(0, onde.y) }]
            : [
                { x: onde.x, y: Math.max(0, onde.y) },
                { x: alvo, y: 0, rotulo: 'alvo' },
              ],
        leituras: [
          { nome: 't', valor: `${escrever(t, 2)} s` },
          { nome: 'x', valor: `${escrever(onde.x)} m` },
          { nome: 'y', valor: `${escrever(Math.max(0, onde.y))} m` },
          { nome: 'vᵧ', valor: `${escrever(vy - GRAVIDADE * t)} m/s` },
        ],
        setas: [
          {
            x1: onde.x,
            y1: Math.max(0, onde.y),
            x2: onde.x + vx / 4,
            y2: Math.max(0, onde.y) + (vy - GRAVIDADE * t) / 4,
            seta: true,
            cor: 'acento',
          },
        ],
      };
    },
    rastro(t: number) {
      const onde = posicao(lancamento, t);
      return { x: onde.x, y: Math.max(0, onde.y) };
    },
  };
}

/* ───────────────────────── a mola ───────────────────────── */

/**
 * x(t) = A·cos(ωt + φ): amplitude, período e fase, vistos em movimento.
 *
 * O corpo anda na horizontal e o mostrador conta o tempo; a amplitude se lê na
 * distância máxima, e o período, no tempo entre duas passagens pelo mesmo lado.
 */
export function criarCenaDaMola(
  amplitude: number,
  omega: number,
  fase: number,
  candidato?: { readonly amplitude: number; readonly omega: number; readonly fase: number },
): CenaDeMovimento {
  const x = (t: number): number => amplitude * Math.cos(omega * t + fase);
  const v = (t: number): number => -amplitude * omega * Math.sin(omega * t + fase);
  const periodo = (2 * Math.PI) / omega;

  const xCandidato = (t: number): number =>
    candidato === undefined
      ? 0
      : candidato.amplitude * Math.cos(candidato.omega * t + candidato.fase);

  const alcanceDaTela = Math.max(amplitude, candidato?.amplitude ?? 0) + 1;

  return {
    dominio: { xMin: -alcanceDaTela, xMax: alcanceDaTela, yMin: -2, yMax: 2 },
    duracao: Number((2 * periodo).toFixed(2)),
    passo: 0.05,
    estado(t: number): EstadoDaCena {
      const onde = x(t);

      return {
        /*
         * O corpo do enunciado em cima, o da tentativa embaixo. Casar A, ω e φ
         * é ver os dois andarem juntos — número nenhum diz isso tão depressa.
         */
        corpos:
          candidato === undefined
            ? [{ x: onde, y: 0 }]
            : [
                { x: onde, y: 0.5, rotulo: 'dado' },
                { x: xCandidato(t), y: -0.5, rotulo: 'seu' },
              ],
        leituras: [
          { nome: 't', valor: `${escrever(t, 2)} s` },
          { nome: 'x', valor: `${escrever(onde, 2)} m` },
          { nome: 'v', valor: `${escrever(v(t), 2)} m/s` },
        ],
        // A mola, desenhada como o segmento que liga a parede ao corpo.
        setas:
          candidato === undefined
            ? [{ x1: -alcanceDaTela, y1: 0, x2: onde, y2: 0, tracejado: true }]
            : [
                { x1: -alcanceDaTela, y1: 0.5, x2: onde, y2: 0.5, tracejado: true },
                {
                  x1: -alcanceDaTela,
                  y1: -0.5,
                  x2: xCandidato(t),
                  y2: -0.5,
                  tracejado: true,
                  cor: 'acento',
                },
              ],
      };
    },
    rastro(t: number) {
      // Com dois corpos na tela, o rastro acompanha o do enunciado.
      return { x: x(t), y: candidato === undefined ? 0 : 0.5 };
    },
  };
}
