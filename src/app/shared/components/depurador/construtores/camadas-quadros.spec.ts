import {
  Camada,
  LINHAS_CAMADAS,
  quadrosDeCamadas,
} from '@shared/components/depurador/construtores/camadas-quadros';

/** (3x + 1)⁵: a potência por fora, a reta por dentro. */
const CAMADAS: readonly Camada[] = [
  { tex: 'u^{5}', derivadaTex: '5u^{4}', rotulo: 'a de fora' },
  { tex: '3x + 1', derivadaTex: '3', rotulo: 'a de dentro' },
];

const fmt = (valor: number): string => String(valor);

describe('quadrosDeCamadas', () => {
  it('são três quadros por camada, mais abertura e fecho', () => {
    expect(quadrosDeCamadas(CAMADAS, fmt).length).toBe(3 * 2 + 2);
  });

  it('toda linha apontada existe no pseudo-código', () => {
    const validas = new Set<number>(Object.values(LINHAS_CAMADAS));

    for (const quadro of quadrosDeCamadas(CAMADAS, fmt)) {
      expect(validas.has(quadro.linha)).toBe(true);
    }
  });

  it('as camadas são contadas uma a uma, de fora para dentro', () => {
    const feitas = quadrosDeCamadas(CAMADAS, fmt).map((quadro) => quadro.estado.feitas);

    expect(feitas[0]).toBe(0);
    expect(feitas[feitas.length - 1]).toBe(2);
    for (const [indice, quantas] of feitas.entries()) {
      if (indice > 0) {
        expect(quantas).toBeGreaterThanOrEqual(feitas[indice - 1]!);
      }
    }
  });

  /** O erro clássico é parar na primeira camada: o fecho tem de trazer todas. */
  it('o fecho multiplica todas as derivadas, e não só a de fora', () => {
    const fim = quadrosDeCamadas(CAMADAS, fmt);

    expect(fim[fim.length - 1]!.tex).toBe('\\left(5u^{4}\\right) \\cdot \\left(3\\right)');
  });

  it('sem camada nenhuma, o produto é 1', () => {
    const quadros = quadrosDeCamadas([], fmt);

    expect(quadros[quadros.length - 1]!.tex).toBe('1');
  });
});
