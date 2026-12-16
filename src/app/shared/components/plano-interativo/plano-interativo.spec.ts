import { Component, provideZonelessChangeDetection, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import type { PalcoGrafico } from '@core/laboratorio/palco/palco';
import { PlanoInterativo } from '@shared/components/plano-interativo/plano-interativo';

/**
 * O plano interativo, pelo que ele promete: encaixar na grade, andar pelo
 * teclado, anunciar a coordenada e publicar a resposta em texto canônico.
 *
 * O arrasto por ponteiro não entra aqui: ele depende de `getScreenCTM`, que o
 * jsdom não implementa. O que o teste cobre é a mesma função de movimento que o
 * arrasto usa, acionada pelo teclado — se ela estiver certa, o que falta é só o
 * caminho do pixel até ela.
 */
const PALCO: PalcoGrafico = {
  dominio: { xMin: -5, xMax: 5, yMin: -5, yMax: 5 },
  passoGrade: 0.5,
  alcas: [
    { id: 'a', rotulo: 'A', x: 0, y: 0 },
    { id: 'b', rotulo: 'B', x: 2, y: 1 },
  ],
  leitura: 'reta',
};

@Component({
  imports: [PlanoInterativo],
  template: `<app-plano-interativo [palco]="palco()" [(resposta)]="resposta" />`,
})
class Hospedeiro {
  readonly palco = signal<PalcoGrafico>(PALCO);
  readonly resposta = signal('');
}

describe('PlanoInterativo', () => {
  let fixture: ComponentFixture<Hospedeiro>;

  const pegas = (): HTMLElement[] => [...fixture.nativeElement.querySelectorAll('.pega')];

  function teclar(indice: number, key: string): void {
    pegas()[indice]!.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }));
    fixture.detectChanges();
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Hospedeiro],
      providers: [provideZonelessChangeDetection()],
    }).compileComponents();

    fixture = TestBed.createComponent(Hospedeiro);
    fixture.detectChanges();
  });

  it('publica a resposta em texto canônico assim que o palco chega', () => {
    expect(fixture.componentInstance.resposta()).toBe('reta(0,0)(2,1)');
  });

  it('desenha uma alça por ponto declarado, cada uma focável', () => {
    expect(pegas().length).toBe(2);
    for (const pega of pegas()) {
      expect(pega.getAttribute('tabindex')).toBe('0');
      expect(pega.getAttribute('role')).toBe('slider');
    }
  });

  it('as setas movem um passo da grade', () => {
    teclar(0, 'ArrowRight');
    expect(fixture.componentInstance.resposta()).toBe('reta(0.5,0)(2,1)');

    teclar(0, 'ArrowUp');
    expect(fixture.componentInstance.resposta()).toBe('reta(0.5,0.5)(2,1)');

    teclar(0, 'ArrowLeft');
    teclar(0, 'ArrowDown');
    expect(fixture.componentInstance.resposta()).toBe('reta(0,0)(2,1)');
  });

  it('Home devolve a alça ao lugar de origem', () => {
    teclar(1, 'ArrowRight');
    teclar(1, 'ArrowRight');
    expect(fixture.componentInstance.resposta()).toBe('reta(0,0)(3,1)');

    teclar(1, 'Home');
    expect(fixture.componentInstance.resposta()).toBe('reta(0,0)(2,1)');
  });

  it('a alça não sai do domínio', () => {
    for (let i = 0; i < 40; i++) {
      teclar(0, 'ArrowLeft');
    }

    expect(fixture.componentInstance.resposta()).toBe('reta(-5,0)(2,1)');
  });

  /** O trilho tira um grau de liberdade que a matemática não tem. */
  it('alça presa ao eixo x não sobe', () => {
    fixture.componentInstance.palco.set({
      ...PALCO,
      leitura: 'ponto',
      alcas: [{ id: 'a', rotulo: 'assíntota', x: 1, y: 0, trilho: 'x' }],
    });
    fixture.detectChanges();

    teclar(0, 'ArrowUp');
    expect(fixture.componentInstance.resposta()).toBe('ponto(1,0)');

    teclar(0, 'ArrowRight');
    expect(fixture.componentInstance.resposta()).toBe('ponto(1.5,0)');
  });

  it('cada alça anuncia a própria coordenada', () => {
    expect(pegas()[1]!.getAttribute('aria-valuetext')).toBe('B: (2, 1)');

    teclar(1, 'ArrowUp');
    expect(pegas()[1]!.getAttribute('aria-valuetext')).toBe('B: (2, 1,5)');
  });

  /** Exercício novo começa do zero, e não herda o desenho do anterior. */
  it('trocar o palco recoloca as alças no lugar de origem', () => {
    teclar(0, 'ArrowRight');
    expect(fixture.componentInstance.resposta()).toBe('reta(0.5,0)(2,1)');

    fixture.componentInstance.palco.set({
      ...PALCO,
      alcas: [
        { id: 'a', rotulo: 'A', x: -2, y: -2 },
        { id: 'b', rotulo: 'B', x: 1, y: 1 },
      ],
    });
    fixture.detectChanges();

    expect(fixture.componentInstance.resposta()).toBe('reta(-2,-2)(1,1)');
  });

  it('na circunferência, a resposta é centro e raio', () => {
    fixture.componentInstance.palco.set({
      ...PALCO,
      leitura: 'circunferencia',
      alcas: [
        { id: 'centro', rotulo: 'centro', x: 1, y: -2 },
        { id: 'borda', rotulo: 'borda', x: 4, y: -2 },
      ],
    });
    fixture.detectChanges();

    expect(fixture.componentInstance.resposta()).toBe('circ(1,-2)3');
  });
});
