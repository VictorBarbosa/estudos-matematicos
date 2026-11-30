import {
  LINHAS_APROXIMACAO,
  quadrosDaAproximacao,
} from '@shared/components/depurador/construtores/aproximacao-quadros';

const f = (x: number): number => (x * x - 4) / (x - 2); // vale x + 2, menos em x = 2
const fmt = (valor: number): string => String(Number(valor.toFixed(6)));

describe('quadrosDaAproximacao', () => {
  it('toda linha apontada existe no pseudo-código', () => {
    const validas = new Set<number>(Object.values(LINHAS_APROXIMACAO));

    for (const quadro of quadrosDaAproximacao(f, 2, true, 5, fmt)) {
      expect(validas.has(quadro.linha)).toBe(true);
    }
  });

  /**
   * A comparação é pela notação científica, e não pelo número cru.
   *
   * `0.0001` escrito como literal e `10 ** -4` calculado pelo motor não são o
   * mesmo double em toda versão do V8 — foi isto que derrubou a integração
   * contínua enquanto passava na máquina de quem escreveu. Comparar os
   * expoentes afirma o que o teste quer dizer, «cai de dez em dez», sem depender
   * do último bit.
   */
  it('a distância ao ponto cai de dez em dez, e nunca chega a zero', () => {
    const quadros = quadrosDaAproximacao(f, 2, true, 5, fmt);
    const distancias = [...new Set(quadros.map((quadro) => quadro.estado.distancia))];

    expect(distancias.map((d) => d.toExponential(0))).toEqual([
      '1e-1',
      '1e-2',
      '1e-3',
      '1e-4',
      '1e-5',
    ]);
    expect(Math.min(...distancias)).toBeGreaterThan(0);
    // E o número que vai à tela é limpo, e não 0,00009999999999999999.
    expect(distancias.every((d) => String(d).length <= 7)).toBe(true);
  });

  it('pela esquerda o x fica abaixo do ponto; pela direita, acima', () => {
    for (const quadro of quadrosDaAproximacao(f, 2, true, 4, fmt)) {
      expect(quadro.estado.x).toBeLessThan(2);
    }
    for (const quadro of quadrosDaAproximacao(f, 2, false, 4, fmt)) {
      expect(quadro.estado.x).toBeGreaterThan(2);
    }
  });

  it('o valor se aproxima do limite, sem nunca ser calculado no ponto', () => {
    const quadros = quadrosDaAproximacao(f, 2, true, 6, fmt);
    const erros = quadros.map((quadro) => Math.abs(quadro.estado.fx - 4));

    expect(erros[erros.length - 1]).toBeLessThan(erros[0]!);
    expect(quadros.every((quadro) => quadro.estado.x !== 2)).toBe(true);
  });

  it('o fecho aponta para o limite em vez de devolver um valor', () => {
    const quadros = quadrosDaAproximacao(f, 2, false, 4, fmt);

    expect(quadros[quadros.length - 1]!.tex).toContain('\\longrightarrow');
  });
});
