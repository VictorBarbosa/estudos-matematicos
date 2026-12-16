import {
  analisarRespostaGrafica,
  mesmaFigura,
  serializarResposta,
  type RespostaGrafica,
} from '@core/laboratorio/resposta-grafica/resposta-grafica';

/** Meio passo de uma grade de 0,5 — a folga que a alça pode errar sozinha. */
const FOLGA = 0.25;

describe('o texto canônico da resposta gráfica', () => {
  const casos: readonly RespostaGrafica[] = [
    { tipo: 'ponto', ponto: { x: 2, y: 3 } },
    { tipo: 'ponto', ponto: { x: -1.5, y: 0 } },
    { tipo: 'pontos', pontos: [{ x: 0, y: 0 }, { x: 2, y: 3 }] },
    { tipo: 'reta', de: { x: 0, y: -1 }, ate: { x: 2, y: 3 } },
    { tipo: 'parabola', vertice: { x: 2, y: -1 }, por: { x: 3, y: 1 } },
    { tipo: 'circunferencia', centro: { x: 1, y: -2 }, raio: 3 },
  ];

  /** Ida e volta: é o critério de aceite do Laboratório. */
  it('serializar e analisar devolvem o mesmo desenho', () => {
    for (const caso of casos) {
      const texto = serializarResposta(caso);
      const devolta = analisarRespostaGrafica(texto);

      expect(devolta, texto).not.toBeNull();
      expect(serializarResposta(devolta!), texto).toBe(texto);
    }
  });

  it('o texto é legível, e é o que o gerador vai comparar', () => {
    expect(serializarResposta({ tipo: 'reta', de: { x: 0, y: -1 }, ate: { x: 2, y: 3 } })).toBe(
      'reta(0,-1)(2,3)',
    );
    expect(serializarResposta({ tipo: 'circunferencia', centro: { x: 1, y: -2 }, raio: 3 })).toBe(
      'circ(1,-2)3',
    );
  });

  /** Número digitado continua sendo número: o gerador cai no `analisar` de sempre. */
  it('devolve null para o que não é desenho', () => {
    expect(analisarRespostaGrafica('42')).toBeNull();
    expect(analisarRespostaGrafica('3/4')).toBeNull();
    expect(analisarRespostaGrafica('')).toBeNull();
    expect(analisarRespostaGrafica('reta(0,1)')).toBeNull();
  });
});

