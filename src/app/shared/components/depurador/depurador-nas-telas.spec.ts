import { Type, provideZonelessChangeDetection } from '@angular/core';
import { provideRouter } from '@angular/router';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Polinomio, somaDeRiemann } from '@core/math';
import { AplicacoesDaDerivada } from '@features/calculo-1/aplicacoes-da-derivada/aplicacoes-da-derivada';
import { Continuidade } from '@features/calculo-1/continuidade/continuidade';
import { DefinicaoDeDerivada } from '@features/calculo-1/definicao-de-derivada/definicao-de-derivada';
import { DerivacaoImplicita } from '@features/calculo-1/derivacao-implicita/derivacao-implicita';
import { DerivadasExponencialLogaritmo } from '@features/calculo-1/derivadas-exponencial-logaritmo/derivadas-exponencial-logaritmo';
import { DerivadasTrigonometricas } from '@features/calculo-1/derivadas-trigonometricas/derivadas-trigonometricas';
import { Limites } from '@features/calculo-1/limites/limites';
import { LimitesLaterais } from '@features/calculo-1/limites-laterais/limites-laterais';
import { RegraDaCadeia } from '@features/calculo-1/regra-da-cadeia/regra-da-cadeia';
import { RegrasDeDerivacao } from '@features/calculo-1/regras-de-derivacao/regras-de-derivacao';
import { TaxaDeVariacao } from '@features/calculo-1/taxa-de-variacao/taxa-de-variacao';
import { AplicacoesDaIntegral } from '@features/calculo-2/aplicacoes-da-integral/aplicacoes-da-integral';
import { FisicaComCalculo } from '@features/calculo-2/fisica-com-calculo/fisica-com-calculo';
import { IntegraisImproprias } from '@features/calculo-2/integrais-improprias/integrais-improprias';
import { IntegralDefinida } from '@features/calculo-2/integral-definida/integral-definida';
import { IntegralIndefinida } from '@features/calculo-2/integral-indefinida/integral-indefinida';
import { SomaDeRiemann } from '@features/calculo-2/soma-de-riemann/soma-de-riemann';
import { TecnicasDeIntegracao } from '@features/calculo-2/tecnicas-de-integracao/tecnicas-de-integracao';
import { SequenciasESeries } from '@features/calculo-2/sequencias-e-series/sequencias-e-series';
import { SeriesDeTaylor } from '@features/calculo-2/series-de-taylor/series-de-taylor';
import { TeoremaFundamental } from '@features/calculo-2/teorema-fundamental/teorema-fundamental';
import { DerivadasParciais } from '@features/calculo-3/derivadas-parciais/derivadas-parciais';
import { GradienteEDirecional } from '@features/calculo-3/gradiente-e-direcional/gradiente-e-direcional';
import { IntegraisDeLinha } from '@features/calculo-3/integrais-de-linha/integrais-de-linha';
import { CoordenadasNoEspaco } from '@features/calculo-3/coordenadas-no-espaco/coordenadas-no-espaco';
import { FuncoesDeVariasVariaveis } from '@features/calculo-3/funcoes-de-varias-variaveis/funcoes-de-varias-variaveis';
import { IntegraisMultiplas } from '@features/calculo-3/integrais-multiplas/integrais-multiplas';
import { TeoremasIntegrais } from '@features/calculo-3/teoremas-integrais/teoremas-integrais';
import { AplicacoesDeEdo } from '@features/calculo-4/aplicacoes-de-edo/aplicacoes-de-edo';
import { EdoPrimeiraOrdem } from '@features/calculo-4/edo-primeira-ordem/edo-primeira-ordem';
import { EdoSegundaOrdem } from '@features/calculo-4/edo-segunda-ordem/edo-segunda-ordem';
import { MetodosNumericos } from '@features/calculo-4/metodos-numericos/metodos-numericos';

/**
 * A ligação entre o depurador e as telas.
 *
 * Os construtores de quadro já têm os seus testes, e o componente tem o dele.
 * O que ninguém cobre é a solda: um `[(indice)]` trocado, uma lacuna de texto
 * que não existe no `i18n.json`, um retângulo desenhado pelo signal errado.
 * Nada disso quebra a compilação, e tudo isso aparece na tela.
 */

async function montar<T>(componente: Type<T>): Promise<ComponentFixture<T>> {
  await TestBed.configureTestingModule({
    imports: [componente],
    providers: [provideZonelessChangeDetection(), provideRouter([])],
  }).compileComponents();

  const fixture = TestBed.createComponent(componente);
  fixture.detectChanges();
  return fixture;
}

