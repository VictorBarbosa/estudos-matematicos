import { DOCUMENT } from '@angular/common';
import { Injectable, inject, signal } from '@angular/core';

/**
 * Quem pediu menos movimento.
 *
 * O site já respeita `prefers-reduced-motion` no CSS (`styles.scss`), mas uma
 * regra de estilo não alcança um `setInterval`: ela encurta transições, não
 * para temporizadores. O depurador de cálculo avança sozinho de quadro em
 * quadro, e isso é movimento de verdade — precisa ser perguntado em
 * TypeScript, não em folha de estilo.
 *
 * O molde é o `DispositivoService`: um sinal alimentado por `matchMedia`, com
 * ouvinte de mudança, porque a preferência pode ser ligada com a tela aberta.
 */
@Injectable({ providedIn: 'root' })
export class MovimentoService {
  private readonly documento = inject(DOCUMENT);
  private readonly janela = this.documento.defaultView;

  private readonly estado = signal(this.consultar());

  /** `true` quando o sistema pede animações reduzidas. */
  readonly reduzido = this.estado.asReadonly();

  constructor() {
    const consulta = this.janela?.matchMedia?.('(prefers-reduced-motion: reduce)');

    consulta?.addEventListener?.('change', (evento) => this.estado.set(evento.matches));
  }

  private consultar(): boolean {
    return this.janela?.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches ?? false;
  }
}
