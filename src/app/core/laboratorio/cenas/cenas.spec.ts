import { describe, expect, it } from 'vitest';
import {
  criarCenaDaMola,
  criarCenaDoCarrinho,
  criarCenaDoLancamento,
} from '@core/laboratorio/cenas/cenas';
import {
  criarAtividadeCarrinho,
  criarAtividadeDesenharVelocidade,
  criarAtividadeForcas,
  criarAtividadeLancamento,
  criarAtividadeMola,
  criarAtividadeQualGrafico,
} from '@core/laboratorio/cenas/atividades-de-movimento';
import { corrigir, NIVEIS } from '@core/treino/models/treino.model';
import { criarRng } from '@core/treino/rng/rng';

/**
 * As cenas, pelo que a pureza de `estado(t)` promete.
 *
 * A promessa é esta: o instante não depende do caminho. Testá-la é o que
 * permite confiar que «arrastar até t = 2» e «tocar até t = 2» mostram a
 * mesma coisa — e é o que torna a cena testável sem relógio nenhum.
 */
describe('a cena que o aluno está tentando', () => {
  it('o lançamento remonta o voo com o ângulo digitado', () => {
    const exercicio = criarAtividadeLancamento().gerar('medio', criarRng(4));

    // Texto que não é ângulo não muda nada: a tela não pode piscar a cada tecla.
    expect(exercicio.cenaDaTentativa?.('')).toBeUndefined();
    expect(exercicio.cenaDaTentativa?.('abc')).toBeUndefined();

    const tentativa = exercicio.cenaDaTentativa?.('20');
    expect(tentativa).toBeDefined();
    expect(tentativa!.duracao).not.toBe(exercicio.cena!.duracao);
  });

  it('a mola põe dois corpos na tela quando há tentativa', () => {
    const exercicio = criarAtividadeMola().gerar('facil', criarRng(6));

    expect(exercicio.cena!.estado(0).corpos.length).toBe(1);
    expect(exercicio.cenaDaTentativa?.('3')!.estado(0).corpos.length).toBe(2);
  });
});

describe('as cenas de movimento', () => {
  it('o estado só depende de t', () => {
    const cena = criarCenaDoCarrinho(0, 10, -2);

    expect(cena.estado(2)).toEqual(cena.estado(2));
    expect(cena.estado(1)).not.toEqual(cena.estado(2));
  });

  it('o carrinho para quando a velocidade zera, e volta depois', () => {
    const cena = criarCenaDoCarrinho(0, 10, -2);
    const posicao = (t: number): number => cena.rastro!(t).x;

    // v = 10 − 2t zera em t = 5.
    expect(posicao(5)).toBeGreaterThan(posicao(4));
    expect(posicao(6)).toBeLessThan(posicao(5));
  });

  it('o lançamento sai do chão e volta ao chão', () => {
    const cena = criarCenaDoLancamento(12, 45);

    expect(cena.rastro!(0)).toEqual({ x: 0, y: 0 });
    expect(cena.rastro!(cena.duracao).y).toBeCloseTo(0, 6);
    expect(cena.rastro!(cena.duracao / 2).y).toBeGreaterThan(0);
  });

  it('a mola volta ao mesmo lugar depois de um período', () => {
    const cena = criarCenaDaMola(3, 2, 0);
    const periodo = Math.PI;

    expect(cena.rastro!(periodo).x).toBeCloseTo(cena.rastro!(0).x, 6);
    expect(cena.rastro!(periodo / 2).x).toBeCloseTo(-3, 6);
  });
});

describe('as atividades de movimento que se desenham', () => {
  const atividades = [
    ['qual gráfico', criarAtividadeQualGrafico()] as const,
    ['desenhar v(t)', criarAtividadeDesenharVelocidade()] as const,
    ['forças', criarAtividadeForcas()] as const,
  ];

  for (const [nome, atividade] of atividades) {
    it(`${nome}: tem palco, três armadilhas e o gabarito é aceito`, () => {
      for (const nivel of NIVEIS) {
        for (let semente = 1; semente <= 30; semente++) {
          const exercicio = atividade.gerar(nivel, criarRng(semente * 23));

          expect(exercicio.palco, exercicio.enunciado).toBeDefined();
          expect(exercicio.armadilhas.length, exercicio.enunciado).toBeGreaterThanOrEqual(3);
          expect(corrigir(atividade, exercicio, exercicio.gabarito).veredito).toBe('correto');
        }
      }
    });

    it(`${nome}: toda armadilha é diagnosticada`, () => {
      for (const nivel of NIVEIS) {
        const exercicio = atividade.gerar(nivel, criarRng(555));

        for (const armadilha of exercicio.armadilhas) {
          const validacao = corrigir(atividade, exercicio, armadilha.resposta);
          expect(validacao.veredito, exercicio.enunciado).toBe('incorreto');
          expect(validacao.diagnostico).toBeDefined();
        }
      }
    });
  }
});

describe('as atividades de movimento', () => {
  const atividades = [
    ['carrinho', criarAtividadeCarrinho()] as const,
    ['lançamento', criarAtividadeLancamento()] as const,
    ['mola', criarAtividadeMola()] as const,
  ];

  for (const [nome, atividade] of atividades) {
    it(`${nome}: tem cena, gabarito finito e as três línguas`, () => {
      for (const nivel of NIVEIS) {
        for (let semente = 1; semente <= 30; semente++) {
          const exercicio = atividade.gerar(nivel, criarRng(semente * 17));

          expect(exercicio.cena, exercicio.enunciado).toBeDefined();
          expect(exercicio.cena!.duracao).toBeGreaterThan(0);
          expect(Number.isFinite(exercicio.gabarito), exercicio.enunciado).toBe(true);
          expect(exercicio.traducoes?.fr?.enunciado).toBeTruthy();
          expect(exercicio.traducoes?.en?.enunciado).toBeTruthy();
        }
      }
    });

    it(`${nome}: aceita o gabarito como o próprio site o escreve`, () => {
      for (const nivel of NIVEIS) {
        const exercicio = atividade.gerar(nivel, criarRng(404));
        const escrito = atividade.formatar(exercicio.gabarito);

        expect(corrigir(atividade, exercicio, escrito).veredito, escrito).toBe('correto');
      }
    });

    it(`${nome}: cada armadilha é diagnosticada, e nenhuma é o gabarito`, () => {
      for (const nivel of NIVEIS) {
        for (let semente = 1; semente <= 20; semente++) {
          const exercicio = atividade.gerar(nivel, criarRng(semente * 7));

          for (const armadilha of exercicio.armadilhas) {
            expect(atividade.saoEquivalentes(armadilha.resposta, exercicio.gabarito)).toBe(false);

            const validacao = corrigir(atividade, exercicio, atividade.formatar(armadilha.resposta));
            expect(validacao.veredito, exercicio.enunciado).toBe('incorreto');
            expect(validacao.diagnostico).toBeDefined();
          }
        }
      }
    });
  }
});
