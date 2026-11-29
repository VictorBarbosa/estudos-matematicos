import {
  LINHAS_TABELA,
  LinhaDaTabela,
  quadrosDaTabela,
} from '@shared/components/depurador/construtores/tabela-quadros';

/** ∫ x·e^(x/2) dx: u = x deriva até zerar em duas linhas. */
const LINHAS: readonly LinhaDaTabela[] = [
  { uTex: 'x', vTex: '2e^{x/2}' },
  { uTex: '1', vTex: '4e^{x/2}' },
];

const fmt = (valor: number): string => String(valor);

describe('quadrosDaTabela', () => {
  it('são dois quadros por linha da tabela, mais abertura e fecho', () => {
    expect(quadrosDaTabela(LINHAS, fmt).length).toBe(2 * 2 + 2);
  });

  it('toda linha apontada existe no pseudo-código', () => {
    const validas = new Set<number>(Object.values(LINHAS_TABELA));

    for (const quadro of quadrosDaTabela(LINHAS, fmt)) {
      expect(validas.has(quadro.linha)).toBe(true);
    }
  });

  /** O sinal alternando é onde quase todo erro de partes acontece. */
  it('o sinal alterna a partir do mais', () => {
    const sinais = quadrosDaTabela(LINHAS, fmt)
      .filter((quadro) => quadro.linha === LINHAS_TABELA.acumula)
      .map((quadro) => quadro.variaveis.find((v) => v.nome === 'sinal')!.valor);

    expect(sinais).toEqual(['+', '-']);
  });

  it('o resultado final traz todas as linhas, e a constante', () => {
    const quadros = quadrosDaTabela(LINHAS, fmt);
    const fim = quadros[quadros.length - 1]!;

    expect(fim.estado.parcialTex).toBe('x \\cdot 2e^{x/2} - 1 \\cdot 4e^{x/2}');
    expect(fim.tex).toContain('+ C');
  });

  it('o parcial só cresce, nunca encolhe', () => {
    const tamanhos = quadrosDaTabela(LINHAS, fmt).map(
      (quadro) => quadro.estado.parcialTex.length,
    );

    for (const [indice, tamanho] of tamanhos.entries()) {
      if (indice > 0) {
        expect(tamanho).toBeGreaterThanOrEqual(tamanhos[indice - 1]!);
      }
    }
  });

  it('sem linha nenhuma, o resultado é zero', () => {
    const quadros = quadrosDaTabela([], fmt);

    expect(quadros[quadros.length - 1]!.estado.parcialTex).toBe('0');
  });
});
