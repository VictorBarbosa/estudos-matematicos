import { TipoSoma, somaDeRiemann } from '@core/math';
import {
  LINHAS_RIEMANN,
  quadrosDeRiemann,
} from '@shared/components/depurador/construtores/riemann-quadros';

const f = (x: number): number => x * x;
const fmt = (valor: number): string => String(Number(valor.toFixed(5)));
const montar = (n: number, tipo: TipoSoma = 'esquerda') =>
  quadrosDeRiemann(f, 0, 2, n, tipo, fmt);

describe('quadrosDeRiemann', () => {
  it('são dois quadros de abertura, três por retângulo e um de fecho', () => {
    expect(montar(5).length).toBe(3 * 5 + 3);
  });

  /**
   * A trava que importa: se a animação e o indicador «Soma aproximada» da tela
   * divergirem, ninguém percebe — os dois parecem plausíveis.
   */
  it('o S do último quadro é a soma de Riemann de verdade', () => {
    for (const tipo of ['esquerda', 'direita', 'ponto-medio'] as const) {
      for (const n of [1, 4, 9]) {
        const quadros = montar(n, tipo);
        const ultimo = quadros[quadros.length - 1]!;

        expect(ultimo.estado.soma, `${tipo}/${n}`).toBeCloseTo(somaDeRiemann(f, 0, 2, n, tipo), 9);
      }
    }
  });

  /** O trapézio não tem retângulo para somar um a um: anda pelo ponto médio. */
  it('no trapézio, o passo a passo percorre a soma do ponto médio', () => {
    const quadros = montar(6, 'trapezio');
    const ultimo = quadros[quadros.length - 1]!;

    expect(ultimo.estado.soma).toBeCloseTo(somaDeRiemann(f, 0, 2, 6, 'ponto-medio'), 9);
  });

  it('toda linha apontada existe no pseudo-código', () => {
    const validas = new Set<number>(Object.values(LINHAS_RIEMANN));

    for (const quadro of montar(7)) {
      expect(validas.has(quadro.linha)).toBe(true);
    }
  });

  it('os retângulos entram um a um, sem repetir e sem voltar', () => {
    const quantidades = montar(6).map((quadro) => quadro.estado.feitos.length);

    for (const [indice, quantos] of quantidades.entries()) {
      if (indice > 0) {
        expect(quantos).toBeGreaterThanOrEqual(quantidades[indice - 1]!);
      }
    }

    expect(quantidades[quantidades.length - 1]).toBe(6);
    // Um retângulo em medição nunca está também entre os já somados.
    for (const quadro of montar(6)) {
      if (quadro.estado.atual !== null) {
        expect(quadro.estado.feitos).not.toContain(quadro.estado.atual);
      }
    }
  });

  it('a soma nunca anda para trás com função positiva', () => {
    const somas = montar(8).map((quadro) => quadro.estado.soma);

    for (const [indice, soma] of somas.entries()) {
      if (indice > 0) {
        expect(soma).toBeGreaterThanOrEqual(somas[indice - 1]!);
      }
    }
  });
});
