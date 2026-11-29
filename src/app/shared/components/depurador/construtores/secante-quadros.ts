import { quocienteDeNewton } from '@core/math';
import { Quadro } from '@shared/components/depurador/models/depurador.model';

/**
 * A secante virando tangente, um `h` de cada vez.
 *
 * ## Uma honestidade necessária
 *
 * Na soma de Riemann o laço É a matemática: há índice, há acumulador, e a
 * última volta entrega a resposta. Aqui não. `h → 0` é um LIMITE: não há
 * acumulador, não há última iteração, e a sequência `h, h/2, h/4…` é escolha
 * nossa — poderia ser qualquer outra que encolhesse.
 *
 * Por isso o fecho não diz «devolve m», e sim `m → f′(x)`: o que se vê é a
 * tendência, não um termo final. O painel também não tem coluna acumulada; são
 * `h`, `x+h`, `f(x+h)` e `m`, que é o que muda a cada volta.
 */

export interface EstadoSecante {
  readonly x0: number;
  readonly h: number;
  /** A inclinação da secante neste instante. */
  readonly m: number;
}

export const LINHAS_SECANTE = {
  inicia: 0,
  enquanto: 1,
  inclinacao: 2,
  encolhe: 3,
  tende: 4,
} as const;

export function quadrosDaSecante(
  f: (x: number) => number,
  x0: number,
  hInicial: number,
  iteracoes: number,
  fmt: (valor: number) => string,
): readonly Quadro<EstadoSecante>[] {
  const quadros: Quadro<EstadoSecante>[] = [];
  let h = hInicial;
  let m = quocienteDeNewton(f, x0, h);

  quadros.push({
    linha: LINHAS_SECANTE.inicia,
    variaveis: [
      { nome: 'x', valor: fmt(x0) },
      { nome: 'h', valor: fmt(h), mudou: true },
    ],
    legenda: `h = ${fmt(h)}`,
    estado: { x0, h, m },
  });

  for (let volta = 0; volta < iteracoes; volta++) {
    m = quocienteDeNewton(f, x0, h);

    quadros.push({
      linha: LINHAS_SECANTE.enquanto,
      variaveis: [
        { nome: 'h', valor: fmt(h), mudou: true },
        { nome: 'x+h', valor: fmt(x0 + h) },
      ],
      legenda: `h = ${fmt(h)}`,
      estado: { x0, h, m },
    });

    quadros.push({
      linha: LINHAS_SECANTE.inclinacao,
      variaveis: [
        { nome: 'h', valor: fmt(h) },
        { nome: 'x+h', valor: fmt(x0 + h) },
        { nome: 'f(x+h)', valor: fmt(f(x0 + h)) },
        { nome: 'm', valor: fmt(m), mudou: true },
      ],
      legenda: `m = ${fmt(m)}`,
      tex: `m = \\frac{${fmt(f(x0 + h))} - ${fmt(f(x0))}}{${fmt(h)}} = ${fmt(m)}`,
      estado: { x0, h, m },
    });

    // A última volta não encolhe o h: encolher sem recalcular mostraria uma
    // secante que não corresponde a nenhum m do painel.
    if (volta < iteracoes - 1) {
      h = h / 2;
      quadros.push({
        linha: LINHAS_SECANTE.encolhe,
        variaveis: [
          { nome: 'h', valor: fmt(h), mudou: true },
          { nome: 'm', valor: fmt(m) },
        ],
        legenda: `h = ${fmt(h)}`,
        estado: { x0, h: h * 2, m },
      });
    }
  }

  quadros.push({
    linha: LINHAS_SECANTE.tende,
    variaveis: [
      { nome: 'h', valor: fmt(h) },
      { nome: 'm', valor: fmt(m), mudou: true },
    ],
    legenda: `m = ${fmt(m)}`,
    tex: `m \\longrightarrow f'(${fmt(x0)})`,
    estado: { x0, h, m },
  });

  return quadros;
}
