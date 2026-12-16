import {
  criarAtividadeCirculoTrigonometrico,
  criarAtividadeDeFParaFLinha,
  criarAtividadeEsbocoPorTracos,
  criarAtividadeCircunferencia,
  criarAtividadeFuncaoRacional,
  criarAtividadeLerCoordenadas,
  criarAtividadeLerOGrafico,
  criarAtividadeParabola,
  criarAtividadeParalelaPerpendicular,
  criarAtividadePontoMedio,
  criarAtividadePontos,
  criarAtividadeReta,
  criarAtividadeTangente,
  criarAtividadeTransformacoes,
  criarAtividadeZoom,
} from '@core/laboratorio/atividades/atividades';
import { encaixarNaGrade } from '@core/laboratorio/palco/palco';
import { analisarRespostaGrafica } from '@core/laboratorio/resposta-grafica/resposta-grafica';
import { NIVEIS, corrigir } from '@core/treino/models/treino.model';
import { criarRng } from '@core/treino/rng/rng';

/**
 * As atividades gráficas, pelo que pode dar errado nelas.
 *
 * O risco próprio delas não é a conta: é o gabarito cair FORA da grade. Se a
 * reta certa corta o eixo em 1/3 e a alça encaixa de meio em meio, o aluno
 * nunca chega lá, e o exercício é impossível sem que nada acuse.
 */
const atividades = [
  ['pontos', criarAtividadePontos()] as const,
  ['ler as coordenadas', criarAtividadeLerCoordenadas()] as const,
  ['ponto médio', criarAtividadePontoMedio()] as const,
  ['reta', criarAtividadeReta()] as const,
  ['paralela e perpendicular', criarAtividadeParalelaPerpendicular()] as const,
  ['parábola', criarAtividadeParabola()] as const,
  ['circunferência', criarAtividadeCircunferencia()] as const,
  ['transformações', criarAtividadeTransformacoes()] as const,
  ['função racional', criarAtividadeFuncaoRacional()] as const,
  ['ler o gráfico', criarAtividadeLerOGrafico()] as const,
  ['círculo trigonométrico', criarAtividadeCirculoTrigonometrico()] as const,
  ['tangente', criarAtividadeTangente()] as const,
  ['de f para f′', criarAtividadeDeFParaFLinha()] as const,
  ['zoom', criarAtividadeZoom()] as const,
  ['esboço por traços', criarAtividadeEsbocoPorTracos()] as const,
];

