import { DOCUMENT } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  computed,
  effect,
  inject,
  input,
  model,
  signal,
  untracked,
} from '@angular/core';
import { I18nService } from '@core/i18n/services/i18n.service';
import { MovimentoService } from '@core/dispositivo/services/movimento.service';
import { Formula } from '@shared/components/formula/formula';
import {
  LinhaPseudo,
  Quadro,
  RITMOS,
  RITMOS_ORDENADOS,
  Ritmo,
} from '@shared/components/depurador/models/depurador.model';

/** Com movimento reduzido, nenhum quadro passa mais rápido do que isto. */
const INTERVALO_MINIMO_REDUZIDO = 1600;

/**
 * Um depurador: o laço rodando passo a passo, com o código, as variáveis e o
 * desenho lado a lado.
 *
 * ## O que ele NÃO sabe
 *
 * Matemática. Ele recebe uma lista de quadros já prontos, anda nela e avisa em
 * que quadro está; quem desenha é a página, pela projeção `[palco]`, lendo o
 * mesmo índice. É por isso que o mesmo componente serve para somar retângulos
 * e para encolher o `h` de uma secante sem uma linha de `if` aqui dentro.
 *
 * ## Quando ele para sozinho
 *
 * Ao chegar ao fim; quando a lista de quadros muda (o aluno mexeu no `n`);
 * quando a aba do navegador some; e quando o painel deixa de estar visível —
 * que é o caso real de `topico-layout`, onde trocar para «Treinar» apenas
 * ESCONDE o painel de exploração em vez de destruí-lo. Sem essa última, o
 * temporizador continuaria rodando atrás do exercício.
 */
@Component({
  selector: 'app-depurador',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [Formula],
  templateUrl: './depurador.html',
  styleUrl: './depurador.scss',
})
export class Depurador<E = unknown> {
  protected readonly i18n = inject(I18nService);
  private readonly movimento = inject(MovimentoService);
  private readonly documento = inject(DOCUMENT);
  private readonly hospedeiro = inject(ElementRef<HTMLElement>);

  readonly quadros = input.required<readonly Quadro<E>[]>();
  readonly linhas = input.required<readonly LinhaPseudo[]>();
  /** Nome do grupo para quem navega por leitor de tela. */
  readonly rotulo = input.required<string>();

  /** O quadro corrente. A página lê isto para desenhar. */
  readonly indice = model(0);

  private readonly ligado = signal(false);
  private readonly ritmo = signal<Ritmo>('normal');
  /** A narração só fala quando a execução para: ver `narracao`. */
  private readonly parada = signal(true);

  protected readonly ritmos = RITMOS_ORDENADOS;
  protected readonly rodando = this.ligado.asReadonly();
  protected readonly ritmoAtual = this.ritmo.asReadonly();

  protected readonly total = computed(() => this.quadros().length);
  protected readonly quadro = computed<Quadro<E> | undefined>(() => this.quadros()[this.indice()]);
  protected readonly noFim = computed(() => this.indice() >= this.total() - 1);
  protected readonly reduzido = this.movimento.reduzido;

  /**
   * O que o leitor de tela ouve.
   *
   * Vazia durante a execução automática: anunciar quatro valores a cada 700 ms
   * afogaria quem depende dela. Quando o aluno para, ou dá um passo de cada
   * vez, aí sim a frase vale.
   */
  protected readonly narracao = computed(() => {
    if (!this.parada()) {
      return '';
    }

    const quadro = this.quadro();
    if (quadro === undefined) {
      return '';
    }

    const variaveis = quadro.variaveis.map((v) => `${v.nome} = ${v.valor}`).join('; ');

    return [quadro.legenda, variaveis].filter(Boolean).join('. ');
  });

  private relogio: ReturnType<typeof setInterval> | undefined;

  constructor() {
    inject(DestroyRef).onDestroy(() => {
      this.parar();
      this.olheiro?.disconnect();
      this.documento.removeEventListener('visibilitychange', this.aoTrocarDeAba);
    });

    // Trocar a lista de quadros — mexeu no n, trocou o tipo de soma — rebobina:
    // o índice antigo apontaria para outro ponto da história, ou para fora dela.
    effect(() => {
      this.quadros();
      untracked(() => {
        this.parar();
        this.indice.set(0);
      });
    });

    // Ligar «reduzir movimento» com a execução em curso tem de interrompê-la.
    effect(() => {
      if (this.movimento.reduzido()) {
        untracked(() => this.parar());
      }
    });

    this.documento.addEventListener('visibilitychange', this.aoTrocarDeAba);
    this.vigiarVisibilidade();
  }

  protected alternar(): void {
    if (this.ligado()) {
      this.parar();
    } else {
      this.tocar();
    }
  }

  /** Um quadro para frente ou para trás, sempre parando antes. */
  protected andar(passos: number): void {
    this.parar();
    this.indice.update((atual) => Math.min(this.total() - 1, Math.max(0, atual + passos)));
  }

  protected irPara(indice: number): void {
    this.parar();
    this.indice.set(Math.min(this.total() - 1, Math.max(0, indice)));
  }

  protected definirRitmo(ritmo: Ritmo): void {
    this.ritmo.set(ritmo);
    if (this.ligado()) {
      this.parar();
      this.tocar();
    }
  }

  protected aoTeclar(evento: KeyboardEvent): void {
    const acoes: Readonly<Record<string, () => void>> = {
      ' ': () => this.alternar(),
      Enter: () => this.alternar(),
      ArrowRight: () => this.andar(1),
      ArrowLeft: () => this.andar(-1),
      Home: () => this.irPara(0),
      End: () => this.irPara(this.total() - 1),
    };

    const acao = acoes[evento.key];
    if (acao === undefined) {
      return;
    }

    // Sem isto, Espaço rola a página inteira sob o painel.
    evento.preventDefault();
    acao();
  }

  private tocar(): void {
    if (this.total() === 0) {
      return;
    }

    // Tocar depois do fim recomeça: é o que se espera de um botão de play.
    if (this.noFim()) {
      this.indice.set(0);
    }

    this.ligado.set(true);
    this.parada.set(false);
    this.relogio = setInterval(() => {
      if (this.noFim()) {
        this.parar();
        return;
      }
      this.indice.update((atual) => atual + 1);
    }, this.intervalo());
  }

  private parar(): void {
    clearInterval(this.relogio);
    this.relogio = undefined;
    this.ligado.set(false);
    this.parada.set(true);
  }

  private intervalo(): number {
    const base = RITMOS[this.ritmo()];

    return this.movimento.reduzido() ? Math.max(INTERVALO_MINIMO_REDUZIDO, base) : base;
  }

  private readonly aoTrocarDeAba = (): void => {
    if (this.documento.visibilityState === 'hidden') {
      this.parar();
    }
  };

  private olheiro: IntersectionObserver | undefined;

  /**
   * Parar quando o painel sai da tela.
   *
   * `topico-layout` troca de aba com `[hidden]`, sem destruir o componente: um
   * elemento escondido não tem caixa, então deixa de intersectar, e é esse o
   * sinal que usamos. Serve também para quem rolou a página para longe.
   */
  private vigiarVisibilidade(): void {
    const janela = this.documento.defaultView;
    if (janela?.IntersectionObserver === undefined) {
      return;
    }

    this.olheiro = new janela.IntersectionObserver((entradas) => {
      if (!entradas.some((entrada) => entrada.isIntersecting)) {
        this.parar();
      }
    });

    this.olheiro.observe(this.hospedeiro.nativeElement);
  }
}
