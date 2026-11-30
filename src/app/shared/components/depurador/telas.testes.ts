import { Type, provideZonelessChangeDetection } from '@angular/core';
import { provideRouter } from '@angular/router';
import { ComponentFixture, TestBed } from '@angular/core/testing';

/**
 * As ferramentas que os testes de tela do depurador compartilham.
 *
 * Nenhum código de produção importa este arquivo; ele existe para que as telas
 * possam ser conferidas em VÁRIOS arquivos de teste em vez de um só. Montar as
 * trinta e duas num arquivo só fazia dele o mais pesado da suíte, e num runner
 * de duas CPUs isso é como se escreve um teste que estoura o tempo — o mesmo
 * tropeço que o `vitest.config.ts` já conta.
 *
 * ## Por que o sufixo `.testes.ts`
 *
 * Ele usa `it` e `expect`, que só existem sob o runner. O `tsconfig.app.json`
 * excluía apenas `*.spec.ts`, então um auxiliar com outro nome ia parar no
 * build de produção e o derrubava com «Cannot find name 'it'» — os testes
 * passavam e o deploy caía. Chamar `*.spec.ts` também não serve: o Vitest
 * carregaria o arquivo como suíte, e quem o importasse rodaria os testes dele
 * de novo. Daí o sufixo próprio, excluído do build e incluído no tsconfig dos
 * testes.
 */

/** Uma tela a conferir: o nome do tópico, o componente e um preparo opcional. */
export type Tela = readonly [string, Type<unknown>, ((f: ComponentFixture<unknown>) => void)?];

export async function montar<T>(componente: Type<T>): Promise<ComponentFixture<T>> {
  await TestBed.configureTestingModule({
    imports: [componente],
    providers: [provideZonelessChangeDetection(), provideRouter([])],
  }).compileComponents();

  const fixture = TestBed.createComponent(componente);
  fixture.detectChanges();
  return fixture;
}

export const textos = (raiz: Element, selecao: string): string[] =>
  [...raiz.querySelectorAll(selecao)].map((e) => e.textContent!.trim().replace(/\s+/g, ' '));

export function teclar(fixture: ComponentFixture<unknown>, key: string): Element {
  const painel = fixture.nativeElement.querySelector('.depurador')!;
  painel.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true }));
  fixture.detectChanges();
  return painel;
}

/**
 * Em técnicas de integração o depurador só existe na aba «por partes»: a
 * substituição é uma reescrita só, e fingir um laço ali seria enfeite.
 */
export function porPartes(fixture: ComponentFixture<unknown>): void {
  const botoes = [...fixture.nativeElement.querySelectorAll('.seletor-pills button')];
  (botoes[1] as HTMLButtonElement).click();
  fixture.detectChanges();
}

/**
 * O laço anda do começo ao fim sem buraco?
 *
 * Seis quadros, e não todos: que TODO quadro aponte para uma linha existente é
 * coisa dos testes dos construtores, que não montam tela nenhuma e custam
 * milissegundos. Aqui o que se prova é a solda — a ligação do template e o
 * desenho reagindo ao índice.
 */
export function conferirTela(tela: Tela): void {
  const [nome, componente, preparar] = tela;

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

    for (let i = 1; i < Math.min(total, 6); i++) {
      teclar(fixture, 'ArrowRight');
      expect(painel.querySelectorAll('[aria-current="step"]').length, `quadro ${i}`).toBe(1);
    }

    teclar(fixture, 'End');
    expect(painel.querySelectorAll('[aria-current="step"]').length).toBe(1);
    expect(painel.querySelector('.posicao')!.textContent).toContain(`${total}`);
  });
}