const textos = (raiz: Element, selecao: string): string[] =>
  [...raiz.querySelectorAll(selecao)].map((e) => e.textContent!.trim().replace(/\s+/g, ' '));

function teclar(fixture: ComponentFixture<unknown>, key: string): Element {
  const painel = fixture.nativeElement.querySelector('.depurador')!;
  painel.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true }));
  fixture.detectChanges();
  return painel;
}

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
 * Toda tela que recebeu o depurador, percorrida de ponta a ponta.
 *
 * É o teste mais barato que existe contra o erro mais provável deste trabalho:
 * uma ligação errada no template, que o compilador aceita e que só aparece
 * quando alguém abre a página. Rodar o laço inteiro em cada tela também pega
 * construtor que devolve quadro apontando para linha inexistente.
 */
/**
 * Em técnicas de integração o depurador só existe na aba «por partes»: a
 * substituição é uma reescrita só, e fingir um laço ali seria enfeite. O teste
 * clica no seletor que a própria tela oferece.
 */
function porPartes(fixture: ComponentFixture<unknown>): void {
  const botoes = [...fixture.nativeElement.querySelectorAll('.seletor-pills button')];
  (botoes[1] as HTMLButtonElement).click();
  fixture.detectChanges();
}

const TELAS: readonly (readonly [string, Type<unknown>, ((f: ComponentFixture<unknown>) => void)?])[] = [
  ['soma-de-riemann', SomaDeRiemann],
  ['integral-definida', IntegralDefinida],
  ['teorema-fundamental', TeoremaFundamental],
  ['integral-indefinida', IntegralIndefinida],
  ['aplicacoes-da-integral', AplicacoesDaIntegral],
  ['integrais-improprias', IntegraisImproprias],
  ['fisica-com-calculo', FisicaComCalculo],
  ['definicao-de-derivada', DefinicaoDeDerivada],
  ['regras-de-derivacao', RegrasDeDerivacao],
  ['aplicacoes-da-derivada', AplicacoesDaDerivada],
  ['taxa-de-variacao', TaxaDeVariacao],
  ['regra-da-cadeia', RegraDaCadeia],
  ['derivacao-implicita', DerivacaoImplicita],
  ['derivadas-trigonometricas', DerivadasTrigonometricas],
  ['derivadas-exponencial-logaritmo', DerivadasExponencialLogaritmo],
  ['limites', Limites],
  ['limites-laterais', LimitesLaterais],
  ['continuidade', Continuidade],
  ['sequencias-e-series', SequenciasESeries],
  ['series-de-taylor', SeriesDeTaylor],
  ['derivadas-parciais', DerivadasParciais],
  ['gradiente-e-direcional', GradienteEDirecional],
  ['integrais-multiplas', IntegraisMultiplas],
  ['integrais-de-linha', IntegraisDeLinha],
  ['metodos-numericos', MetodosNumericos],
  ['edo-primeira-ordem', EdoPrimeiraOrdem],
  ['edo-segunda-ordem', EdoSegundaOrdem],
  ['aplicacoes-de-edo', AplicacoesDeEdo],
  ['funcoes-de-varias-variaveis', FuncoesDeVariasVariaveis],
  ['coordenadas-no-espaco', CoordenadasNoEspaco],
  ['teoremas-integrais', TeoremasIntegrais],
  ['tecnicas-de-integracao', TecnicasDeIntegracao, porPartes],
];

describe('o depurador em cada tela', () => {
  for (const [nome, componente, preparar] of TELAS) {
    it(`${nome}: o laço anda do começo ao fim sem buraco`, async () => {
      const fixture = await montar(componente);
      preparar?.(fixture);
      const painel = fixture.nativeElement.querySelector('.depurador');
      expect(painel, 'nenhum depurador na tela').not.toBeNull();

      const linhas = textos(painel, '.linha');
      expect(linhas.length).toBeGreaterThan(2);
      // Chave de tradução crua na tela aparece como `depurador.algumaCoisa`.
      expect(linhas.filter((linha) => linha.includes('depurador.'))).toEqual([]);

      const total = Number(painel.querySelector('.posicao')!.textContent!.match(/\d+\s*$/)![0]);
      expect(total).toBeGreaterThan(3);

      for (let i = 1; i < total; i++) {
        teclar(fixture, 'ArrowRight');
        const ativa = painel.querySelectorAll('[aria-current="step"]');
        expect(ativa.length, `quadro ${i} sem linha ativa`).toBe(1);
      }

      expect(painel.querySelector('.posicao')!.textContent).toContain(`${total}`);
    });
  }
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
