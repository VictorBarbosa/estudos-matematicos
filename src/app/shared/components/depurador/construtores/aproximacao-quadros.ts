import { aproximar } from '@core/math';
import { Quadro } from '@shared/components/depurador/models/depurador.model';

/**
 * Chegar perto de um ponto, uma casa decimal de cada vez.
 *
 * ## Por que isto é um laço de verdade
 *
 * «O limite de f quando x tende a 2» é lido como um fato, e é construído como
 * uma aproximação: x = 2,1 · 2,01 · 2,001… A tabela que todo livro traz é a
 * execução deste laço, e vê-la rodar é o que separa «o limite é 4» de «f(x)
 * está indo para 4».
 *
 * O ponto NUNCA é alcançado — e é esse o ponto. O fecho diz `y → L`, não
 * «devolve L»: o laço não termina, do mesmo jeito que o `h → 0` da derivada.
 */

/**
 * A distância ao ponto na volta `k`, começando em 0,1.
 *
 * Escrito `10 ** -k`, o resultado DEPENDE do motor: no V8 do Node 22,
 * `10 ** -4` vale 0,00009999999999999999, e no do Node 26 vale 0,0001. A
 * potência de expoente negativo é calculada por uma aproximação, e a divisão
 * não: `10 ** 4` é 10000 exato, e `1 / 10000` é o double mais próximo de
 * 0,0001 — que é exatamente o que o literal `0.0001` significa.
 *
 * Isso apareceu como um teste que passava aqui e reprovava na integração
 * contínua; mas o defeito é da TELA, não do teste: o painel mostraria
 * «d = 0,00009999999999999999» para quem abrisse o site num navegador com
 * aquele V8.
 */
const distanciaNaVolta = (volta: number): number => 1 / 10 ** (volta + 1);

export interface EstadoAproximacao {
  /** O x desta volta, sempre a uma distância `d` do ponto. */
  readonly x: number;
  readonly fx: number;
  readonly distancia: number;
  readonly pelaEsquerda: boolean;
}

export const LINHAS_APROXIMACAO = {
  inicia: 0,
  enquanto: 1,
  ponto: 2,
  valor: 3,
  encolhe: 4,
  tende: 5,
} as const;

export function quadrosDaAproximacao(
  f: (x: number) => number,
  ponto: number,
  pelaEsquerda: boolean,
  passos: number,
  fmt: (valor: number) => string,
): readonly Quadro<EstadoAproximacao>[] {
  const aproximacoes = aproximar(f, ponto, pelaEsquerda, passos);
  const estadoDe = (indice: number): EstadoAproximacao => ({
    x: aproximacoes[indice]!.x,
    fx: aproximacoes[indice]!.fx,
    distancia: distanciaNaVolta(indice),
    pelaEsquerda,
  });

  const quadros: Quadro<EstadoAproximacao>[] = [
    {
      linha: LINHAS_APROXIMACAO.inicia,
      variaveis: [
        { nome: 'a', valor: fmt(ponto) },
        { nome: 'd', valor: fmt(distanciaNaVolta(0)), mudou: true },
      ],
      legenda: `d = ${fmt(0.1)}`,
      estado: estadoDe(0),
    },
  ];

  for (const [indice, aproximacao] of aproximacoes.entries()) {
    const estado = estadoDe(indice);

    quadros.push({
      linha: LINHAS_APROXIMACAO.ponto,
      variaveis: [
        { nome: 'd', valor: fmt(estado.distancia) },
        { nome: 'x', valor: fmt(aproximacao.x), mudou: true },
      ],
      legenda: `x = ${fmt(aproximacao.x)}`,
      estado,
    });

    quadros.push({
      linha: LINHAS_APROXIMACAO.valor,
      variaveis: [
        { nome: 'd', valor: fmt(estado.distancia) },
        { nome: 'x', valor: fmt(aproximacao.x) },
        { nome: 'y', valor: fmt(aproximacao.fx), mudou: true },
      ],
      legenda: `y = ${fmt(aproximacao.fx)}`,
      tex: `f(${fmt(aproximacao.x)}) = ${fmt(aproximacao.fx)}`,
      estado,
    });

    if (indice < aproximacoes.length - 1) {
      quadros.push({
        linha: LINHAS_APROXIMACAO.encolhe,
        variaveis: [
          { nome: 'd', valor: fmt(distanciaNaVolta(indice + 1)), mudou: true },
          { nome: 'y', valor: fmt(aproximacao.fx) },
        ],
        legenda: `d = ${fmt(distanciaNaVolta(indice + 1))}`,
        estado,
      });
    }
  }

  const ultimo = aproximacoes[aproximacoes.length - 1]!;

  quadros.push({
    linha: LINHAS_APROXIMACAO.tende,
    variaveis: [
      { nome: 'x', valor: fmt(ultimo.x) },
      { nome: 'y', valor: fmt(ultimo.fx), mudou: true },
    ],
    legenda: `y = ${fmt(ultimo.fx)}`,
    tex: `f(x) \\longrightarrow ${fmt(ultimo.fx)}`,
    estado: estadoDe(aproximacoes.length - 1),
  });

  return quadros;
}
