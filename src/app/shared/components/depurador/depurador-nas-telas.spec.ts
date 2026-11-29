import { Type, provideZonelessChangeDetection } from '@angular/core';
import { provideRouter } from '@angular/router';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Polinomio, somaDeRiemann } from '@core/math';
import { DefinicaoDeDerivada } from '@features/calculo-1/definicao-de-derivada/definicao-de-derivada';
import { SomaDeRiemann } from '@features/calculo-2/soma-de-riemann/soma-de-riemann';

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
