import { Polinomio } from '@core/math';
import {
  LINHAS_TERMOS,
  quadrosDeTermos,
} from '@shared/components/depurador/construtores/termos-quadros';

const p = Polinomio.de(1, -2, 0, 3); // 1 − 2x + 3x³
const fmt = (valor: number): string => String(valor);

describe('quadrosDeTermos', () => {
  it('são três quadros por termo não nulo, mais abertura e fecho', () => {
    // 1 − 2x + 3x³ tem três termos; o x² não entra porque não existe.
    expect(quadrosDeTermos(p, 'derivar', fmt).length).toBe(3 * 3 + 2);
  });

  it('toda linha apontada existe no pseudo-código', () => {
    const validas = new Set<number>(Object.values(LINHAS_TERMOS));

    for (const quadro of quadrosDeTermos(p, 'integrar', fmt)) {
      expect(validas.has(quadro.linha)).toBe(true);
    }
  });

  it('o resultado final é a derivada que o Polinomio já sabe calcular', () => {
    const quadros = quadrosDeTermos(p, 'derivar', fmt);
    const fim = quadros[quadros.length - 1]!.estado.parcial;

    expect(fim.toString()).toBe(p.derivar().toString());
  });

  it('o resultado final é a primitiva, a menos da constante', () => {
    const quadros = quadrosDeTermos(p, 'integrar', fmt);
    const fim = quadros[quadros.length - 1]!.estado.parcial;

    expect(fim.toString()).toBe(p.integrar(0).toString());
    expect(quadros[quadros.length - 1]!.tex).toContain('+ C');
  });

  it('começa dos graus altos e desce, como se escreve o polinômio', () => {
    const graus = quadrosDeTermos(p, 'derivar', fmt)
      .map((quadro) => quadro.estado.grau)
      .filter((grau): grau is number => grau !== null);

    expect([...new Set(graus)]).toEqual([3, 1, 0]);
  });

  it('o termo constante some ao derivar, e o resultado parcial não muda', () => {
    const quadros = quadrosDeTermos(Polinomio.de(7), 'derivar', fmt);
    const fim = quadros[quadros.length - 1]!.estado.parcial;

    expect(fim.ehNulo).toBe(true);
  });
});
