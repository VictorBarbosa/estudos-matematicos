import { describe, expect, it } from 'vitest';
import { criarProblema, type FormatoDeProblema } from '@core/laboratorio/problemas/problemas';
import { corrigir, NIVEIS, type GeradorExercicio } from '@core/treino/models/treino.model';
import { criarRng } from '@core/treino/rng/rng';
import { geradorEquacao1 } from '@features/algebra/equacao-primeiro-grau/equacao-primeiro-grau.gerador';
import { geradorEquacao2 } from '@features/algebra/equacao-segundo-grau/equacao-segundo-grau.gerador';
import { geradorFracoesAlgebricas } from '@features/algebra/fracoes-algebricas/fracoes-algebricas.gerador';

/**
 * O guarda do que está LIGADO na tela do Laboratório.
 *
 * `criarProblema` desiste quando o sorteio não serve — resolução curta demais,
 * passo sem expressão, armadilha sem conceito — e, esgotadas as tentativas,
 * ele levanta erro em vez de mostrar um problema capenga. Isso é certo, e é
 * justamente por isso que cada par (base, formato) precisa ser conferido aqui:
 * o lugar de descobrir que uma base não serve é este, não a tela de quem
 * estuda. Medido antes de escolher as bases: «operações fundamentais» não
 * serve a «complete o passo», porque no Fácil a conta tem um passo só.
 */
const LIGADOS: readonly (readonly [string, GeradorExercicio<never>, FormatoDeProblema])[] = [
  ['completar', geradorEquacao1 as never, 'complete-o-passo'],
  ['erro', geradorEquacao2 as never, 'ache-o-erro'],
  ['regra', geradorFracoesAlgebricas as never, 'qual-regra'],
  ['equacao', geradorEquacao1 as never, 'monte-a-equacao'],
];

describe('as atividades da ala «Resolver problemas»', () => {
  for (const [nome, base, formato] of LIGADOS) {
    describe(nome, () => {
      const gerador = criarProblema(base, formato);

      it('gera em todos os níveis, com muitas sementes', () => {
        for (const nivel of NIVEIS) {
          for (let semente = 1; semente <= 40; semente++) {
            const exercicio = gerador.gerar(nivel, criarRng(semente * 31));

            expect(exercicio.problema?.formato).toBe(formato);
            expect(exercicio.problema!.opcoes.length).toBeGreaterThanOrEqual(3);
            expect(exercicio.problema!.opcoes.map((o) => o.id)).toContain(exercicio.gabarito);
          }
        }
      });

      it('o gabarito é aceito e as demais opções, não', () => {
        for (const nivel of NIVEIS) {
          const exercicio = gerador.gerar(nivel, criarRng(97));

          expect(corrigir(gerador, exercicio, exercicio.gabarito).veredito).toBe('correto');

          for (const opcao of exercicio.problema!.opcoes) {
            if (opcao.id !== exercicio.gabarito) {
              expect(corrigir(gerador, exercicio, opcao.id).veredito).toBe('incorreto');
            }
          }
        }
      });

      it('fala as três línguas', () => {
        const exercicio = gerador.gerar('medio', criarRng(13));

        expect(exercicio.traducoes?.fr?.enunciado).toBeTruthy();
        expect(exercicio.traducoes?.en?.enunciado).toBeTruthy();
        expect(exercicio.traducoes?.fr?.enunciado).not.toBe(exercicio.enunciado);
      });
    });
  }
});
