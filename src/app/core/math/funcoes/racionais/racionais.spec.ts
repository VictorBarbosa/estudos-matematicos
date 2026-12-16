import { Polinomio } from '@core/math/algebra/polinomio/polinomio';
import { analisarRacional, multiplicidadeDaRaiz } from '@core/math/funcoes/racionais/racionais';

/**
 * Buraco ou assíntota: o que decide é a MULTIPLICIDADE.
 *
 * A regra que o site ensinava — «numerador e denominador zeram juntos, logo é
 * buraco» — é falsa, e o contraexemplo é curto: em (x − 3)/(x − 3)² os dois
 * zeram em 3, e ali há assíntota. Nenhum exercício saiu errado porque os
 * geradores de hoje nunca repetem fator, mas a regra do motor estava errada no
 * caso geral, e o Explorar ou um gerador futuro cairiam nela.
 */

/** `(x − a)` como polinômio. */
const binomio = (a: number): Polinomio => Polinomio.de(-a, 1);

describe('multiplicidadeDaRaiz', () => {
  it('conta quantas vezes o fator divide', () => {
    expect(multiplicidadeDaRaiz(binomio(3), 3)).toBe(1);
    expect(multiplicidadeDaRaiz(Polinomio.de(9, -6, 1), 3)).toBe(2);
    expect(multiplicidadeDaRaiz(Polinomio.de(-27, 27, -9, 1), 3)).toBe(3);
  });

  it('devolve zero quando o número não é raiz', () => {
    expect(multiplicidadeDaRaiz(binomio(3), 2)).toBe(0);
    expect(multiplicidadeDaRaiz(Polinomio.de(1), 0)).toBe(0);
  });
});

describe('analisarRacional: buraco ou assíntota', () => {
  it('(x − 3)/(x − 3)² tem assíntota em 3, não buraco', () => {
    const analise = analisarRacional({
      numerador: binomio(3),
      denominador: Polinomio.de(9, -6, 1),
    });

    expect(analise.assintotasVerticais).toEqual([3]);
    expect(analise.buracos).toEqual([]);
  });

  it('(x − 3)²/(x − 3) tem buraco em 3, não assíntota', () => {
    const analise = analisarRacional({
      numerador: Polinomio.de(9, -6, 1),
      denominador: binomio(3),
    });

    expect(analise.buracos).toEqual([3]);
    expect(analise.assintotasVerticais).toEqual([]);
    // Cancelando sobra (x − 3): o 3 vira zero da função simplificada.
    expect(analise.zeros).toEqual([3]);
  });

  /** O caso que os geradores de hoje produzem, e que não muda. */
  it('(x − 3)(x + 1)/((x − 3)(x − 2)) tem buraco em 3 e assíntota em 2', () => {
    const analise = analisarRacional({
      numerador: Polinomio.de(-3, -2, 1),
      denominador: Polinomio.de(6, -5, 1),
    });

    expect(analise.buracos).toEqual([3]);
    expect(analise.assintotasVerticais).toEqual([2]);
    expect(analise.zeros).toEqual([-1]);
  });

  it('fator triplo em cima e duplo embaixo ainda é buraco', () => {
    const analise = analisarRacional({
      numerador: Polinomio.de(-27, 27, -9, 1),
      denominador: Polinomio.de(9, -6, 1),
    });

    expect(analise.buracos).toEqual([3]);
    expect(analise.assintotasVerticais).toEqual([]);
  });
});
