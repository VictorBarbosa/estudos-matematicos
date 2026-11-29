import { Polinomio, integralNumerica } from '@core/math';
import {
  LINHAS_VARREDURA,
  limitesIguais,
  limitesQueDobram,
  quadrosDaVarredura,
} from '@shared/components/depurador/construtores/varredura-quadros';

const p = Polinomio.de(0, 0, 1); // x²
const f = (x: number): number => p.avaliar(x);
const fmt = (valor: number): string => String(Number(valor.toFixed(5)));

describe('quadrosDaVarredura', () => {
  it('são dois quadros por limite, mais a abertura e o fecho', () => {
    expect(quadrosDaVarredura(f, 0, limitesIguais(0, 3, 6), fmt).length).toBe(2 * 6 + 2);
  });

  it('toda linha apontada existe no pseudo-código', () => {
    const validas = new Set<number>(Object.values(LINHAS_VARREDURA));

    for (const quadro of quadrosDaVarredura(f, 0, limitesIguais(0, 3, 5), fmt)) {
      expect(validas.has(quadro.linha)).toBe(true);
    }
  });

  it('a área do fecho é a integral de verdade', () => {
    const quadros = quadrosDaVarredura(f, 0, limitesIguais(0, 3, 8), fmt);

    expect(quadros[quadros.length - 1]!.estado.area).toBeCloseTo(integralNumerica(f, 0, 3), 6);
  });

  it('a área só cresce, e só depois do x andar', () => {
    const quadros = quadrosDaVarredura(f, 0, limitesIguais(0, 3, 6), fmt);

    for (const [indice, quadro] of quadros.entries()) {
      if (indice > 0) {
        expect(quadro.estado.area).toBeGreaterThanOrEqual(quadros[indice - 1]!.estado.area);
      }
    }
  });

  it('os limites que dobram chegam longe depressa, para a integral imprópria', () => {
    expect(limitesQueDobram(1, 5)).toEqual([1, 2, 4, 8, 16]);
  });

  it('os limites iguais terminam exatamente no fim pedido', () => {
    const limites = limitesIguais(1, 4, 6);

    expect(limites[limites.length - 1]).toBeCloseTo(4, 12);
    expect(limites.length).toBe(6);
  });
});

describe('o acumulador próprio da varredura', () => {
  it('substitui a integral numérica sem mexer no resto do laço', () => {
    // Um acumulador que simplesmente conta: serve para medir o que não é área.
    const quadros = quadrosDaVarredura(f, 0, [1, 2, 3, 4], fmt, (_f, _de, ate) => ate * 10);
    const areas = quadros.map((quadro) => quadro.estado.area);

    expect(areas[areas.length - 1]).toBe(40);
    expect(new Set(areas)).toEqual(new Set([0, 10, 20, 30, 40]));
  });
});
