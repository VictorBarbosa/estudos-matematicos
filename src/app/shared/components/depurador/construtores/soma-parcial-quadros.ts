import { Quadro } from '@shared/components/depurador/models/depurador.model';

/**
 * Uma soma infinita, um termo de cada vez.
 *
 * ## O que este laço mostra, e o anterior não
 *
 * Na soma de Riemann o número de parcelas é escolhido antes de somar. Aqui o
 * laço NÃO tem fim: o que se observa é a soma parcial se acomodando num valor
 * (ou não se acomodando), e o termo ficando cada vez menor (ou não). É a
 * diferença entre convergir e divergir, vista acontecendo em vez de decidida
 * por um critério decorado.
 *
 * Serve também à série de Taylor, e aí o `n` do quadro é o GRAU do polinômio:
 * a página desenha a aproximação daquele grau e a curva vai sendo alcançada.
 */

export interface EstadoSomaParcial {
  /** O índice do termo desta volta. */
  readonly n: number;
  readonly termo: number;
  /** A soma dos termos até `n`, inclusive. */
  readonly soma: number;
}

export const LINHAS_SOMA_PARCIAL = {
  zera: 0,
  para: 1,
  termo: 2,
  acumula: 3,
  tende: 4,
} as const;

export function quadrosDaSomaParcial(
  termoDe: (n: number) => number,
  primeiro: number,
  quantos: number,
  fmt: (valor: number) => string,
): readonly Quadro<EstadoSomaParcial>[] {
  const quadros: Quadro<EstadoSomaParcial>[] = [
    {
      linha: LINHAS_SOMA_PARCIAL.zera,
      variaveis: [{ nome: 'S', valor: fmt(0), mudou: true }],
      legenda: 'S = 0',
      estado: { n: primeiro - 1, termo: 0, soma: 0 },
    },
  ];

  let soma = 0;

  for (let passo = 0; passo < quantos; passo++) {
    const n = primeiro + passo;
    const termo = termoDe(n);

    quadros.push({
      linha: LINHAS_SOMA_PARCIAL.termo,
      variaveis: [
        { nome: 'n', valor: fmt(n), mudou: true },
        { nome: 'aₙ', valor: fmt(termo), mudou: true },
        { nome: 'S', valor: fmt(soma) },
      ],
      legenda: `aₙ = ${fmt(termo)}`,
      tex: `a_{${n}} = ${fmt(termo)}`,
      estado: { n, termo, soma },
    });

    const anterior = soma;
    soma += termo;

    quadros.push({
      linha: LINHAS_SOMA_PARCIAL.acumula,
      variaveis: [
        { nome: 'n', valor: fmt(n) },
        { nome: 'aₙ', valor: fmt(termo) },
        { nome: 'S', valor: fmt(soma), mudou: true },
      ],
      legenda: `S = ${fmt(soma)}`,
      tex: `S_{${n}} = ${fmt(anterior)} + ${fmt(termo)} = ${fmt(soma)}`,
      estado: { n, termo, soma },
    });
  }

  const ultimo = primeiro + quantos - 1;

  quadros.push({
    linha: LINHAS_SOMA_PARCIAL.tende,
    variaveis: [
      { nome: 'n', valor: fmt(ultimo) },
      { nome: 'S', valor: fmt(soma), mudou: true },
    ],
    legenda: `S = ${fmt(soma)}`,
    tex: `S_n \\longrightarrow ${fmt(soma)}`,
    estado: { n: ultimo, termo: termoDe(ultimo), soma },
  });

  return quadros;
}
