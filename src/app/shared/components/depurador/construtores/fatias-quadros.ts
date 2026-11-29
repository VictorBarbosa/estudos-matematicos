import { Quadro } from '@shared/components/depurador/models/depurador.model';

/**
 * Um corte de cada vez.
 *
 * ## O laço que não acumula nada
 *
 * Os outros construtores todos somam alguma coisa. Este não: ele percorre, e
 * só. É o laço de quem está LENDO um objeto grande demais para ver inteiro —
 * uma superfície de duas variáveis, um ponto girando no espaço — fatiando-o em
 * coisas que cabem na tela, uma por parada.
 *
 * Fingir um acumulador aqui seria mentira: não há soma nenhuma acontecendo
 * quando se olha a superfície corte a corte. O que há é varredura, e o painel
 * mostra o valor do corte corrente, não um total.
 */

export interface EstadoFatias {
  /** O valor do parâmetro que está sendo cortado agora. */
  readonly corte: number;
  /** O que esse corte vale — o que a página escolher medir nele. */
  readonly valor: number;
}

export const LINHAS_FATIAS = {
  para: 0,
  corta: 1,
  observa: 2,
  fim: 3,
} as const;

export function quadrosDasFatias(
  medir: (corte: number) => number,
  cortes: readonly number[],
  simboloDoCorte: string,
  fmt: (valor: number) => string,
): readonly Quadro<EstadoFatias>[] {
  const quadros: Quadro<EstadoFatias>[] = [];

  for (const corte of cortes) {
    const valor = medir(corte);

    quadros.push({
      linha: LINHAS_FATIAS.corta,
      variaveis: [{ nome: simboloDoCorte, valor: fmt(corte), mudou: true }],
      legenda: `${simboloDoCorte} = ${fmt(corte)}`,
      estado: { corte, valor },
    });

    quadros.push({
      linha: LINHAS_FATIAS.observa,
      variaveis: [
        { nome: simboloDoCorte, valor: fmt(corte) },
        { nome: 'valor', valor: fmt(valor), mudou: true },
      ],
      legenda: `${fmt(valor)}`,
      estado: { corte, valor },
    });
  }

  const ultimo = cortes[cortes.length - 1] ?? 0;

  quadros.push({
    linha: LINHAS_FATIAS.fim,
    variaveis: [{ nome: 'cortes', valor: fmt(cortes.length), mudou: true }],
    legenda: `${fmt(cortes.length)}`,
    estado: { corte: ultimo, valor: medir(ultimo) },
  });

  return quadros;
}

/** Cortes igualmente espaçados, do primeiro ao último, inclusive. */
export function cortesEntre(de: number, ate: number, quantos: number): readonly number[] {
  return quantos < 2
    ? [de]
    : Array.from({ length: quantos }, (_, i) => de + ((ate - de) * i) / (quantos - 1));
}
