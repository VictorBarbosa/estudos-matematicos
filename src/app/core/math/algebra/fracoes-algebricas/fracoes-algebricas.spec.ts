import { Polinomio } from '@core/math/algebra/polinomio/polinomio';
import {
  binomio,
  fatoradoEmTex,
  operarFracoesComPassos,
  restricoes,
  simplificarComPassos,
  type FracaoAlgebrica,
} from '@core/math/algebra/fracoes-algebricas/fracoes-algebricas';

/** (x² − 9)/(x − 3): o exemplo canônico, que simplifica para x + 3 com x ≠ 3. */
const CANONICA: FracaoAlgebrica = {
  numerador: Polinomio.de(-9, 0, 1),
  denominador: binomio(3),
};

describe('restricoes', () => {
  it('são as raízes do denominador, antes de qualquer corte', () => {
    expect(restricoes(binomio(3))).toEqual([3]);
    expect(restricoes(Polinomio.de(-6, -1, 1))).toEqual([-2, 3]);
    expect(restricoes(Polinomio.de(1, 0, 1))).toEqual([]);
  });
});

describe('fatoradoEmTex', () => {
  it('escreve o polinômio pelos seus fatores', () => {
    // Em ordem crescente de raiz: −3 antes de 3, sempre igual para a mesma fração.
    expect(fatoradoEmTex(Polinomio.de(-9, 0, 1))).toBe('(x + 3)(x - 3)');
    expect(fatoradoEmTex(Polinomio.de(9, -6, 1))).toBe('(x - 3)^{2}');
  });

  it('sem raiz racional, devolve o polinômio como está', () => {
    expect(fatoradoEmTex(Polinomio.de(1, 0, 1))).toBe(Polinomio.de(1, 0, 1).paraTex());
  });
});

describe('simplificarComPassos', () => {
  it('cancela o fator comum e sobra a forma simples', () => {
    const { resultado } = simplificarComPassos(CANONICA);

    expect(resultado.numerador.toString()).toBe(Polinomio.de(3, 1).toString());
    expect(resultado.denominador.toString()).toBe('1');
  });

  /**
   * O passo que o tópico existe para ensinar: a restrição é anotada ANTES do
   * corte, porque depois dele ela não está escrita em lugar nenhum.
   */
  it('anota a restrição antes de cancelar', () => {
    const { passos } = simplificarComPassos(CANONICA);
    const restricao = passos.find((passo) => passo.tex.includes('\\neq'));

    expect(restricao, passos.map((p) => p.tex).join(' | ')).toBeDefined();
    expect(restricao!.tex).toContain('x \\neq 3');

    const indiceRestricao = passos.indexOf(restricao!);
    const indiceCorte = passos.findIndex((passo) => passo.descricao.startsWith('Cancele'));
    expect(indiceRestricao).toBeLessThan(indiceCorte);
  });

  it('avisa que só se cancela fator, nunca termo', () => {
    const { passos } = simplificarComPassos(CANONICA);

    expect(passos[0]!.descricao).toContain('FATOR');
    expect(passos[0]!.nota).toContain('(x + 3)/3');
  });

  it('sem fator comum, diz que já está simplificada', () => {
    const semComum: FracaoAlgebrica = { numerador: binomio(1), denominador: binomio(4) };
    const { resultado, passos } = simplificarComPassos(semComum);

    expect(resultado.numerador.toString()).toBe(binomio(1).toString());
    expect(passos.some((passo) => passo.descricao.includes('já está simplificada'))).toBe(true);
  });

  it('cancela o fator repetido só o número de vezes que ele cabe', () => {
    const dobrado: FracaoAlgebrica = {
      numerador: Polinomio.de(9, -6, 1),
      denominador: binomio(3),
    };
    const { resultado } = simplificarComPassos(dobrado);

    expect(resultado.numerador.toString()).toBe(binomio(3).toString());
    expect(resultado.denominador.toString()).toBe('1');
  });
});

describe('operarFracoesComPassos', () => {
  const sobreDois: FracaoAlgebrica = { numerador: Polinomio.de(1), denominador: binomio(2) };
  const sobreTres: FracaoAlgebrica = { numerador: Polinomio.de(1), denominador: binomio(3) };

  it('a soma passa pelo MMC dos denominadores', () => {
    const { resultado, passos } = operarFracoesComPassos(sobreDois, sobreTres, 'somar');

    // 1/(x−2) + 1/(x−3) = (2x − 5)/((x−2)(x−3))
    expect(resultado.numerador.toString()).toBe(Polinomio.de(-5, 2).toString());
    expect(resultado.denominador.toString()).toBe(binomio(2).multiplicar(binomio(3)).toString());
    expect(passos.some((passo) => passo.descricao.startsWith('O denominador comum é o MMC'))).toBe(
      true,
    );
  });

  /** O sinal que entra em todos os termos de trás é o tropeço mais caro. */
  it('na subtração, o menos entra em todos os termos', () => {
    const { resultado, passos } = operarFracoesComPassos(sobreDois, sobreTres, 'subtrair');

    // 1/(x−2) − 1/(x−3) = −1/((x−2)(x−3))
    expect(resultado.numerador.toString()).toBe('-1');
    expect(passos.some((passo) => passo.nota?.includes('TODOS os termos'))).toBe(true);
  });

  it('o produto não passa por MMC nenhum', () => {
    const { resultado, passos } = operarFracoesComPassos(sobreDois, sobreTres, 'multiplicar');

    expect(resultado.denominador.toString()).toBe(binomio(2).multiplicar(binomio(3)).toString());
    // O produto DIZ que não há MMC; o que ele não faz é o passo de achar um.
    expect(passos.some((passo) => passo.descricao.startsWith('O denominador comum é o MMC'))).toBe(
      false,
    );
  });

  it('dividir é multiplicar pelo inverso', () => {
    const { resultado, passos } = operarFracoesComPassos(sobreDois, sobreTres, 'dividir');

    // [1/(x−2)] ÷ [1/(x−3)] = (x−3)/(x−2)
    expect(resultado.numerador.toString()).toBe(binomio(3).toString());
    expect(resultado.denominador.toString()).toBe(binomio(2).toString());
    expect(passos.some((passo) => passo.descricao.includes('inverso'))).toBe(true);
  });

  it('a soma que fecha redonda simplifica no fim', () => {
    // (x−3)/(x−2) + 1/(x−2) = (x−2)/(x−2) = 1
    const a: FracaoAlgebrica = { numerador: binomio(3), denominador: binomio(2) };
    const b: FracaoAlgebrica = { numerador: Polinomio.de(1), denominador: binomio(2) };
    const { resultado } = operarFracoesComPassos(a, b, 'somar');

    expect(resultado.numerador.toString()).toBe('1');
    expect(resultado.denominador.toString()).toBe('1');
  });
});
