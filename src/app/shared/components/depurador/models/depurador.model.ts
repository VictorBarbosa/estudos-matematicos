/**
 * O que um depurador mostra.
 *
 * ## Por que o quadro é dado, e não um cálculo
 *
 * A execução inteira é montada ANTES de começar a andar, num `computed` da
 * página. O temporizador só incrementa um índice. Com isso, «ir para o quadro
 * 17» e «chegar ao quadro 17 rodando» são a mesma coisa — propriedade de que o
 * passo manual depende —, o custo por tique é zero, e o teste do componente não
 * precisa de matemática nenhuma: bastam quadros inventados.
 *
 * ## Por que os nomes são símbolos
 *
 * `S` e não «soma»; `yᵢ` e não «altura». O painel de variáveis fica assim fora
 * do problema de tradução, e o aluno lê a mesma notação que encontra no livro.
 */

/** Uma variável do painel, com o nome em símbolo e o valor já formatado. */
export interface VariavelQuadro {
  /** Símbolo: `i`, `Δx`, `xᵢ`, `S`, `h`, `m`. Nunca uma palavra traduzível. */
  readonly nome: string;
  readonly valor: string;
  /** Mudou exatamente neste quadro — é o que o painel realça. */
  readonly mudou?: boolean;
}

/**
 * Um instante da execução.
 *
 * `E` é o estado numérico que só o dono do desenho entende: o depurador o
 * carrega de um lado para o outro sem nunca olhar dentro.
 */
export interface Quadro<E = unknown> {
  /** Índice, base 0, da linha de pseudo-código em execução. */
  readonly linha: number;
  readonly variaveis: readonly VariavelQuadro[];
  /** Frase curta, já traduzida, dita ao leitor de tela quando a execução para. */
  readonly legenda?: string;
  /** TeX do acumulador neste instante, renderizado por `app-formula`. */
  readonly tex?: string;
  readonly estado: E;
}

/** Uma linha do pseudo-código na tela. */
export interface LinhaPseudo {
  /** Já traduzida por quem montou o roteiro. */
  readonly texto: string;
  /** Recuo visual, como num programa de verdade. */
  readonly recuo?: 0 | 1 | 2;
}

/** Os ritmos oferecidos, em milissegundos por quadro. */
export const RITMOS = { lenta: 1200, normal: 700, rapida: 350 } as const;

export type Ritmo = keyof typeof RITMOS;

export const RITMOS_ORDENADOS: readonly Ritmo[] = ['lenta', 'normal', 'rapida'];
