/**
 * A resposta que o aluno DESENHA, em texto.
 *
 * ## Por que texto
 *
 * O treino inteiro corrige por `corrigir(gerador, exercicio, entrada: string)`:
 * o gerador lê o texto e compara. Serializar o desenho num texto canônico faz a
 * resposta gráfica entrar por esse mesmo caminho, sem mudar assinatura nenhuma
 * — e com isso armadilhas, domínio, revisão espaçada e as duas provas
 * continuam funcionando sem saber que existe desenho.
 *
 * ## Por que comparar a FIGURA, e não as alças
 *
 * Duas alças diferentes descrevem a mesma reta: (0, −1) e (2, 3) dão a mesma
 * reta que (1, 1) e (3, 5). Comparar par de pontos reprovaria o aluno certo.
 * Por isso cada leitura sabe reduzir o desenho ao que ele significa —
 * inclinação e intercepto, centro e raio — e é isso que se compara.
 */

export interface PontoDesenhado {
  readonly x: number;
  readonly y: number;
}

/** O que as alças significam quando viram resposta. */
export type LeituraGrafica = 'ponto' | 'pontos' | 'reta' | 'parabola' | 'circunferencia' | 'angulo';

export type RespostaGrafica =
  | { readonly tipo: 'ponto'; readonly ponto: PontoDesenhado }
  | { readonly tipo: 'pontos'; readonly pontos: readonly PontoDesenhado[] }
  | { readonly tipo: 'reta'; readonly de: PontoDesenhado; readonly ate: PontoDesenhado }
  | { readonly tipo: 'parabola'; readonly vertice: PontoDesenhado; readonly por: PontoDesenhado }
  | { readonly tipo: 'circunferencia'; readonly centro: PontoDesenhado; readonly raio: number }
  /** Um ângulo no círculo trigonométrico, em graus, medido do eixo x positivo. */
  | { readonly tipo: 'angulo'; readonly graus: number };

/** De quanto em quanto a alça do círculo trigonométrico pousa, em graus. */
export const PASSO_DO_ANGULO = 15;

/** Meio passo do círculo: o máximo que a alça erra sozinha. */
export const FOLGA_DO_ANGULO = PASSO_DO_ANGULO / 2;

/** Quantas casas o texto canônico guarda: a grade mais fina do site é 0,25. */
const CASAS = 4;

const numero = (valor: number): string => String(Number(valor.toFixed(CASAS)));
const par = (p: PontoDesenhado): string => `(${numero(p.x)},${numero(p.y)})`;

/** O desenho vira texto, sempre do mesmo jeito. */
export function serializarResposta(resposta: RespostaGrafica): string {
  switch (resposta.tipo) {
    case 'ponto':
      return `ponto${par(resposta.ponto)}`;
    case 'pontos':
      return `pontos${resposta.pontos.map(par).join('')}`;
    case 'reta':
      return `reta${par(resposta.de)}${par(resposta.ate)}`;
    case 'parabola':
      return `parabola${par(resposta.vertice)}${par(resposta.por)}`;
    case 'circunferencia':
      return `circ${par(resposta.centro)}${numero(resposta.raio)}`;
    case 'angulo':
      return `angulo(${numero(normalizarGraus(resposta.graus))})`;
  }
}

const PARES = /\(\s*(-?\d+(?:[.,]\d+)?)\s*,\s*(-?\d+(?:[.,]\d+)?)\s*\)/g;

function lerPares(texto: string): PontoDesenhado[] {
  return [...texto.matchAll(PARES)].map((achado) => ({
    x: Number(achado[1]!.replace(',', '.')),
    y: Number(achado[2]!.replace(',', '.')),
  }));
}

/**
 * O texto vira desenho de volta, ou `null` se não for uma resposta gráfica.
 *
 * `null` é o caminho normal quando o aluno digitou um número: o gerador cai no
 * `analisar` de sempre.
 */
export function analisarRespostaGrafica(entrada: string): RespostaGrafica | null {
  const texto = entrada.trim().toLowerCase();
  const pontos = lerPares(texto);

  if (texto.startsWith('ponto(') && pontos.length === 1) {
    return { tipo: 'ponto', ponto: pontos[0]! };
  }

  if (texto.startsWith('pontos(') && pontos.length > 0) {
    return { tipo: 'pontos', pontos };
  }

  if (texto.startsWith('reta(') && pontos.length === 2) {
    return { tipo: 'reta', de: pontos[0]!, ate: pontos[1]! };
  }

  if (texto.startsWith('parabola(') && pontos.length === 2) {
    return { tipo: 'parabola', vertice: pontos[0]!, por: pontos[1]! };
  }

  if (texto.startsWith('angulo(')) {
    const lido = /^angulo\(\s*(-?\d+(?:[.,]\d+)?)\s*\)$/.exec(texto);
    if (lido !== null) {
      return { tipo: 'angulo', graus: Number(lido[1]!.replace(',', '.')) };
    }
  }

  if (texto.startsWith('circ(') && pontos.length === 1) {
    const raio = /\)\s*(-?\d+(?:[.,]\d+)?)\s*$/.exec(texto);
    if (raio !== null) {
      return {
        tipo: 'circunferencia',
        centro: pontos[0]!,
        raio: Number(raio[1]!.replace(',', '.')),
      };
    }
  }

  return null;
}

