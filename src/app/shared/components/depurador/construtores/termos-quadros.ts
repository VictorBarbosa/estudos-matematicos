import { Polinomio } from '@core/math';
import { Quadro } from '@shared/components/depurador/models/depurador.model';

/**
 * Derivar ou integrar um polinômio, um termo de cada vez.
 *
 * ## O laço que o aluno não vê
 *
 * «Derive 3x³ − 2x + 1» é escrito de uma vez e lido de uma vez, mas é feito
 * termo a termo — e é aí que mora o erro mais comum, esquecer a constante ou o
 * expoente de um dos termos. Mostrar o resultado PARCIAL crescendo é o que
 * transforma a regra da potência num procedimento em vez de uma fórmula.
 *
 * O gráfico acompanha com duas curvas: a função original e o resultado parcial.
 */

export type Operacao = 'derivar' | 'integrar';

export interface EstadoTermos {
  /** O resultado montado até aqui. */
  readonly parcial: Polinomio;
  /** O grau do termo em exame, ou `null` na abertura e no fecho. */
  readonly grau: number | null;
}

export const LINHAS_TERMOS = {
  zera: 0,
  para: 1,
  regra: 2,
  acumula: 3,
  devolve: 4,
} as const;

/** O termo isolado, já transformado: `3x²` derivado vira `6x`. */
function transformar(coeficiente: number, grau: number, operacao: Operacao): Polinomio {
  if (operacao === 'derivar') {
    return grau === 0 ? Polinomio.ZERO : Polinomio.deGraus({ [grau - 1]: coeficiente * grau });
  }

  return Polinomio.deGraus({ [grau + 1]: coeficiente / (grau + 1) });
}

export function quadrosDeTermos(
  polinomio: Polinomio,
  operacao: Operacao,
  fmt: (valor: number) => string,
): readonly Quadro<EstadoTermos>[] {
  const graus = Array.from({ length: polinomio.grau + 1 }, (_, g) => g)
    .filter((g) => polinomio.coeficiente(g) !== 0)
    .reverse();

  const quadros: Quadro<EstadoTermos>[] = [
    {
      linha: LINHAS_TERMOS.zera,
      variaveis: [
        { nome: 'termos', valor: String(graus.length) },
        { nome: 'R', valor: '0', mudou: true },
      ],
      legenda: 'R = 0',
      tex: polinomio.paraTex(),
      estado: { parcial: Polinomio.ZERO, grau: null },
    },
  ];

  let parcial = Polinomio.ZERO;

  for (const grau of graus) {
    const coeficiente = polinomio.coeficiente(grau);
    const termo = Polinomio.deGraus({ [grau]: coeficiente });
    const transformado = transformar(coeficiente, grau, operacao);

    quadros.push({
      linha: LINHAS_TERMOS.para,
      variaveis: [
        { nome: 'tᵢ', valor: termo.toString(), mudou: true },
        { nome: 'R', valor: parcial.toString() },
      ],
      legenda: `tᵢ = ${termo}`,
      tex: termo.paraTex(),
      estado: { parcial, grau },
    });

    quadros.push({
      linha: LINHAS_TERMOS.regra,
      variaveis: [
        { nome: 'tᵢ', valor: termo.toString() },
        { nome: 'n', valor: fmt(grau) },
        { nome: 'tᵢ′', valor: transformado.toString(), mudou: true },
      ],
      legenda: `tᵢ′ = ${transformado}`,
      tex:
        operacao === 'derivar'
          ? `\\frac{d}{dx}\\left(${termo.paraTex()}\\right) = ${transformado.paraTex()}`
          : `\\int ${termo.paraTex()}\\,dx = ${transformado.paraTex()}`,
      estado: { parcial, grau },
    });

    parcial = parcial.somar(transformado);

    quadros.push({
      linha: LINHAS_TERMOS.acumula,
      variaveis: [
        { nome: 'tᵢ′', valor: transformado.toString() },
        { nome: 'R', valor: parcial.toString(), mudou: true },
      ],
      legenda: `R = ${parcial}`,
      tex: parcial.paraTex(),
      estado: { parcial, grau: null },
    });
  }

  quadros.push({
    linha: LINHAS_TERMOS.devolve,
    variaveis: [{ nome: 'R', valor: parcial.toString(), mudou: true }],
    legenda: `R = ${parcial}`,
    tex: operacao === 'integrar' ? `${parcial.paraTex()} + C` : parcial.paraTex(),
    estado: { parcial, grau: null },
  });

  return quadros;
}
