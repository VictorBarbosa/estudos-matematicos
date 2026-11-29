import { DOCUMENT } from '@angular/common';
import { TestBed } from '@angular/core/testing';
import { MovimentoService } from '@core/dispositivo/services/movimento.service';

/**
 * O serviço existe para parar um temporizador, então o que importa é que ele
 * leia a preferência, acompanhe a mudança e sobreviva a um ambiente sem
 * `matchMedia` — o jsdom de alguns testes e qualquer renderização fora do
 * navegador.
 *
 * O documento é injetado, e não mexido no global: `window.matchMedia` é
 * somente leitura quando outro teste do mesmo processo já o tocou, e o
 * resultado seria uma falha que aparece uma rodada sim, outra não.
 */
describe('MovimentoService', () => {
  function comPreferencia(
    reduz: boolean,
    aoMudar?: (ouvinte: (evento: MediaQueryListEvent) => void) => void,
  ): MovimentoService {
    const matchMedia = (consulta: string): MediaQueryList =>
      ({
        matches: reduz,
        media: consulta,
        addEventListener: (_: string, ouvinte: (e: MediaQueryListEvent) => void) =>
          aoMudar?.(ouvinte),
        removeEventListener: () => undefined,
      }) as unknown as MediaQueryList;

    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      providers: [{ provide: DOCUMENT, useValue: { defaultView: { matchMedia } } }],
    });

    return TestBed.inject(MovimentoService);
  }

  it('lê a preferência do sistema', () => {
    expect(comPreferencia(true).reduzido()).toBe(true);
    expect(comPreferencia(false).reduzido()).toBe(false);
  });

  it('acompanha a preferência ligada com a tela já aberta', () => {
    let avisar: ((evento: MediaQueryListEvent) => void) | undefined;
    const servico = comPreferencia(false, (ouvinte) => (avisar = ouvinte));

    expect(servico.reduzido()).toBe(false);
    avisar?.({ matches: true } as MediaQueryListEvent);
    expect(servico.reduzido()).toBe(true);
  });

  it('sem matchMedia, não reduz nada e não quebra', () => {
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      providers: [{ provide: DOCUMENT, useValue: { defaultView: {} } }],
    });

    expect(TestBed.inject(MovimentoService).reduzido()).toBe(false);
  });

  it('sem janela nenhuma, também não quebra', () => {
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      providers: [{ provide: DOCUMENT, useValue: { defaultView: null } }],
    });

    expect(TestBed.inject(MovimentoService).reduzido()).toBe(false);
  });
});
