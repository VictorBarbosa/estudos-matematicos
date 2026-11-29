import { TestBed } from '@angular/core/testing';
import { MovimentoService } from '@core/dispositivo/services/movimento.service';

/**
 * O serviço existe para parar um temporizador, então o que importa é que ele
 * leia a preferência e que sobreviva a um ambiente sem `matchMedia` — o jsdom
 * de alguns testes e qualquer renderização fora do navegador.
 */
describe('MovimentoService', () => {
  const original = window.matchMedia;

  afterEach(() => {
    window.matchMedia = original;
  });

  function fingirPreferencia(reduz: boolean, aoMudar?: (ouvinte: (e: MediaQueryListEvent) => void) => void) {
    window.matchMedia = ((consulta: string) =>
      ({
        matches: reduz,
        media: consulta,
        addEventListener: (_: string, ouvinte: (e: MediaQueryListEvent) => void) => aoMudar?.(ouvinte),
        removeEventListener: () => undefined,
      }) as unknown as MediaQueryList) as typeof window.matchMedia;

    TestBed.resetTestingModule();
    return TestBed.inject(MovimentoService);
  }

  it('lê a preferência do sistema', () => {
    expect(fingirPreferencia(true).reduzido()).toBe(true);
    expect(fingirPreferencia(false).reduzido()).toBe(false);
  });

  it('acompanha a preferência ligada com a tela já aberta', () => {
    let avisar: ((e: MediaQueryListEvent) => void) | undefined;
    const servico = fingirPreferencia(false, (ouvinte) => (avisar = ouvinte));

    expect(servico.reduzido()).toBe(false);
    avisar?.({ matches: true } as MediaQueryListEvent);
    expect(servico.reduzido()).toBe(true);
  });

  it('sem matchMedia, não reduz nada e não quebra', () => {
    window.matchMedia = undefined as unknown as typeof window.matchMedia;
    TestBed.resetTestingModule();

    expect(TestBed.inject(MovimentoService).reduzido()).toBe(false);
  });
});