describe('as atividades do Laboratório', () => {
  for (const [nome, atividade] of atividades) {
    it(`${nome}: a mesma semente devolve o mesmo exercício`, () => {
      for (const nivel of NIVEIS) {
        const primeiro = atividade.gerar(nivel, criarRng(777));
        const segundo = atividade.gerar(nivel, criarRng(777));

        expect(primeiro.gabarito).toBe(segundo.gabarito);
        expect(primeiro.enunciado).toBe(segundo.enunciado);
      }
    });

    it(`${nome}: todo gabarito cai na grade do palco`, () => {
      const rng = criarRng(2026);

      for (const nivel of NIVEIS) {
        for (let i = 0; i < 120; i++) {
          const exercicio = atividade.gerar(nivel, rng);
          const palco = exercicio.palco!;
          const figura = analisarRespostaGrafica(exercicio.gabarito)!;

          expect(figura, exercicio.enunciado).not.toBeNull();

          const pontos =
            figura.tipo === 'ponto'
              ? [figura.ponto]
              : figura.tipo === 'reta'
                ? [figura.de, figura.ate]
                : figura.tipo === 'parabola'
                  ? [figura.vertice, figura.por]
                  : figura.tipo === 'circunferencia'
                    ? [figura.centro, { x: figura.centro.x + figura.raio, y: figura.centro.y }]
                    : figura.tipo === 'pontos'
                      ? figura.pontos
                      : // O ângulo não pousa na grade cartesiana: pousa de 15 em
                        // 15 graus na borda, e quem o confere é o teste do círculo.
                        [];

          for (const ponto of pontos) {
            expect(encaixarNaGrade(ponto.x, palco.passoGrade), exercicio.enunciado).toBeCloseTo(ponto.x, 6);
            expect(encaixarNaGrade(ponto.y, palco.passoGrade), exercicio.enunciado).toBeCloseTo(ponto.y, 6);
            expect(ponto.x).toBeGreaterThanOrEqual(palco.dominio.xMin);
            expect(ponto.x).toBeLessThanOrEqual(palco.dominio.xMax);
          }
        }
      }
    });

    it(`${nome}: tem palco, alças e enunciado nas três línguas`, () => {
      const exercicio = atividade.gerar('medio', criarRng(5));

      /*
       * Ou há alça para arrastar, ou há figura desenhada para ler. Um palco
       * sem as duas coisas é uma tela em branco com uma pergunta embaixo.
       */
      const palco = exercicio.palco!;
      const temFigura =
        (palco.fixos?.pontos?.length ?? 0) +
          (palco.fixos?.curvas?.length ?? 0) +
          (palco.fixos?.segmentos?.length ?? 0) >
        0;

      expect(palco.alcas.length > 0 || temFigura, exercicio.enunciado).toBe(true);
      expect(exercicio.traducoes?.fr?.enunciado).toBeTruthy();
      expect(exercicio.traducoes?.en?.enunciado).toBeTruthy();
      expect(exercicio.dica).toBeTruthy();
    });

    /*
     * Três é o piso do plano, e ele não é arbitrário: com uma armadilha só, o
     * exercício diagnostica um erro e trata todos os outros como «não é isso».
     * O número também protege contra o que é fácil não notar — uma armadilha
     * que, por coincidência de sorteio, cai sobre o gabarito ou sobre outra é
     * descartada por `semColisoes`, em silêncio. Este guarda é o que faz esse
     * silêncio virar falha.
     */
    it(`${nome}: oferece ao menos três armadilhas em todo sorteio`, () => {
      const rng = criarRng(99);

      for (const nivel of NIVEIS) {
        for (let i = 0; i < 80; i++) {
          const exercicio = atividade.gerar(nivel, rng);
          expect(exercicio.armadilhas.length, exercicio.enunciado).toBeGreaterThanOrEqual(3);
        }
      }
    });

    it(`${nome}: nenhuma armadilha coincide com o gabarito`, () => {
      const rng = criarRng(13);

      for (const nivel of NIVEIS) {
        for (let i = 0; i < 60; i++) {
          const exercicio = atividade.gerar(nivel, rng);
          for (const armadilha of exercicio.armadilhas) {
            expect(
              atividade.saoEquivalentes(exercicio.gabarito, armadilha.resposta),
              exercicio.enunciado,
            ).toBe(false);
          }
        }
      }
    });
  }

  it('o ponto certo é aceito, e o trocado é diagnosticado', () => {
    const atividade = criarAtividadePontos();
    const rng = criarRng(31);

    // Um caso com x ≠ y, para que a troca seja de fato outra resposta.
    let exercicio = atividade.gerar('medio', rng);
    while (exercicio.armadilhas.length === 0) {
      exercicio = atividade.gerar('medio', rng);
    }

    expect(corrigir(atividade, exercicio, exercicio.gabarito).veredito).toBe('correto');

    const trocado = corrigir(atividade, exercicio, exercicio.armadilhas[0]!.resposta);
    expect(trocado.veredito).toBe('incorreto');
    expect(trocado.diagnostico).toContain('trocados');
  });

  /** O coração da correção gráfica: a reta é a reta, não o par de alças. */
  it('na reta, dois pontos quaisquer dela valem', () => {
    const atividade = criarAtividadeReta();
    const exercicio = atividade.gerar('facil', criarRng(8));
    const certa = analisarRespostaGrafica(exercicio.gabarito)!;

    if (certa.tipo !== 'reta') {
      throw new Error('a atividade da reta deveria devolver uma reta');
    }

    const m = (certa.ate.y - certa.de.y) / (certa.ate.x - certa.de.x);
    const b = certa.de.y - m * certa.de.x;
    // Outros dois pontos da MESMA reta, ambos na grade.
    const outra = `reta(${-2},${-2 * m + b})(${3},${3 * m + b})`;

    expect(corrigir(atividade, exercicio, outra).veredito).toBe('correto');
  });
});
