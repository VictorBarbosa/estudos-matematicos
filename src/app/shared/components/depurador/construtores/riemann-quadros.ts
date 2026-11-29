import { Retangulo, TipoSoma, retangulosDeRiemann } from '@core/math';
import { Quadro } from '@shared/components/depurador/models/depurador.model';

/**
 * O laço da soma de Riemann, quadro a quadro.
 *
 * ## Por que três quadros por retângulo
 *
 * Um quadro por retângulo mostraria a área crescendo, e só. A ideia da
 * integração está no meio do caminho: escolher o x, LER a altura ali, e só
 * então somar o pedacinho. Separar essas três coisas é o que distingue «a
 * figura foi se enchendo» de «entendi por que a soma dá a área».
 *
 * ## O que esta função não faz
 *
 * Não traduz e não formata sozinha: recebe o `fmt` da página, que já sabe
 * escrever número à brasileira. E não sabe desenhar — devolve o estado, e quem
 * monta os retângulos do gráfico é a página.
 */

/** O que a página precisa para desenhar o quadro. */
export interface EstadoRiemann {
  /** Retângulos já somados. */
  readonly feitos: readonly Retangulo[];
  /** O que está sendo medido agora, ou `null` na abertura e no fecho. */
  readonly atual: Retangulo | null;
  readonly soma: number;
}

/** As linhas do pseudo-código, na ordem em que o laço as percorre. */
export const LINHAS_RIEMANN = {
  largura: 0,
  zera: 1,
  para: 2,
  amostra: 3,
  acumula: 4,
  devolve: 5,
} as const;

const subscrito = (valor: number): string => `${valor}`;

export function quadrosDeRiemann(
  f: (x: number) => number,
  de: number,
  ate: number,
  n: number,
  tipo: TipoSoma,
  fmt: (valor: number) => string,
): readonly Quadro<EstadoRiemann>[] {
  // O trapézio não é retângulo: para desenhar, o ponto médio é o que mais se
  // parece com ele — é o que a página já fazia antes do depurador existir.
  const paraDesenho: TipoSoma = tipo === 'trapezio' ? 'ponto-medio' : tipo;
  const retangulos = retangulosDeRiemann(f, de, ate, n, paraDesenho);
  const largura = (ate - de) / n;

  const quadros: Quadro<EstadoRiemann>[] = [
    {
      linha: LINHAS_RIEMANN.largura,
      variaveis: [
        { nome: 'n', valor: String(n) },
        { nome: 'Δx', valor: fmt(largura), mudou: true },
      ],
      legenda: 'Δx',
      tex: `\\Delta x = \\frac{${fmt(ate)} - ${fmt(de)}}{${n}} = ${fmt(largura)}`,
      estado: { feitos: [], atual: null, soma: 0 },
    },
    {
      linha: LINHAS_RIEMANN.zera,
      variaveis: [
        { nome: 'Δx', valor: fmt(largura) },
        { nome: 'S', valor: fmt(0), mudou: true },
      ],
      legenda: 'S',
      estado: { feitos: [], atual: null, soma: 0 },
    },
  ];

  let soma = 0;

  for (const [indice, retangulo] of retangulos.entries()) {
    const i = indice + 1;
    const feitos = retangulos.slice(0, indice);
    const amostra = retangulo.x + (paraDesenho === 'esquerda' ? 0 : paraDesenho === 'direita' ? largura : largura / 2);

    quadros.push({
      linha: LINHAS_RIEMANN.para,
      variaveis: [
        { nome: 'i', valor: subscrito(i), mudou: true },
        { nome: 'Δx', valor: fmt(largura) },
        { nome: 'S', valor: fmt(soma) },
      ],
      legenda: `i = ${i}`,
      estado: { feitos, atual: null, soma },
    });

    quadros.push({
      linha: LINHAS_RIEMANN.amostra,
      variaveis: [
        { nome: 'i', valor: subscrito(i) },
        { nome: 'xᵢ', valor: fmt(amostra), mudou: true },
        { nome: 'yᵢ', valor: fmt(retangulo.altura), mudou: true },
        { nome: 'S', valor: fmt(soma) },
      ],
      legenda: `xᵢ = ${fmt(amostra)}; yᵢ = ${fmt(retangulo.altura)}`,
      tex: `y_{${i}} = f(${fmt(amostra)}) = ${fmt(retangulo.altura)}`,
      estado: { feitos, atual: retangulo, soma },
    });

    const parcela = retangulo.altura * largura;
    const anterior = soma;
    soma += parcela;

    quadros.push({
      linha: LINHAS_RIEMANN.acumula,
      variaveis: [
        { nome: 'i', valor: subscrito(i) },
        { nome: 'xᵢ', valor: fmt(amostra) },
        { nome: 'yᵢ', valor: fmt(retangulo.altura) },
        { nome: 'S', valor: fmt(soma), mudou: true },
      ],
      legenda: `S = ${fmt(soma)}`,
      tex: `S = ${fmt(anterior)} + ${fmt(retangulo.altura)} \\cdot ${fmt(largura)} = ${fmt(soma)}`,
      estado: { feitos: retangulos.slice(0, i), atual: null, soma },
    });
  }

  quadros.push({
    linha: LINHAS_RIEMANN.devolve,
    variaveis: [
      { nome: 'n', valor: String(n) },
      { nome: 'S', valor: fmt(soma), mudou: true },
    ],
    legenda: `S = ${fmt(soma)}`,
    tex: `\\sum_{i=1}^{${n}} y_i\\,\\Delta x = ${fmt(soma)}`,
    estado: { feitos: retangulos, atual: null, soma },
  });

  return quadros;
}
