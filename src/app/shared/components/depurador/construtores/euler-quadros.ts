import { Quadro } from '@shared/components/depurador/models/depurador.model';

/**
 * O método de Euler: a solução sendo construída, um passo de cada vez.
 *
 * ## Por que este é o laço mais literal de todos
 *
 * Nos outros tópicos o laço é uma forma de contar o que a matemática faz. Aqui
 * ele É o método: Euler não tem fórmula fechada nenhuma, é um `para` que anda
 * `h` por vez seguindo a inclinação que a equação manda. Ver a poligonal se
 * afastando da solução exata é ver o erro de truncamento acontecer.
 *
 * ## Por que o estado é um vetor
 *
 * A segunda ordem não cabe num número: `y'' + by' + cy = 0` vira o par
 * `(y, v)`, e os dois andam juntos. Um vetor serve aos dois casos — a primeira
 * ordem é só um vetor de um elemento — e evita um segundo construtor quase
 * igual.
 */

export interface EstadoEuler {
  readonly t: number;
  /** O estado completo: `[y]` na primeira ordem, `[y, v]` na segunda. */
  readonly valores: readonly number[];
  /** Os pontos `(t, y)` já calculados, prontos para virar poligonal. */
  readonly caminho: readonly (readonly [number, number])[];
}

export const LINHAS_EULER = {
  inicia: 0,
  para: 1,
  inclinacao: 2,
  avanca: 3,
  devolve: 4,
} as const;

export function quadrosDeEuler(
  derivadas: (t: number, valores: readonly number[]) => readonly number[],
  t0: number,
  iniciais: readonly number[],
  h: number,
  passos: number,
  nomes: readonly string[],
  fmt: (valor: number) => string,
): readonly Quadro<EstadoEuler>[] {
  const variaveis = (t: number, valores: readonly number[], mudou: string[]) => [
    { nome: 't', valor: fmt(t), mudou: mudou.includes('t') },
    ...valores.map((valor, i) => ({
      nome: nomes[i] ?? `y${i}`,
      valor: fmt(valor),
      mudou: mudou.includes(nomes[i] ?? ''),
    })),
  ];

  let t = t0;
  let valores = [...iniciais];
  let caminho: (readonly [number, number])[] = [[t, valores[0]!]];

  const quadros: Quadro<EstadoEuler>[] = [
    {
      linha: LINHAS_EULER.inicia,
      variaveis: [...variaveis(t, valores, nomes.slice()), { nome: 'h', valor: fmt(h) }],
      legenda: `t = ${fmt(t)}`,
      estado: { t, valores: [...valores], caminho: [...caminho] },
    },
  ];

  for (let passo = 0; passo < passos; passo++) {
    const inclinacoes = derivadas(t, valores);

    quadros.push({
      linha: LINHAS_EULER.inclinacao,
      variaveis: [
        ...variaveis(t, valores, []),
        { nome: "y′", valor: fmt(inclinacoes[0]!), mudou: true },
      ],
      legenda: `y′ = ${fmt(inclinacoes[0]!)}`,
      tex: `y' = ${fmt(inclinacoes[0]!)}`,
      estado: { t, valores: [...valores], caminho: [...caminho] },
    });

    const anterior = valores[0]!;
    valores = valores.map((valor, i) => valor + h * inclinacoes[i]!);
    t += h;
    caminho = [...caminho, [t, valores[0]!]];

    quadros.push({
      linha: LINHAS_EULER.avanca,
      variaveis: variaveis(t, valores, ['t', nomes[0] ?? '']),
      legenda: `${nomes[0] ?? 'y'} = ${fmt(valores[0]!)}`,
      tex: `${fmt(anterior)} + ${fmt(h)} \\cdot ${fmt(inclinacoes[0]!)} = ${fmt(valores[0]!)}`,
      estado: { t, valores: [...valores], caminho: [...caminho] },
    });
  }

  quadros.push({
    linha: LINHAS_EULER.devolve,
    variaveis: variaveis(t, valores, [nomes[0] ?? '']),
    legenda: `${nomes[0] ?? 'y'} = ${fmt(valores[0]!)}`,
    estado: { t, valores: [...valores], caminho: [...caminho] },
  });

  return quadros;
}
