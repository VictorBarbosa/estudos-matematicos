import { LINHAS_EULER, quadrosDeEuler } from '@shared/components/depurador/construtores/euler-quadros';

const fmt = (valor: number): string => String(Number(valor.toFixed(6)));
/** y' = −k·y, cuja solução exata é y₀·e^(−kt). */
const decaimento = (_t: number, [y]: readonly number[]): readonly number[] => [-0.8 * y!];

describe('quadrosDeEuler', () => {
  it('são dois quadros por passo, mais abertura e fecho', () => {
    expect(quadrosDeEuler(decaimento, 0, [1], 0.5, 6, ['y'], fmt).length).toBe(2 * 6 + 2);
  });

  it('toda linha apontada existe no pseudo-código', () => {
    const validas = new Set<number>(Object.values(LINHAS_EULER));

    for (const quadro of quadrosDeEuler(decaimento, 0, [1], 0.5, 5, ['y'], fmt)) {
      expect(validas.has(quadro.linha)).toBe(true);
    }
  });

  it('o tempo anda de h em h, e o caminho ganha um ponto por passo', () => {
    const quadros = quadrosDeEuler(decaimento, 0, [1], 0.5, 4, ['y'], fmt);
    const fim = quadros[quadros.length - 1]!.estado;

    expect(fim.t).toBeCloseTo(2, 9);
    expect(fim.caminho.length).toBe(5);
    expect(fim.caminho[0]).toEqual([0, 1]);
  });

  /** O erro de truncamento é o assunto do tópico: passo menor, erro menor. */
  it('diminuir o passo aproxima o resultado da solução exata', () => {
    const exata = Math.exp(-0.8 * 2);
    const fimCom = (passos: number): number => {
      const quadros = quadrosDeEuler(decaimento, 0, [1], 2 / passos, passos, ['y'], fmt);
      return quadros[quadros.length - 1]!.estado.valores[0]!;
    };

    expect(Math.abs(fimCom(40) - exata)).toBeLessThan(Math.abs(fimCom(4) - exata));
  });

  it('a segunda ordem anda com o par (y, v) ao mesmo tempo', () => {
    // y'' = −y: oscilador, com y(0) = 1 e v(0) = 0.
    const oscilador = (_t: number, [y, v]: readonly number[]): readonly number[] => [v!, -y!];
    const quadros = quadrosDeEuler(oscilador, 0, [1, 0], 0.1, 10, ['y', 'v'], fmt);
    const fim = quadros[quadros.length - 1]!.estado;

    expect(fim.valores.length).toBe(2);
    expect(fim.valores[1]).toBeLessThan(0);
    // O caminho desenha sempre a primeira coordenada: é ela que vai ao gráfico.
    expect(fim.caminho.every(([, y]) => Number.isFinite(y))).toBe(true);
  });
});
