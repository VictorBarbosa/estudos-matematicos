import { integralNumerica } from '@core/math';
import { Quadro } from '@shared/components/depurador/models/depurador.model';

/**
 * A área acumulada, varrendo o limite superior.
 *
 * ## Que laço é este
 *
 * Não é o de Riemann. Lá o índice percorre PEDAÇOS de um intervalo fixo; aqui
 * o que anda é o próprio fim do intervalo, e o que se vê é `A(x)` crescendo —
 * a função área nascendo da função. É a ponte entre a integral e o Teorema
 * Fundamental, e serve igualmente à integral imprópria, onde o limite superior
 * cresce sem parar em vez de chegar a `b`.
 *
 * Por isso a lista de limites vem de fora: passos iguais num caso, passos que
 * dobram no outro.
 */

export interface EstadoVarredura {
  /** Até onde a varredura chegou. */
  readonly ate: number;
  /** A integral de `de` até `ate`. */
  readonly area: number;
  /** `f(ate)` — a altura que está entrando na conta agora. */
  readonly altura: number;
}

export const LINHAS_VARREDURA = {
  zera: 0,
  para: 1,
  acumula: 2,
  devolve: 3,
} as const;

export function quadrosDaVarredura(
  f: (x: number) => number,
  de: number,
  limites: readonly number[],
  fmt: (valor: number) => string,
  /**
   * Como medir o acumulado de `de` até cada limite.
   *
   * O padrão é a integral numérica, que é o que quase toda tela quer. O teorema
   * de Green quer outra coisa: o que o campo faz ao longo de cada LADO do
   * contorno, que não é uma integral da mesma função — e calculá-la por
   * Simpson através dos cantos erraria no terceiro decimal, divergindo do
   * número que a própria tela já mostra.
   */
  acumular: (f: (x: number) => number, de: number, ate: number) => number = integralNumerica,
): readonly Quadro<EstadoVarredura>[] {
  const quadros: Quadro<EstadoVarredura>[] = [
    {
      linha: LINHAS_VARREDURA.zera,
      variaveis: [
        { nome: 'a', valor: fmt(de) },
        { nome: 'A', valor: fmt(0), mudou: true },
      ],
      legenda: 'A = 0',
      estado: { ate: de, area: 0, altura: f(de) },
    },
  ];

  let area = 0;

  for (const ate of limites) {
    area = acumular(f, de, ate);
    const altura = f(ate);

    quadros.push({
      linha: LINHAS_VARREDURA.para,
      variaveis: [
        { nome: 'x', valor: fmt(ate), mudou: true },
        { nome: 'f(x)', valor: fmt(altura) },
        { nome: 'A', valor: fmt(quadros[quadros.length - 1]!.estado.area) },
      ],
      legenda: `x = ${fmt(ate)}`,
      // A área mostrada ainda é a anterior: o passo de cima só move o x.
      estado: { ate, area: quadros[quadros.length - 1]!.estado.area, altura },
    });

    quadros.push({
      linha: LINHAS_VARREDURA.acumula,
      variaveis: [
        { nome: 'x', valor: fmt(ate) },
        { nome: 'f(x)', valor: fmt(altura) },
        { nome: 'A', valor: fmt(area), mudou: true },
      ],
      legenda: `A = ${fmt(area)}`,
      tex: `A(${fmt(ate)}) = \\int_{${fmt(de)}}^{${fmt(ate)}} f = ${fmt(area)}`,
      estado: { ate, area, altura },
    });
  }

  const ultimo = limites[limites.length - 1] ?? de;

  quadros.push({
    linha: LINHAS_VARREDURA.devolve,
    variaveis: [
      { nome: 'x', valor: fmt(ultimo) },
      { nome: 'A', valor: fmt(area), mudou: true },
    ],
    legenda: `A = ${fmt(area)}`,
    tex: `\\int_{${fmt(de)}}^{${fmt(ultimo)}} f(x)\\,dx = ${fmt(area)}`,
    estado: { ate: ultimo, area, altura: f(ultimo) },
  });

  return quadros;
}

/** Limites igualmente espaçados: a varredura comum, de `de` até `ate`. */
export function limitesIguais(de: number, ate: number, quantos: number): readonly number[] {
  return Array.from({ length: quantos }, (_, i) => de + ((ate - de) * (i + 1)) / quantos);
}

/** Limites que dobram: o que a integral imprópria precisa para ir ao infinito. */
export function limitesQueDobram(primeiro: number, quantos: number): readonly number[] {
  return Array.from({ length: quantos }, (_, i) => primeiro * 2 ** i);
}
