import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import {
  Quadrica,
  avaliarQuadrica,
  integralDuplaComPassos,
  integralNumerica,
  quadricaParaTex,
} from '@core/math';
import { TeoriaService } from '@core/teoria/services/teoria.service';
import { TopicoLayout } from '@layout/topico-layout/topico-layout';
import { AreaTreino } from '@shared/components/area-treino/area-treino';
import { ConceitosTopico } from '@shared/components/conceitos-topico/conceitos-topico';
import { ControleParametro } from '@shared/components/controle-parametro/controle-parametro';
import { Formula } from '@shared/components/formula/formula';
import { MathPlot } from '@shared/components/math-plot/math-plot';
import { AreaPlot, CurvaPlot } from '@shared/components/math-plot/models/math-plot.model';
import { geradorIntegraisMultiplas } from '@features/calculo-3/integrais-multiplas/integrais-multiplas.gerador';
import { TEORIA_MULTIPLAS } from '@features/calculo-3/integrais-multiplas/integrais-multiplas.teoria';
import { I18nService } from '@core/i18n/services/i18n.service';
import { textoLocal } from '@core/i18n/textos-locais';
import textos from '@features/calculo-3/integrais-multiplas/integrais-multiplas.i18n.json';
import { Depurador } from '@shared/components/depurador/depurador';
import { LinhaPseudo } from '@shared/components/depurador/models/depurador.model';
import { linhasDaVarredura } from '@shared/components/depurador/construtores/linhas';
import {
  limitesIguais,
  quadrosDaVarredura,
} from '@shared/components/depurador/construtores/varredura-quadros';

@Component({
  selector: 'app-integrais-multiplas',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [AreaTreino, ConceitosTopico, ControleParametro, Depurador, Formula, MathPlot, TopicoLayout],
  templateUrl: './integrais-multiplas.html',
  styleUrl: './integrais-multiplas.scss',
})
export class IntegraisMultiplas {
  protected readonly gerador = geradorIntegraisMultiplas;
  protected readonly conceitos = TEORIA_MULTIPLAS.map((teoria) => teoria.id);
  protected readonly i18n = inject(I18nService);
  protected readonly texto = textoLocal(textos);

  protected readonly a = signal(1);
  protected readonly b = signal(1);
  protected readonly constante = signal(4);
  protected readonly x0 = signal(0);
  protected readonly x1 = signal(2);
  protected readonly y0 = signal(0);
  protected readonly y1 = signal(2);
  /** O y em que a integral interna é mostrada, fatia a fatia. */
  protected readonly yDaFatia = signal(1);

  protected readonly funcao = computed<Quadrica>(() => ({
    a: this.a(),
    b: this.b(),
    c: 0,
    d: 0,
    e: 0,
    f0: this.constante(),
  }));

  protected readonly funcaoTex = computed(() => `f(x,y) = ${quadricaParaTex(this.funcao())}`);

  protected readonly integral = computed(
    () =>
      integralDuplaComPassos(this.funcao(), this.x0(), this.x1(), this.y0(), this.y1()).resultado,
  );

  protected readonly area = computed(() => (this.x1() - this.x0()) * (this.y1() - this.y0()));

  protected readonly media = computed(() => this.integral() / this.area());

  /** A integral da fatia atual: a integral interna, isolada. */
  protected readonly fatia = computed(() => {
    const q = this.funcao();
    const y = this.yDaFatia();
    const [x0, x1] = [this.x0(), this.x1()];

    return (q.a * (x1 ** 3 - x0 ** 3)) / 3 + (q.b * y * y + q.f0) * (x1 - x0);
  });

  protected readonly curvas = computed<readonly CurvaPlot[]>(() => {
    const q = this.funcao();
    return [
      {
        fn: (x) => avaliarQuadrica(q, x, this.yDaFatia()),
        cor: 'serie-1',
        rotulo: `fatia em y = ${this.yDaFatia()}`,
      },
    ];
  });

  protected readonly areas = computed<readonly AreaPlot[]>(() => {
    const q = this.funcao();
    return [
      {
        fn: (x) => avaliarQuadrica(q, x, this.yDaFatia()),
        de: this.x0(),
        ate: this.x1(),
        cor: 'acento',
      },
    ];
  });

  protected readonly dominio = computed(() => ({
    xMin: this.x0() - 1,
    xMax: this.x1() + 1,
    yMin: 0,
  }));

  protected readonly descricaoGrafico = computed(() =>
    this.texto('descricaoGrafico', { y: this.yDaFatia() }),
  );

  /**
   * O passo a passo da integral dupla: uma fatia de cada vez.
   *
   * É a ideia inteira do teorema de Fubini vista acontecer. Cada parada fixa um
   * y, integra em x — a área daquela fatia — e soma ao volume. O gráfico mostra
   * a fatia corrente, não a superfície: é assim que a conta é de fato feita.
   */
  protected readonly passo = signal(0);

  /** A área da fatia num dado y: a integral interna, em x. */
  private readonly areaDaFatiaEm = computed<(y: number) => number>(() => {
    const q = this.funcao();
    const [x0, x1] = [this.x0(), this.x1()];
    return (y: number) => integralNumerica((x: number) => avaliarQuadrica(q, x, y), x0, x1);
  });

  protected readonly quadrosDoLaco = computed(() =>
    quadrosDaVarredura(
      this.areaDaFatiaEm(),
      this.y0(),
      limitesIguais(this.y0(), this.y1(), 10),
      (valor) => this.formatar(valor),
    ),
  );

  protected readonly linhasDoLaco = computed<readonly LinhaPseudo[]>(() =>
    linhasDaVarredura((chave) => this.i18n.t(chave)),
  );

  private readonly estadoDoPasso = computed(() => this.quadrosDoLaco()[this.passo()]?.estado);

  /** A fatia do passo corrente, com a área que ela contribui pintada. */
  protected readonly curvasDoPasso = computed<readonly CurvaPlot[]>(() => {
    const q = this.funcao();
    const y = this.estadoDoPasso()?.ate ?? this.y0();

    return [{ fn: (x: number) => avaliarQuadrica(q, x, y), cor: 'serie-1' as const }];
  });

  protected readonly areasDoPasso = computed<readonly AreaPlot[]>(() => {
    const q = this.funcao();
    const y = this.estadoDoPasso()?.ate ?? this.y0();

    return [
      {
        fn: (x: number) => avaliarQuadrica(q, x, y),
        de: this.x0(),
        ate: this.x1(),
        cor: 'acento' as const,
      },
    ];
  });

  protected readonly descricaoDoPasso = computed(() =>
    this.i18n.t('depurador.descricaoVarredura', {
      de: this.formatar(this.y0()),
      ate: this.formatar(this.estadoDoPasso()?.ate ?? this.y0()),
      area: this.formatar(this.estadoDoPasso()?.area ?? 0),
    }),
  );

  constructor() {
    inject(TeoriaService).registrar(TEORIA_MULTIPLAS);
  }

  protected formatar(valor: number): string {
    return Number(valor.toFixed(4)).toLocaleString('pt-BR', { maximumFractionDigits: 4 });
  }
}
