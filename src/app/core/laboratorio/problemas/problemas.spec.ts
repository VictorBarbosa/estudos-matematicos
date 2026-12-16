import { describe, expect, it } from 'vitest';
import { criarProblema, estragar } from '@core/laboratorio/problemas/problemas';
import { TITULO_DO_CONCEITO } from '@core/teoria/registro-teorias/registro-teorias';
import {
  corrigir,
  NIVEIS,
  type Exercicio,
  type GeradorExercicio,
  type Nivel,
} from '@core/treino/models/treino.model';
import { criarRng, type Rng } from '@core/treino/rng/rng';

/**
 * O guarda da ala «Resolver problemas».
 *
 * O que ele protege é a honestidade do formato: a opção certa tem de ser a
 * expressão que o motor de fato escreveu, o erro plantado tem de estar no
 * passo que o gabarito acusa, e nenhuma alternativa pode repetir outra — duas
 * opções iguais na tela entregam que nenhuma das duas é a certa.
 */

/** Uma base sintética: resolução longa, armadilhas com conceito de verdade. */
function baseDeTeste(): GeradorExercicio<number> {
  return {
    topicoId: 'teste',
    formatoResposta: 'ex.: 12',
    gerar(nivel: Nivel, rng: Rng): Exercicio<number> {
      const a = rng.inteiro(10, 40);
      const b = rng.inteiro(2, 9);

      return {
        id: `teste-${a}-${b}`,
        nivel,
        enunciado: `Resolva ${a}x + ${b} = 0.`,
        traducoes: {
          fr: { enunciado: `Résolvez ${a}x + ${b} = 0.` },
          en: { enunciado: `Solve ${a}x + ${b} = 0.` },
        },
        enunciadoTex: `${a}x + ${b} = 0`,
        gabarito: -b / a,
        resolucao: {
          resultado: -b / a,
          passos: [
            { descricao: 'A equação, como ela aparece.', tex: `${a}x + ${b} = 0` },
            { descricao: 'Passe o termo livre para o outro lado.', tex: `${a}x = -${b}` },
            { descricao: 'Divida os dois lados.', tex: `x = -\\frac{${b}}{${a}}` },
          ],
        },
        conceitos: ['afim.raiz'],
        armadilhas: [
          {
            resposta: b / a,
            diagnostico: 'O sinal ficou para trás.',
            passo: 1,
            conceito: 'afim.raiz',
          },
          {
            resposta: -a / b,
            diagnostico: 'A divisão saiu de cabeça para baixo.',
            passo: 2,
            conceito: 'afim.coeficientes',
          },
        ],
      };
    },
    analisar: (entrada) => (entrada.trim() === '' ? null : Number(entrada.replace(',', '.'))),
    saoEquivalentes: (x, y) => Math.abs(x - y) < 1e-9,
    formatar: (valor) => valor.toFixed(3),
  };
}

describe('estragar', () => {
  it('nunca devolve a própria expressão, e nunca repete', () => {
    const rng = criarRng(7);
    const tex = '12x + 34 = 0';
    const erradas = estragar(tex, rng, 4);

    expect(erradas.length).toBe(4);
    const textos = erradas.map((e) => e.tex);
    expect(new Set(textos).size).toBe(textos.length);
    expect(textos).not.toContain(tex);
  });

  it('desiste quando não há sinal nem número para mexer', () => {
    expect(estragar('x = y', criarRng(3), 3)).toEqual([]);
  });
});

