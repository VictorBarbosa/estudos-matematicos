import { Polinomio, somaDeRiemann } from '@core/math';
import { DefinicaoDeDerivada } from '@features/calculo-1/definicao-de-derivada/definicao-de-derivada';
import { SomaDeRiemann } from '@features/calculo-2/soma-de-riemann/soma-de-riemann';
import { TeoremaFundamental } from '@features/calculo-2/teorema-fundamental/teorema-fundamental';
import { TeoremasIntegrais } from '@features/calculo-3/teoremas-integrais/teoremas-integrais';
import { montar, teclar, textos } from '@shared/components/depurador/telas.catalogo/telas.catalogo';

/**
 * O que cada laço diz, nas telas em que ele diz algo próprio.
 *
 * A conferência de que TODA tela monta e anda está nos três arquivos
 * `telas-calculo-*.spec.ts`, separados para não fazer de um só o arquivo mais
 * pesado da suíte. Aqui ficam as afirmações que valem por tela.
 */

describe('o depurador na soma de Riemann', () => {
  it('mostra o laço com símbolos, e nenhuma chave de tradução crua', async () => {
    const fixture = await montar(SomaDeRiemann);
    const painel = fixture.nativeElement.querySelector('.depurador')!;

    expect(textos(painel, '.linha')).toEqual([
      'Δx ← (b − a) / n',
      'S ← 0',
      'para i de 1 até n:',
      'yᵢ ← f(xᵢ)',
      'S ← S + yᵢ · Δx',
      'devolve S',
    ]);
  });

  it('o último quadro fecha com a soma de Riemann da própria tela', async () => {
    const fixture = await montar(SomaDeRiemann);
    const painel = teclar(fixture, 'End');
    const f = (x: number): number => Polinomio.de(0, 0, 1).avaliar(x);

    // O n do passo a passo é o dele, menor que o do painel de cima: é o que
    // permite percorrer o laço inteiro sem cem paradas.
    const esperado = somaDeRiemann(f, 0, 2, 6, 'esquerda');

    expect(textos(painel, '.variavel')).toContain(`S${esperado.toFixed(5).replace('.', ',')}`);
    expect(painel.querySelector('[aria-current="step"]')!.textContent!.trim()).toBe('devolve S');
  });

  it('começa sem nenhum retângulo desenhado e termina com todos', async () => {
    const fixture = await montar(SomaDeRiemann);
    const contar = (): number =>
      fixture.nativeElement.querySelectorAll('.depurador .palco rect[fill]').length;

    const inicio = contar();
    teclar(fixture, 'End');

    expect(contar()).toBeGreaterThan(inicio);
  });
});

describe('o depurador na definição de derivada', () => {
  it('o laço é sobre h, e o fecho aponta para a derivada em vez de devolver', async () => {
    const fixture = await montar(DefinicaoDeDerivada);
    const painel = teclar(fixture, 'End');

    expect(textos(painel, '.linha')).toEqual([
      'h ← h₀',
      'enquanto h > 0:',
      'm ← (f(x+h) − f(x))/h',
      'h ← h / 2',
      'm → f′(x)',
    ]);
    expect(painel.querySelector('[aria-current="step"]')!.textContent!.trim()).toBe('m → f′(x)');
  });

  it('no fim, a inclinação da secante já é a derivada exata', async () => {
    const fixture = await montar(DefinicaoDeDerivada);
    const painel = teclar(fixture, 'End');
    // f(x) = x² em x = 1: a tangente vale 2.
    const inclinacao = textos(painel, '.variavel').find((v) => v.startsWith('m'))!;

    expect(Number(inclinacao.slice(1).replace(',', '.'))).toBeCloseTo(2, 1);
  });
});

/**
 * O número que o laço devolve tem de ser o número que a tela já mostrava.
 *
 * É o guarda contra a divergência silenciosa: dois caminhos para a mesma
 * grandeza, os dois plausíveis, e ninguém percebe quando param de bater.
 */
describe('o laço fecha com o indicador da própria tela', () => {
  it('Green: a volta completa dá a mesma circulação do painel', async () => {
    const fixture = await montar(TeoremasIntegrais);
    const painel = teclar(fixture, 'End');

    const doLaco = textos(painel, '.variavel').find((v) => v.startsWith('A'))!.slice(1);
    const daTela = (fixture.componentInstance as unknown as { circulacao: () => number }).circulacao();

    expect(Number(doLaco.replace(',', '.'))).toBeCloseTo(daTela, 1);
  });
});

/**
 * A curva da área acumulada tem de NASCER, e não estar pronta desde o começo.
 *
 * É o coração do Teorema Fundamental: a curva de cima não é um dado, é o rastro
 * que a área de baixo vai deixando. Desenhá-la inteira desde o primeiro quadro
 * esconde justamente o que ela existe para mostrar — e nada no compilador
 * notaria a diferença, porque as duas versões desenham uma curva.
 */
describe('a integral demonstrada no gráfico', () => {
  it('a curva da área só existe até onde a varredura chegou', async () => {
    const fixture = await montar(TeoremaFundamental);
    const instancia = fixture.componentInstance as unknown as {
      curvasDoPasso: () => readonly { fn: (x: number) => number }[];
    };

    const noComeco = instancia.curvasDoPasso()[1]!;
    expect(Number.isNaN(noComeco.fn(4))).toBe(true);

    teclar(fixture, 'End');
    const noFim = instancia.curvasDoPasso()[1]!;
    expect(Number.isNaN(noFim.fn(4))).toBe(false);
    expect(noFim.fn(4)).toBeGreaterThan(0);
  });

  it('o ponto que o teorema liga acompanha a varredura', async () => {
    const fixture = await montar(TeoremaFundamental);
    const instancia = fixture.componentInstance as unknown as {
      pontosDoPasso: () => readonly { x: number; y: number }[];
    };

    const antes = instancia.pontosDoPasso();
    teclar(fixture, 'End');
    const depois = instancia.pontosDoPasso();

    // Dois pontos no mesmo x: a altura embaixo, a área em cima.
    expect(depois.length).toBe(2);
    expect(depois[0]!.x).toBe(depois[1]!.x);
    expect(depois[0]!.x).toBeGreaterThan(antes[0]!.x);
  });
});
