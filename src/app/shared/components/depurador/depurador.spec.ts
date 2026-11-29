import { Component, provideZonelessChangeDetection, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MovimentoService } from '@core/dispositivo/services/movimento.service';
import { Depurador } from '@shared/components/depurador/depurador';
import { LinhaPseudo, Quadro, RITMOS } from '@shared/components/depurador/models/depurador.model';

/**
 * O depurador não sabe matemática, então o teste também não precisa saber:
 * quadros inventados bastam, e deixam claro o que está sendo medido — o
 * andamento no tempo, a parada e o teclado.
 */
const LINHAS: readonly LinhaPseudo[] = [{ texto: 'S ← 0' }, { texto: 'S ← S + 1', recuo: 1 }];

function quadros(quantos: number): readonly Quadro<number>[] {
  return Array.from({ length: quantos }, (_, i) => ({
    linha: i === 0 ? 0 : 1,
    variaveis: [{ nome: 'S', valor: String(i), mudou: i > 0 }],
    legenda: `passo ${i}`,
    estado: i,
  }));
}

/** Um movimento que o teste controla, para exercitar a preferência do sistema. */
class MovimentoFalso {
  readonly interno = signal(false);
  readonly reduzido = this.interno.asReadonly();
}

@Component({
  imports: [Depurador],
  template: `
    <app-depurador [quadros]="lista()" [linhas]="linhas" [(indice)]="passo" rotulo="Teste">
      <p palco>palco</p>
    </app-depurador>
  `,
})
class Hospedeiro {
  readonly lista = signal(quadros(4));
  readonly passo = signal(0);
  readonly linhas = LINHAS;
}

describe('Depurador', () => {
  let fixture: ComponentFixture<Hospedeiro>;
  let movimento: MovimentoFalso;

  function clicar(rotulo: string): void {
    const botao = [...fixture.nativeElement.querySelectorAll('button')].find(
      (b: HTMLButtonElement) => b.getAttribute('aria-label') === rotulo,
    ) as HTMLButtonElement | undefined;

    botao!.click();
    fixture.detectChanges();
  }

  function teclar(key: string): void {
    fixture.nativeElement
      .querySelector('.depurador')!
      .dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }));
    fixture.detectChanges();
  }

  beforeEach(async () => {
    vi.useFakeTimers();
    movimento = new MovimentoFalso();

    await TestBed.configureTestingModule({
      imports: [Hospedeiro],
      providers: [
        provideZonelessChangeDetection(),
        { provide: MovimentoService, useValue: movimento },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(Hospedeiro);
    fixture.detectChanges();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('nasce parado, no primeiro quadro', () => {
    expect(fixture.componentInstance.passo()).toBe(0);

    vi.advanceTimersByTime(RITMOS.normal * 5);
    fixture.detectChanges();

    expect(fixture.componentInstance.passo()).toBe(0);
  });

  it('executando, avança um quadro por intervalo e para sozinho no fim', () => {
    clicar('Executar');

    vi.advanceTimersByTime(RITMOS.normal);
    fixture.detectChanges();
    expect(fixture.componentInstance.passo()).toBe(1);

    // Mais tempo do que a execução inteira: tem de parar no último, não dar a volta.
    vi.advanceTimersByTime(RITMOS.normal * 10);
    fixture.detectChanges();
    expect(fixture.componentInstance.passo()).toBe(3);

    const principal = fixture.nativeElement.querySelector('.principal')!;
    expect(principal.getAttribute('aria-label')).toBe('Executar');
  });

  it('o passo manual pausa a execução', () => {
    clicar('Executar');
    clicar('Próximo quadro');

    const antes = fixture.componentInstance.passo();
    vi.advanceTimersByTime(RITMOS.normal * 3);
    fixture.detectChanges();

    expect(fixture.componentInstance.passo()).toBe(antes);
  });

  it('trocar a lista de quadros rebobina e para', () => {
    clicar('Executar');
    vi.advanceTimersByTime(RITMOS.normal * 2);
    fixture.detectChanges();
    expect(fixture.componentInstance.passo()).toBeGreaterThan(0);

    fixture.componentInstance.lista.set(quadros(6));
    fixture.detectChanges();
    expect(fixture.componentInstance.passo()).toBe(0);

    vi.advanceTimersByTime(RITMOS.normal * 3);
    fixture.detectChanges();
    expect(fixture.componentInstance.passo()).toBe(0);
  });

  it('pedir menos movimento interrompe a execução em curso', () => {
    clicar('Executar');
    movimento.interno.set(true);
    fixture.detectChanges();

    const antes = fixture.componentInstance.passo();
    vi.advanceTimersByTime(RITMOS.normal * 4);
    fixture.detectChanges();

    expect(fixture.componentInstance.passo()).toBe(antes);
  });

  it('o teclado anda, alterna e vai às pontas', () => {
    teclar('ArrowRight');
    expect(fixture.componentInstance.passo()).toBe(1);

    teclar('ArrowLeft');
    expect(fixture.componentInstance.passo()).toBe(0);

    teclar('End');
    expect(fixture.componentInstance.passo()).toBe(3);

    teclar('Home');
    expect(fixture.componentInstance.passo()).toBe(0);

    teclar(' ');
    vi.advanceTimersByTime(RITMOS.normal);
    fixture.detectChanges();
    expect(fixture.componentInstance.passo()).toBe(1);
  });

  it('a linha em execução é marcada como etapa corrente', () => {
    teclar('ArrowRight');

    const ativas = fixture.nativeElement.querySelectorAll('[aria-current="step"]');
    expect(ativas.length).toBe(1);
    expect(ativas[0].textContent.trim()).toBe('S ← S + 1');
  });

  it('destruir o componente desliga o relógio', () => {
    clicar('Executar');
    fixture.destroy();

    expect(() => vi.advanceTimersByTime(RITMOS.normal * 5)).not.toThrow();
    expect(vi.getTimerCount()).toBe(0);
  });
});