describe('complete o passo', () => {
  const gerador = criarProblema(baseDeTeste(), 'complete-o-passo');

  it('esconde exatamente uma linha, e a opção certa é a que estava lá', () => {
    for (let semente = 1; semente <= 40; semente++) {
      const exercicio = gerador.gerar('medio', criarRng(semente));
      const problema = exercicio.problema!;

      const lacunas = problema.passos.filter((passo) => passo.lacuna === true);
      expect(lacunas.length).toBe(1);
      expect(lacunas[0]!.tex).toBe('');

      const certa = problema.opcoes.find((opcao) => opcao.id === exercicio.gabarito)!;
      const original = exercicio.resolucao.passos[lacunas[0]!.numero - 1]!;
      expect(certa.tex).toBe(original.tex.trim());
    }
  });

  it('não oferece duas alternativas iguais', () => {
    for (const nivel of NIVEIS) {
      for (let semente = 1; semente <= 20; semente++) {
        const problema = gerador.gerar(nivel, criarRng(semente)).problema!;
        const textos = problema.opcoes.map((opcao) => opcao.tex);
        expect(new Set(textos).size).toBe(textos.length);
      }
    }
  });

  it('toda alternativa errada tem armadilha com diagnóstico', () => {
    const exercicio = gerador.gerar('dificil', criarRng(11));
    const erradas = exercicio.problema!.opcoes.filter((o) => o.id !== exercicio.gabarito);

    for (const errada of erradas) {
      const validacao = corrigir(gerador, exercicio, errada.id);
      expect(validacao.veredito).toBe('incorreto');
      expect(validacao.diagnostico).toBeDefined();
    }
  });
});

describe('ache o erro', () => {
  const gerador = criarProblema(baseDeTeste(), 'ache-o-erro');

  it('estraga o passo que o gabarito acusa, e só ele', () => {
    for (let semente = 1; semente <= 40; semente++) {
      const exercicio = gerador.gerar('extremo', criarRng(semente));
      const acusado = Number(exercicio.gabarito.split(':')[1]);

      exercicio.problema!.passos.forEach((passo, i) => {
        const original = exercicio.resolucao.passos[i]!.tex.trim();
        if (passo.numero === acusado) {
          expect(passo.tex).not.toBe(original);
        } else {
          expect(passo.tex).toBe(original);
        }
      });
    }
  });

  it('nunca acusa o primeiro passo, que só repete o enunciado', () => {
    for (const nivel of NIVEIS) {
      for (let semente = 1; semente <= 20; semente++) {
        const exercicio = gerador.gerar(nivel, criarRng(semente));
        expect(exercicio.gabarito).not.toBe('passo:1');
        expect(corrigir(gerador, exercicio, 'passo:1').diagnostico).toContain('enunciado');
      }
    }
  });

  it('oferece uma opção por passo', () => {
    const exercicio = gerador.gerar('facil', criarRng(5));
    expect(exercicio.problema!.opcoes.length).toBe(exercicio.problema!.passos.length);
  });
});

describe('que regra você violou', () => {
  const gerador = criarProblema(baseDeTeste(), 'qual-regra');

  it('o gabarito é um conceito que existe, e as opções são distintas', () => {
    for (let semente = 1; semente <= 40; semente++) {
      const exercicio = gerador.gerar('dificil', criarRng(semente));
      const id = exercicio.gabarito.slice('regra:'.length);

      expect(TITULO_DO_CONCEITO[id]).toBeDefined();
      const ids = exercicio.problema!.opcoes.map((o) => o.id);
      expect(new Set(ids).size).toBe(ids.length);
      expect(ids.length).toBeGreaterThanOrEqual(3);
      expect(ids).toContain(exercicio.gabarito);
    }
  });

  it('o enunciado mostra a resposta errada do colega', () => {
    const exercicio = gerador.gerar('medio', criarRng(2));
    expect(exercicio.enunciado).toMatch(/respondeu -?\d/);
  });
});

describe('a resposta', () => {
  const gerador = criarProblema(baseDeTeste(), 'ache-o-erro');

  it('aceita o texto canônico e o número solto', () => {
    expect(gerador.analisar('passo:2')).toBe('passo:2');
    expect(gerador.analisar(' PASSO:2 ')).toBe('passo:2');
    expect(gerador.analisar('2')).toBe('passo:2');
    expect(gerador.analisar('talvez o dois')).toBeNull();
    expect(gerador.analisar('')).toBeNull();
  });

  it('o acerto é acerto', () => {
    const exercicio = gerador.gerar('facil', criarRng(9));
    expect(corrigir(gerador, exercicio, exercicio.gabarito).veredito).toBe('correto');
  });

  it('a mesma semente dá o mesmo problema', () => {
    const um = gerador.gerar('dificil', criarRng(123));
    const outro = gerador.gerar('dificil', criarRng(123));
    expect(JSON.stringify(outro)).toBe(JSON.stringify(um));
  });
});
