import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { I18nService } from '@core/i18n/services/i18n.service';
import { textoLocal } from '@core/i18n/textos-locais';
import { distanciaComPassos, pontoParaTex } from '@core/math/geometria/analitica/analitica';
import { TeoriaService } from '@core/teoria/services/teoria.service';
import { TopicoLayout } from '@layout/topico-layout/topico-layout';
import { AreaTreino } from '@shared/components/area-treino/area-treino';
import { ConceitosTopico } from '@shared/components/conceitos-topico/conceitos-topico';
import { ControleParametro } from '@shared/components/controle-parametro/controle-parametro';
import { Formula } from '@shared/components/formula/formula';
import { MathPlot } from '@shared/components/math-plot/math-plot';
import { PontoPlot, SegmentoPlot } from '@shared/components/math-plot/models/math-plot.model';
import { PassoAPasso } from '@shared/components/passo-a-passo/passo-a-passo';
import textos from '@features/matematica-basica/plano-cartesiano/plano-cartesiano.i18n.json';
import { geradorPlanoCartesiano } from '@features/matematica-basica/plano-cartesiano/plano-cartesiano.gerador';
import { TEORIA_PLANO_CARTESIANO } from '@features/matematica-basica/plano-cartesiano/plano-cartesiano.teoria';

/**
 * Plano cartesiano.
 *
 * A exploração mostra P e os seus TRÊS reflexos ao mesmo tempo. É a maneira
 * mais curta de ver que os quatro quadrantes não são quatro regras: são a
 * mesma regra de sinal vista de quatro lados — e que o eixo da reflexão é o
 * que FICA, enquanto muda a coordenada do outro.
 */
@Component({
  selector: 'app-plano-cartesiano',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    AreaTreino,
    ConceitosTopico,
    ControleParametro,
    Formula,
    MathPlot,
    PassoAPasso,
    TopicoLayout,
  ],
  templateUrl: './plano-cartesiano.html',
  styleUrl: './plano-cartesiano.scss',
})
export class PlanoCartesiano {
  protected readonly i18n = inject(I18nService);
  protected readonly texto = textoLocal(textos);
  protected readonly gerador = geradorPlanoCartesiano;
  protected readonly conceitos = TEORIA_PLANO_CARTESIANO.map((teoria) => teoria.id);

  protected readonly x = signal(3);
  protected readonly y = signal(2);

  protected readonly ponto = computed(() => ({ x: this.x(), y: this.y() }));

  protected readonly pontoTex = computed(() => `P = ${pontoParaTex(this.ponto())}`);

  protected readonly quadrante = computed(() => {
    const { x, y } = this.ponto();

    // Sobre um eixo não há quadrante: uma das coordenadas é zero.
    if (x === 0 || y === 0) {
      return this.texto('noEixo');
    }

    return String(x > 0 ? (y > 0 ? 1 : 4) : y > 0 ? 2 : 3);
  });

  protected readonly ateAOrigem = computed(() =>
    distanciaComPassos({ x: 0, y: 0 }, this.ponto()),
  );

  /** P e os três reflexos: no eixo x, no eixo y e na origem. */
  protected readonly pontos = computed<readonly PontoPlot[]>(() => {
    const { x, y } = this.ponto();

    return [
      { x, y, rotulo: 'P', cor: 'acento' },
      { x, y: -y, rotulo: 'x', cor: 'serie-2' },
      { x: -x, y, rotulo: 'y', cor: 'serie-3' },
      { x: -x, y: -y, rotulo: 'O', cor: 'serie-4' },
    ];
  });

  protected readonly segmentos = computed<readonly SegmentoPlot[]>(() => {
    const { x, y } = this.ponto();

    return [{ x1: 0, y1: 0, x2: x, y2: y, seta: true, cor: 'acento' }];
  });

  protected readonly dominio = { xMin: -10, xMax: 10, yMin: -10, yMax: 10 };

  constructor() {
    inject(TeoriaService).registrar(TEORIA_PLANO_CARTESIANO);
  }
}