describe('mesmaFigura', () => {
  /**
   * O teste que justifica o módulo inteiro.
   *
   * Comparar o par de alças reprovaria o aluno certo: (1, 1) e (3, 5) descrevem
   * a MESMA reta que (0, −1) e (2, 3).
   */
  it('a reta é a reta, e não as duas alças', () => {
    const esperada: RespostaGrafica = { tipo: 'reta', de: { x: 0, y: -1 }, ate: { x: 2, y: 3 } };
    const outraDupla: RespostaGrafica = { tipo: 'reta', de: { x: 1, y: 1 }, ate: { x: 3, y: 5 } };

    expect(mesmaFigura(esperada, outraDupla, FOLGA)).toBe(true);
  });

  it('inclinação certa e intercepto errado é reta errada', () => {
    const esperada: RespostaGrafica = { tipo: 'reta', de: { x: 0, y: -1 }, ate: { x: 2, y: 3 } };
    const paralela: RespostaGrafica = { tipo: 'reta', de: { x: 0, y: 2 }, ate: { x: 2, y: 6 } };

    expect(mesmaFigura(esperada, paralela, FOLGA)).toBe(false);
  });

  it('a reta vertical se compara pelo x, e não por inclinação', () => {
    const esperada: RespostaGrafica = { tipo: 'reta', de: { x: 3, y: -2 }, ate: { x: 3, y: 4 } };
    const mesma: RespostaGrafica = { tipo: 'reta', de: { x: 3, y: 0 }, ate: { x: 3, y: 1 } };
    const outra: RespostaGrafica = { tipo: 'reta', de: { x: 2, y: 0 }, ate: { x: 2, y: 1 } };

    expect(mesmaFigura(esperada, mesma, FOLGA)).toBe(true);
    expect(mesmaFigura(esperada, outra, FOLGA)).toBe(false);
  });

  it('duas alças no mesmo lugar não são reta', () => {
    const esperada: RespostaGrafica = { tipo: 'reta', de: { x: 0, y: 0 }, ate: { x: 1, y: 1 } };
    const degenerada: RespostaGrafica = { tipo: 'reta', de: { x: 2, y: 2 }, ate: { x: 2, y: 2 } };

    expect(mesmaFigura(esperada, degenerada, FOLGA)).toBe(false);
  });

  it('a ordem em que os pontos foram marcados não importa', () => {
    const esperada: RespostaGrafica = { tipo: 'pontos', pontos: [{ x: 0, y: 0 }, { x: 2, y: 3 }] };
    const trocada: RespostaGrafica = { tipo: 'pontos', pontos: [{ x: 2, y: 3 }, { x: 0, y: 0 }] };
    const faltando: RespostaGrafica = { tipo: 'pontos', pontos: [{ x: 0, y: 0 }] };

    expect(mesmaFigura(esperada, trocada, FOLGA)).toBe(true);
    expect(mesmaFigura(esperada, faltando, FOLGA)).toBe(false);
  });

  /** Trocar x por y é o erro de leitura mais comum do plano cartesiano. */
  it('(3, 2) não é (2, 3)', () => {
    const esperada: RespostaGrafica = { tipo: 'ponto', ponto: { x: 2, y: 3 } };
    const trocado: RespostaGrafica = { tipo: 'ponto', ponto: { x: 3, y: 2 } };

    expect(mesmaFigura(esperada, trocado, FOLGA)).toBe(false);
  });

  it('a folga aceita o que a grade arredonda, e nada além', () => {
    const esperada: RespostaGrafica = { tipo: 'ponto', ponto: { x: 2, y: 3 } };

    expect(mesmaFigura(esperada, { tipo: 'ponto', ponto: { x: 2.25, y: 3 } }, FOLGA)).toBe(true);
    expect(mesmaFigura(esperada, { tipo: 'ponto', ponto: { x: 2.5, y: 3 } }, FOLGA)).toBe(false);
  });

  it('a parábola compara vértice e abertura', () => {
    const esperada: RespostaGrafica = {
      tipo: 'parabola',
      vertice: { x: 2, y: -1 },
      por: { x: 3, y: 1 },
    };
    // Outro ponto da MESMA parábola: a = 2, e (4, 7) satisfaz y = 2(x−2)² − 1.
    const mesma: RespostaGrafica = { tipo: 'parabola', vertice: { x: 2, y: -1 }, por: { x: 4, y: 7 } };
    const aberturaErrada: RespostaGrafica = {
      tipo: 'parabola',
      vertice: { x: 2, y: -1 },
      por: { x: 3, y: 4 },
    };

    expect(mesmaFigura(esperada, mesma, FOLGA)).toBe(true);
    expect(mesmaFigura(esperada, aberturaErrada, FOLGA)).toBe(false);
  });

  it('a circunferência compara centro e raio', () => {
    const esperada: RespostaGrafica = { tipo: 'circunferencia', centro: { x: 1, y: -2 }, raio: 3 };

    expect(mesmaFigura(esperada, { ...esperada }, FOLGA)).toBe(true);
    // O erro clássico: usar r² como raio.
    expect(
      mesmaFigura(esperada, { tipo: 'circunferencia', centro: { x: 1, y: -2 }, raio: 9 }, FOLGA),
    ).toBe(false);
  });

  it('figuras de tipos diferentes nunca são a mesma', () => {
    const ponto: RespostaGrafica = { tipo: 'ponto', ponto: { x: 0, y: 0 } };
    const reta: RespostaGrafica = { tipo: 'reta', de: { x: 0, y: 0 }, ate: { x: 1, y: 1 } };

    expect(mesmaFigura(ponto, reta, FOLGA)).toBe(false);
  });
});

describe('o ângulo do círculo trigonométrico', () => {
  it('vai e volta pelo texto canônico, já trazido para [0, 360)', () => {
    expect(serializarResposta({ tipo: 'angulo', graus: 120 })).toBe('angulo(120)');
    // Girar para o outro lado chega ao mesmo lugar, e o texto não lembra o caminho.
    expect(serializarResposta({ tipo: 'angulo', graus: -90 })).toBe('angulo(270)');
    expect(analisarRespostaGrafica('angulo(120)')).toEqual({ tipo: 'angulo', graus: 120 });
    expect(analisarRespostaGrafica('angulo()')).toBeNull();
  });

  it('mede pelo caminho curto, e aceita meio passo de folga', () => {
    const alvo: RespostaGrafica = { tipo: 'angulo', graus: 350 };

    // 5° está a 15° de 350°, e não a 345°.
    expect(mesmaFigura(alvo, { tipo: 'angulo', graus: 5 }, FOLGA)).toBe(false);
    expect(mesmaFigura(alvo, { tipo: 'angulo', graus: 357 }, FOLGA)).toBe(true);
    expect(mesmaFigura(alvo, { tipo: 'angulo', graus: -10 }, FOLGA)).toBe(true);
    expect(mesmaFigura(alvo, { tipo: 'angulo', graus: 350 - 360 }, FOLGA)).toBe(true);
  });
});
