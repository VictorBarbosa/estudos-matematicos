import { Type, provideZonelessChangeDetection } from '@angular/core';
import { provideRouter } from '@angular/router';
import { TestBed } from '@angular/core/testing';
import { I18nService } from '@core/i18n/services/i18n.service';
import { Idioma } from '@core/i18n/models/i18n.model';
import { DefinicaoDeDerivada } from '@features/calculo-1/definicao-de-derivada/definicao-de-derivada';
import { Limites } from '@features/calculo-1/limites/limites';
import { SomaDeRiemann } from '@features/calculo-2/soma-de-riemann/soma-de-riemann';

/**
 * O pseudo-código nas três línguas.
 *
 * A regra do desenho é que a notação — `S`, `Δx`, `yᵢ`, `h` — é igual nas três
 * por direito, e só as palavras estruturais mudam. Os dois lados disso podem
 * quebrar em silêncio: uma linha que esqueceu de ser traduzida aparece em
 * português na tela francesa, e um símbolo «traduzido» vira notação errada.
 */
async function linhasEm(componente: Type<unknown>, idioma: Idioma): Promise<string[]> {
  TestBed.resetTestingModule();
  await TestBed.configureTestingModule({
    imports: [componente],
    providers: [provideZonelessChangeDetection(), provideRouter([])],
  }).compileComponents();

  const i18n = TestBed.inject(I18nService);
  i18n.idioma.set(idioma);

  // O francês e o inglês não vêm no pacote inicial: são baixados quando
  // escolhidos, e até chegarem a tela segue em português de propósito.
  //
  // A espera é generosa de propósito. No caso comum o módulo já está em cache e
  // a primeira volta resolve; sob carga — a suíte roda em paralelo — a
  // importação dinâmica pode levar bem mais que um tique, e contar tiques
  // transformaria este teste num que falha uma rodada sim, outra não.
  const limite = Date.now() + 10_000;
  while (!i18n.carregado() && Date.now() < limite) {
    await new Promise((pronto) => setTimeout(pronto, 10));
  }
  expect(i18n.carregado(), `dicionário ${idioma} não chegou em 10 s`).toBe(true);

  const fixture = TestBed.createComponent(componente);
  fixture.detectChanges();

  return [...fixture.nativeElement.querySelectorAll('.depurador .linha')].map((linha: Element) =>
    linha.textContent!.trim(),
  );
}

describe('o pseudo-código nas três línguas', () => {
  it('a soma de Riemann traduz as palavras e preserva os símbolos', async () => {
    expect(await linhasEm(SomaDeRiemann, 'fr')).toEqual([
      'Δx ← (b − a) / n',
      'S ← 0',
      'pour i de 1 à n :',
      'yᵢ ← f(xᵢ)',
      'S ← S + yᵢ · Δx',
      'renvoyer S',
    ]);

    expect(await linhasEm(SomaDeRiemann, 'en')).toEqual([
      'Δx ← (b − a) / n',
      'S ← 0',
      'for i from 1 to n:',
      'yᵢ ← f(xᵢ)',
      'S ← S + yᵢ · Δx',
      'return S',
    ]);
  });

  it('a secante e o limite também mudam de língua', async () => {
    expect(await linhasEm(DefinicaoDeDerivada, 'fr')).toContain('tant que h > 0 :');
    expect(await linhasEm(DefinicaoDeDerivada, 'en')).toContain('while h > 0:');
    expect(await linhasEm(Limites, 'fr')).toContain('tant que d > 0 :');
    expect(await linhasEm(Limites, 'en')).toContain('while d > 0:');
  });

  it('nenhuma linha fica em português quando a tela está em outra língua', async () => {
    for (const idioma of ['fr', 'en'] as const) {
      const portugues = await linhasEm(SomaDeRiemann, 'pt');
      const outra = await linhasEm(SomaDeRiemann, idioma);
      const diferentes = outra.filter((linha, i) => linha !== portugues[i]);

      // Duas linhas têm palavra: o `para` e o `devolve`. O resto é notação.
      expect(diferentes.length, idioma).toBe(2);
    }
  });
});
