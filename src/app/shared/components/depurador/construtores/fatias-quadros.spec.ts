import {
  LINHAS_FATIAS,
  cortesEntre,
  quadrosDasFatias,
} from '@shared/components/depurador/construtores/fatias-quadros';

const fmt = (valor: number): string => String(Number(valor.toFixed(4)));

describe('quadrosDasFatias', () => {
  it('são dois quadros por corte, mais o fecho', () => {
    expect(quadrosDasFatias((y) => y * y, cortesEntre(-2, 2, 5), 'y', fmt).length).toBe(2 * 5 + 1);
  });

  it('toda linha apontada existe no pseudo-código', () => {
    const validas = new Set<number>(Object.values(LINHAS_FATIAS));

    for (const quadro of quadrosDasFatias((y) => y, cortesEntre(0, 1, 4), 'y', fmt)) {
      expect(validas.has(quadro.linha)).toBe(true);
    }
  });

  it('os cortes cobrem o intervalo de ponta a ponta', () => {
    const cortes = cortesEntre(-3, 3, 7);

    expect(cortes[0]).toBe(-3);
    expect(cortes[cortes.length - 1]).toBe(3);
    expect(cortes.length).toBe(7);
  });

  /** O corte medido tem de ser o corte mostrado — é o erro que ninguém veria. */
  it('o valor de cada quadro é a medida do corte daquele quadro', () => {
    for (const quadro of quadrosDasFatias((y) => 2 * y + 1, cortesEntre(0, 4, 5), 'y', fmt)) {
      expect(quadro.estado.valor).toBeCloseTo(2 * quadro.estado.corte + 1, 9);
    }
  });

  it('um corte só não quebra o laço', () => {
    expect(cortesEntre(2, 5, 1)).toEqual([2]);
    expect(quadrosDasFatias((y) => y, [2], 'y', fmt).length).toBe(3);
  });
});
