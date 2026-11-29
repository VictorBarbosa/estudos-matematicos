import { Quadro } from '@shared/components/depurador/models/depurador.model';

/**
 * Descascar uma função composta, uma camada de cada vez.
 *
 * ## Por que camadas, e não termos
 *
 * `(3x + 1)⁵` não tem termos para percorrer: tem uma função DENTRO de outra, e
 * a regra da cadeia manda derivar de fora para dentro multiplicando o que sai.
 * O erro clássico — derivar a de fora e esquecer de multiplicar pela de dentro
 * — é exatamente o passo que este laço torna visível, porque ele existe
 * sozinho, numa linha só.
 *
 * As camadas vêm prontas de quem chama: o motor aqui não sabe derivar nada,
 * ele percorre e multiplica.
 */

export interface Camada {
  /** Como a camada aparece, em TeX. */
  readonly tex: string;
  /** A derivada dela, em TeX. */
  readonly derivadaTex: string;
  /** Uma frase curta, JÁ TRADUZIDA, dizendo que camada é esta. */
  readonly rotulo: string;
}

export interface EstadoCamadas {
  /** Quantas camadas já foram derivadas. */
  readonly feitas: number;
  /** A camada em exame, ou `null` na abertura e no fecho. */
  readonly atual: Camada | null;
}

export const LINHAS_CAMADAS = {
  inicia: 0,
  para: 1,
  deriva: 2,
  multiplica: 3,
  devolve: 4,
} as const;

export function quadrosDeCamadas(
  camadas: readonly Camada[],
  fmt: (valor: number) => string,
): readonly Quadro<EstadoCamadas>[] {
  const produtoAte = (quantas: number): string =>
    camadas
      .slice(0, quantas)
      .map((camada) => `\\left(${camada.derivadaTex}\\right)`)
      .join(' \\cdot ') || '1';

  const quadros: Quadro<EstadoCamadas>[] = [
    {
      linha: LINHAS_CAMADAS.inicia,
      variaveis: [
        { nome: 'camadas', valor: fmt(camadas.length) },
        { nome: 'P', valor: '1', mudou: true },
      ],
      legenda: 'P = 1',
      estado: { feitas: 0, atual: null },
    },
  ];

  for (const [indice, camada] of camadas.entries()) {
    quadros.push({
      linha: LINHAS_CAMADAS.para,
      variaveis: [
        { nome: 'i', valor: fmt(indice + 1), mudou: true },
        { nome: 'uᵢ', valor: camada.rotulo },
      ],
      legenda: camada.rotulo,
      tex: camada.tex,
      estado: { feitas: indice, atual: camada },
    });

    quadros.push({
      linha: LINHAS_CAMADAS.deriva,
      variaveis: [
        { nome: 'i', valor: fmt(indice + 1) },
        { nome: 'uᵢ′', valor: camada.derivadaTex },
      ],
      legenda: camada.rotulo,
      tex: `\\frac{d}{dx}\\left(${camada.tex}\\right) = ${camada.derivadaTex}`,
      estado: { feitas: indice, atual: camada },
    });

    quadros.push({
      linha: LINHAS_CAMADAS.multiplica,
      variaveis: [{ nome: 'P', valor: `×${indice + 1}`, mudou: true }],
      legenda: camada.rotulo,
      tex: produtoAte(indice + 1),
      estado: { feitas: indice + 1, atual: null },
    });
  }

  quadros.push({
    linha: LINHAS_CAMADAS.devolve,
    variaveis: [{ nome: 'P', valor: fmt(camadas.length), mudou: true }],
    legenda: 'P',
    tex: produtoAte(camadas.length),
    estado: { feitas: camadas.length, atual: null },
  });

  return quadros;
}
