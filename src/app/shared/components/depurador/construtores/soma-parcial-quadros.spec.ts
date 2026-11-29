import {
  LINHAS_SOMA_PARCIAL,
  quadrosDaSomaParcial,
} from '@shared/components/depurador/construtores/soma-parcial-quadros';

const fmt = (valor: number): string => String(Number(valor.toFixed(8)));
/** A geométrica de razão 1/2: soma 2, e todo livro usa como primeiro exemplo. */
const geometrica = (n: number): number => 2 ** -(n - 1);

describe('quadrosDaSomaParcial', () => {
  it('são dois quadros por termo, mais abertura e fecho', () => {
    expect(quadrosDaSomaParcial(geometrica, 1, 8, fmt).length).toBe(2 * 8 + 2);
  });

  it('toda linha apontada existe no pseudo-código', () => {
    const validas = new Set<number>(Object.values(LINHAS_SOMA_PARCIAL));

    for (const quadro of quadrosDaSomaParcial(geometrica, 1, 6, fmt)) {
      expect(validas.has(quadro.linha)).toBe(true);
    }
  });

  it('a soma parcial se acomoda no valor da série convergente', () => {
    const quadros = quadrosDaSomaParcial(geometrica, 1, 20, fmt);

    expect(quadros[quadros.length - 1]!.estado.soma).toBeCloseTo(2, 5);
  });

  it('a série harmônica não se acomoda: a soma segue subindo', () => {
    const quadros = quadrosDaSomaParcial((n) => 1 / n, 1, 30, fmt);
    const somas = quadros.map((quadro) => quadro.estado.soma);

    expect(somas[somas.length - 1]).toBeGreaterThan(3.9);
    for (const [indice, soma] of somas.entries()) {
      if (indice > 0) {
        expect(soma).toBeGreaterThanOrEqual(somas[indice - 1]!);
      }
    }
  });

  it('o fecho aponta para o limite, porque a série não tem última volta', () => {
    const quadros = quadrosDaSomaParcial(geometrica, 1, 5, fmt);

    expect(quadros[quadros.length - 1]!.tex).toContain('\\longrightarrow');
  });
});
