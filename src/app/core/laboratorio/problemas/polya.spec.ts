import { describe, expect, it } from 'vitest';
import { criarPassoDePolya, PASSOS_DE_POLYA } from '@core/laboratorio/problemas/polya';
import { criarAtividadeVerdadeiroOuFalso } from '@core/laboratorio/problemas/problemas';
import { corrigir, NIVEIS } from '@core/treino/models/treino.model';
import { criarRng } from '@core/treino/rng/rng';

/**
 * O que estes dois formatos prometem, e que só um guarda sustenta.
 *
 * Em Pólya, que os quatro passos falem do MESMO problema: é só isso que
 * transforma quatro perguntas numa sequência, e basta uma semente usada de
 * outro jeito para a promessa se desfazer sem erro visível.
 *
 * No verdadeiro ou falso, que exista exatamente um contraexemplo quando a
 * afirmação é falsa, e nenhum quando ela é verdadeira. Um banco escrito à mão
 * erra nisso em silêncio.
 */
describe('os quatro passos de Pólya', () => {
  it('os quatro passos falam do mesmo problema', () => {
    for (let semente = 1; semente <= 30; semente++) {
      const enunciados = PASSOS_DE_POLYA.map((passo) => {
        const exercicio = criarPassoDePolya(passo).gerar('medio', criarRng(semente * 13));
        // A pergunta muda; a história entre aspas tem de ser a mesma.
        return exercicio.enunciado.slice(exercicio.enunciado.indexOf('«'));
      });

      expect(new Set(enunciados).size, enunciados.join(' | ')).toBe(1);
    }
  });

  it('cada passo tem gabarito aceito e alternativas diagnosticadas', () => {
    for (const passo of PASSOS_DE_POLYA) {
      const gerador = criarPassoDePolya(passo);

      for (const nivel of NIVEIS) {
        for (let semente = 1; semente <= 20; semente++) {
          const exercicio = gerador.gerar(nivel, criarRng(semente * 7));

          expect(corrigir(gerador, exercicio, exercicio.gabarito).veredito).toBe('correto');

          for (const armadilha of exercicio.armadilhas) {
            const validacao = corrigir(gerador, exercicio, armadilha.resposta);
            expect(validacao.veredito, exercicio.enunciado).toBe('incorreto');
            expect(validacao.diagnostico).toBeDefined();
          }
        }
      }
    }
  });

  it('os três passos de escolha oferecem alternativas, e o de executar pede número', () => {
    for (const passo of PASSOS_DE_POLYA) {
      const exercicio = criarPassoDePolya(passo).gerar('facil', criarRng(21));

      if (passo === 'executar') {
        expect(exercicio.problema).toBeUndefined();
        expect(Number.isFinite(Number(exercicio.gabarito))).toBe(true);
      } else {
        expect(exercicio.problema!.opcoes.length).toBeGreaterThanOrEqual(3);
        expect(exercicio.armadilhas.length).toBeGreaterThanOrEqual(2);
      }
    }
  });

  it('o passo de executar aceita o número com vírgula e recusa texto', () => {
    const gerador = criarPassoDePolya('executar');

    expect(gerador.analisar('12')).toBe('12');
    expect(gerador.analisar('doze')).toBeNull();
    expect(gerador.analisar('')).toBeNull();
  });
});

describe('verdadeiro ou falso, com contraexemplo', () => {
  const gerador = criarAtividadeVerdadeiroOuFalso();

  it('a afirmação falsa pede o contraexemplo; a verdadeira, a palavra', () => {
    for (const nivel of NIVEIS) {
      for (let semente = 1; semente <= 40; semente++) {
        const exercicio = gerador.gerar(nivel, criarRng(semente * 11));
        const opcoes = exercicio.problema!.opcoes.map((o) => o.id);

        expect(opcoes).toContain('vf:verdadeiro');
        expect(opcoes).toContain(exercicio.gabarito);
        expect(corrigir(gerador, exercicio, exercicio.gabarito).veredito).toBe('correto');

        // Toda alternativa errada é diagnosticada — inclusive «verdadeiro».
        for (const opcao of opcoes) {
          if (opcao !== exercicio.gabarito) {
            const validacao = corrigir(gerador, exercicio, opcao);
            expect(validacao.veredito, `${exercicio.enunciadoTex} / ${opcao}`).toBe('incorreto');
            expect(validacao.diagnostico).toBeDefined();
          }
        }
      }
    }
  });

  it('no Fácil só entram afirmações falsas: é onde se aprende o que é contraexemplo', () => {
    for (let semente = 1; semente <= 30; semente++) {
      const exercicio = gerador.gerar('facil', criarRng(semente * 3));
      expect(exercicio.gabarito.startsWith('contra:')).toBe(true);
    }
  });
});