/**
 * O ângulo trazido para [0, 360).
 *
 * −90° e 270° são a mesma posição no círculo, e o aluno pode chegar a ela
 * girando para qualquer lado. Guardar as duas escritas faria o texto canônico
 * depender do caminho, e não do lugar.
 */
function normalizarGraus(graus: number): number {
  return ((graus % 360) + 360) % 360;
}

/** A reta pelos dois pontos, reduzida ao que ela é. */
interface Reta {
  readonly vertical: boolean;
  /** Em reta vertical, o x fixo; nas demais, a inclinação. */
  readonly a: number;
  /** Em reta vertical, não usado; nas demais, o intercepto. */
  readonly b: number;
}

function retaPor(de: PontoDesenhado, ate: PontoDesenhado): Reta | null {
  if (Math.abs(de.x - ate.x) < 1e-9 && Math.abs(de.y - ate.y) < 1e-9) {
    // Dois pontos no mesmo lugar não determinam reta nenhuma.
    return null;
  }

  if (Math.abs(de.x - ate.x) < 1e-9) {
    return { vertical: true, a: de.x, b: 0 };
  }

  const m = (ate.y - de.y) / (ate.x - de.x);
  return { vertical: false, a: m, b: de.y - m * de.x };
}

/** A parábola de vértice (h, k) que passa por um ponto: devolve o `a`. */
function coeficienteDaParabola(vertice: PontoDesenhado, por: PontoDesenhado): number | null {
  const dx = por.x - vertice.x;
  return Math.abs(dx) < 1e-9 ? null : (por.y - vertice.y) / (dx * dx);
}

/**
 * Os dois desenhos são a mesma figura?
 *
 * A folga é meio passo da grade: é o que a alça pode errar sem que o aluno
 * tenha errado, porque ela encaixa no ponto da grade mais próximo.
 */
export function mesmaFigura(
  esperada: RespostaGrafica,
  dada: RespostaGrafica,
  folga: number,
): boolean {
  if (esperada.tipo !== dada.tipo) {
    return false;
  }

  const perto = (a: number, b: number): boolean => Math.abs(a - b) <= folga + 1e-9;
  const mesmoPonto = (a: PontoDesenhado, b: PontoDesenhado): boolean =>
    perto(a.x, b.x) && perto(a.y, b.y);

  switch (esperada.tipo) {
    case 'ponto':
      return mesmoPonto(esperada.ponto, (dada as typeof esperada).ponto);

    case 'pontos': {
      // A ordem em que o aluno marcou não importa; o conjunto, sim.
      const outros = [...(dada as typeof esperada).pontos];
      if (esperada.pontos.length !== outros.length) {
        return false;
      }
      return esperada.pontos.every((alvo) => {
        const indice = outros.findIndex((candidato) => mesmoPonto(alvo, candidato));
        if (indice === -1) {
          return false;
        }
        outros.splice(indice, 1);
        return true;
      });
    }

    case 'reta': {
      const alvo = retaPor(esperada.de, esperada.ate);
      const feita = retaPor((dada as typeof esperada).de, (dada as typeof esperada).ate);
      if (alvo === null || feita === null || alvo.vertical !== feita.vertical) {
        return false;
      }
      // Na vertical só existe o x; nas demais, inclinação E intercepto.
      return alvo.vertical
        ? perto(alvo.a, feita.a)
        : perto(alvo.a, feita.a) && perto(alvo.b, feita.b);
    }

    case 'parabola': {
      const outra = dada as typeof esperada;
      const a = coeficienteDaParabola(esperada.vertice, esperada.por);
      const b = coeficienteDaParabola(outra.vertice, outra.por);
      return a !== null && b !== null && mesmoPonto(esperada.vertice, outra.vertice) && perto(a, b);
    }

    case 'circunferencia': {
      const outra = dada as typeof esperada;
      return mesmoPonto(esperada.centro, outra.centro) && perto(esperada.raio, outra.raio);
    }

    case 'angulo': {
      /*
       * A folga da grade não serve aqui: no círculo a alça não pousa num ponto
       * da grade cartesiana, pousa num múltiplo de 15°. A folga é metade desse
       * passo, pelo mesmo raciocínio — é o máximo que o componente erra
       * sozinho —, e a distância é medida pelo caminho curto, para que 350° e
       * 5° fiquem a 15° um do outro, e não a 345°.
       */
      const diferenca = Math.abs(
        normalizarGraus(esperada.graus) - normalizarGraus((dada as typeof esperada).graus),
      );
      return Math.min(diferenca, 360 - diferenca) <= FOLGA_DO_ANGULO + 1e-9;
    }
  }
}
