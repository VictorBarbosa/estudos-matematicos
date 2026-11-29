import { Polinomio, quocienteDeNewton } from '@core/math';
import {
  LINHAS_SECANTE,
  quadrosDaSecante,
} from '@shared/components/depurador/construtores/secante-quadros';

const p = Polinomio.de(0, 0, 1); // x²
const f = (x: number): number => p.avaliar(x);
const fmt = (valor: number): string => String(Number(valor.toFixed(6)));

describe('quadrosDaSecante', () => {
  it('toda linha apontada existe no pseudo-código', () => {
    const validas = new Set<number>(Object.values(LINHAS_SECANTE));

    for (const quadro of quadrosDaSecante(f, 1, 2, 6, fmt)) {
      expect(validas.has(quadro.linha)).toBe(true);
    }
  });

  it('o h encolhe pela metade a cada volta', () => {
    const quadros = quadrosDaSecante(f, 1, 2, 5, fmt);
    const hs = [...new Set(quadros.map((quadro) => quadro.estado.h))].sort((a, b) => b - a);

    expect(hs).toEqual([2, 1, 0.5, 0.25, 0.125]);
  });

  it('o último m é o quociente de Newton com o menor h', () => {
    const quadros = quadrosDaSecante(f, 1, 2, 7, fmt);
    const ultimo = quadros[quadros.length - 1]!;
    const menorH = Math.min(...quadros.map((quadro) => quadro.estado.h));

    expect(ultimo.estado.m).toBeCloseTo(quocienteDeNewton(f, 1, menorH), 12);
  });

  /** A trava que prova que a animação converge de verdade, e não só encolhe. */
  it('a distância até a derivada exata cai a cada volta', () => {
    const exata = p.derivar().avaliar(1);
    const erros = quadrosDaSecante(f, 1, 2, 8, fmt)
      .filter((quadro) => quadro.linha === LINHAS_SECANTE.inclinacao)
      .map((quadro) => Math.abs(quadro.estado.m - exata));

    for (const [indice, erro] of erros.entries()) {
      if (indice > 0) {
        expect(erro).toBeLessThan(erros[indice - 1]!);
      }
    }
  });

  it('o fecho não promete um último termo: ele aponta para a derivada', () => {
    const quadros = quadrosDaSecante(f, 1, 2, 4, fmt);

    expect(quadros[quadros.length - 1]!.tex).toContain('\\longrightarrow');
  });
});
