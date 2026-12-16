import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  computed,
  effect,
  inject,
  input,
  signal,
  untracked,
} from '@angular/core';
import { DOCUMENT } from '@angular/common';
import { I18nService } from '@core/i18n/services/i18n.service';
import { MovimentoService } from '@core/dispositivo/services/movimento.service';
import type { CenaDeMovimento } from '@core/laboratorio/cenas/cenas';
import { MathPlot } from '@shared/components/math-plot/math-plot';
import type { PontoPlot, SegmentoPlot } from '@shared/components/math-plot/models/math-plot.model';

/** Quantas vezes por segundo o relógio avança. */
const QUADROS_POR_SEGUNDO = 20;

/** Com «reduzir movimento» ligado, não há execução automática. */
const PASSOS_DO_RASTRO = 120;

/**
 * A cena de movimento, no instante t.
 *
 * ## O que ele acrescenta
 *
 * Só o tempo. A cena é uma função pura (`estado(t)`), o desenho é do
 * `math-plot` — tema, tradução e descrição para leitor de tela de graça —, e
 * aqui mora apenas o relógio: tocar, pausar, rebobinar e arrastar o instante.
 *
 * Por isso «ir para t = 2,5» é idêntico a «chegar lá tocando»: o estado não
 * depende do caminho. É o que torna a cena testável sem relógio nenhum.
 *
 * ## Pausas obrigatórias
 *
 * Ao chegar ao fim, ao trocar de cena, quando a aba some e quando a
 * preferência de reduzir movimento está ligada. A regra de CSS que desliga
 * animações não para `setInterval` nenhum.
 */
@Component({
  selector: 'app-palco-movimento',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [MathPlot],
  templateUrl: './palco-movimento.html',
  styleUrl: './palco-movimento.scss',
})
export class PalcoMovimento {
  protected readonly i18n = inject(I18nService);
  private readonly movimento = inject(MovimentoService);
  private readonly documento = inject(DOCUMENT);

  readonly cena = input.required<CenaDeMovimento>();
  readonly altura = input(320);

  /** O instante mostrado, em segundos. */
  protected readonly t = signal(0);
  protected readonly tocando = signal(false);

  protected readonly estado = computed(() => this.cena().estado(this.t()));

  protected readonly pontos = computed<readonly PontoPlot[]>(() =>
    this.estado().corpos.map((corpo) => ({
      x: corpo.x,
      y: corpo.y,
      rotulo: corpo.rotulo,
      cor: 'acento' as const,
    })),
  );

  /** O caminho já percorrido, em pedacinhos: o corpo deixa rastro até t. */
  protected readonly segmentos = computed<readonly SegmentoPlot[]>(() => {
    const cena = this.cena();
    const setas = this.estado().setas ?? [];
    const rastro = cena.rastro;

    if (rastro === undefined) {
      return setas;
    }

    const ate = this.t();
    const pedacos: SegmentoPlot[] = [];
    const passo = cena.duracao / PASSOS_DO_RASTRO;

    for (let instante = 0; instante + passo <= ate + 1e-9; instante += passo) {
      const de = rastro.call(cena, instante);
      const para = rastro.call(cena, instante + passo);
      pedacos.push({ x1: de.x, y1: de.y, x2: para.x, y2: para.y, cor: 'serie-2' });
    }

    return [...pedacos, ...setas];
  });

  protected readonly descricao = computed(() =>
    this.estado()
      .leituras.map((leitura) => `${leitura.nome} = ${leitura.valor}`)
      .join('; '),
  );

  protected readonly noFim = computed(() => this.t() >= this.cena().duracao - 1e-9);

  private relogio: ReturnType<typeof setInterval> | undefined;

  private readonly aoTrocarDeAba = (): void => {
    if (this.documento.hidden) {
      this.parar();
    }
  };

  constructor() {
    inject(DestroyRef).onDestroy(() => {
      this.parar();
      this.documento.removeEventListener('visibilitychange', this.aoTrocarDeAba);
    });

    // Cena nova: volta ao começo e para. Herdar o instante da cena anterior
    // mostraria um corpo no meio do caminho de um movimento que não existe.
    effect(() => {
      this.cena();
      untracked(() => {
        this.parar();
        this.t.set(0);
      });
    });

    effect(() => {
      if (this.movimento.reduzido()) {
        untracked(() => this.parar());
      }
    });

    this.documento.addEventListener('visibilitychange', this.aoTrocarDeAba);
  }

  protected alternar(): void {
    if (this.tocando()) {
      this.parar();
    } else {
      this.tocar();
    }
  }

  protected rebobinar(): void {
    this.parar();
    this.t.set(0);
  }

  protected aoArrastar(evento: Event): void {
    this.parar();
    this.t.set(Number((evento.target as HTMLInputElement).value));
  }

  protected escrever(valor: number): string {
    return Number(valor.toFixed(2)).toLocaleString('pt-BR', { maximumFractionDigits: 2 });
  }

  private tocar(): void {
    const cena = this.cena();

    // Tocar depois do fim recomeça: é o que se espera de um botão de play.
    if (this.noFim()) {
      this.t.set(0);
    }

    this.tocando.set(true);
    const avanco = cena.duracao / (QUADROS_POR_SEGUNDO * 4);

    this.relogio = setInterval(() => {
      if (this.noFim()) {
        this.parar();
        return;
      }
      this.t.update((atual) => Math.min(cena.duracao, Number((atual + avanco).toFixed(4))));
    }, 1000 / QUADROS_POR_SEGUNDO);
  }

  private parar(): void {
    clearInterval(this.relogio);
    this.relogio = undefined;
    this.tocando.set(false);
  }
}
