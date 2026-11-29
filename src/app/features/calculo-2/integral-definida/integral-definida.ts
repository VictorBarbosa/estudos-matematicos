import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { Polinomio, integralNumerica, somaDeRiemann } from '@core/math';
import { TeoriaService } from '@core/teoria/services/teoria.service';
import { TopicoLayout } from '@layout/topico-layout/topico-layout';
import { AreaTreino } from '@shared/components/area-treino/area-treino';
import { ConceitosTopico } from '@shared/components/conceitos-topico/conceitos-topico';
import { ControleParametro } from '@shared/components/controle-parametro/controle-parametro';
import { Formula } from '@shared/components/formula/formula';
import { MathPlot } from '@shared/components/math-plot/math-plot';
import {
  AreaPlot,
  CurvaPlot,
  PontoPlot,
} from '@shared/components/math-plot/models/math-plot.model';
import { I18nService } from '@core/i18n/services/i18n.service';
import { textoLocal } from '@core/i18n/textos-locais';
import textos from '@features/calculo-2/integral-definida/integral-definida.i18n.json';
import { geradorDefinida } from '@features/calculo-2/integral-definida/integral-definida.gerador';
import { TEORIA_DEFINIDA } from '@features/calculo-2/integral-definida/integral-definida.teoria';
import { Depurador } from '@shared/components/depurador/depurador';
import { LinhaPseudo } from '@shared/components/depurador/models/depurador.model';
import { linhasDaVarredura } from '@shared/components/depurador/construtores/linhas';
import {
  limitesIguais,
  quadrosDaVarredura,
} from '@shared/components/depurador/construtores/varredura-quadros';

@Component({
  selector: 'app-integral-definida',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [AreaTreino, ConceitosTopico, ControleParametro, Depurador, Formula, MathPlot, TopicoLayout],
  templateUrl: './integral-definida.html',
  styleUrl: './integral-definida.scss',
})
export class IntegralDefinida {
  protected readonly i18n = inject(I18nService);
  protected readonly texto = textoLocal(textos);
  protected readonly gerador = geradorDefinida;
  protected readonly conceitos = TEORIA_DEFINIDA.map((teoria) => teoria.id);

  protected readonly a = signal(1);
  protected readonly b = signal(0);
  protected readonly c = signal(0);
  protected readonly de = signal(-1);
  protected readonly ate = signal(2);

  protected readonly funcao = computed(() => Polinomio.de(this.c(), this.b(), this.a()));

  protected readonly fn = computed(() => {
    const p = this.funcao();
    return (x: number) => p.avaliar(x);
  });

  /**
   * O valor da integral, por somas cada vez mais finas.
   *
   * Aqui a integral é apresentada como ela é definida — um limite de somas de
   * Riemann —, e não por F(b) − F(a): o Teorema Fundamental só aparece duas
   * etapas adiante na trilha, e usá-lo aqui era cobrar o que ainda não havia
   * sido ensinado.
   */
  protected readonly comSinal = computed(() => integralNumerica(this.fn(), this.de(), this.ate()));

  /** A convergência das somas de Riemann, para ver o limite acontecendo. */
  protected readonly convergencia = computed(() => {
    const fn = this.fn();
    const de = this.de();
    const ate = this.ate();

    return [4, 10, 50, 200, 1000].map((n) => ({
      n,
      valor: somaDeRiemann(fn, de, ate, n, 'trapezio'),
    }));
  });

  /** A área geométrica soma os módulos, separando pelos pontos onde f muda de sinal. */
  protected readonly areaGeometrica = computed(() =>
    integralNumerica((x) => Math.abs(this.fn()(x)), this.de(), this.ate()),
  );

  protected readonly difereDaArea = computed(
    () => Math.abs(this.areaGeometrica() - Math.abs(this.comSinal())) > 1e-6,
  );

  protected readonly curvas = computed<readonly CurvaPlot[]>(() => [
    { fn: this.fn(), cor: 'serie-1', rotulo: 'f(x)' },
  ]);

  protected readonly areas = computed<readonly AreaPlot[]>(() => [
    { fn: this.fn(), de: this.de(), ate: this.ate(), cor: 'acento' },
  ]);

  protected readonly dominio = computed(() => {
    const folga = Math.max(1, (this.ate() - this.de()) * 0.3);
    return { xMin: this.de() - folga, xMax: this.ate() + folga };
  });

  protected readonly descricaoGrafico = computed(() =>
    this.texto('descricaoGrafico', {
      de: this.de(),
      ate: this.ate(),
      valor: this.formatar(this.comSinal()),
    }),
  );

  /** O passo a passo da área: o limite superior andando de a até b. */
  protected readonly passo = signal(0);

  protected readonly quadrosDoLaco = computed(() =>
    quadrosDaVarredura(this.fn(), this.de(), limitesIguais(this.de(), this.ate(), 10), (valor) => this.formatar(valor)),
  );

  protected readonly linhasDoLaco = computed<readonly LinhaPseudo[]>(() =>
    linhasDaVarredura((chave) => this.i18n.t(chave)),
  );

  private readonly estadoDoPasso = computed(() => this.quadrosDoLaco()[this.passo()]?.estado);

  /**
   * A curva da área acumulada, nascendo junto com a varredura.
   *
   * A integral definida é um número, e é por isso que ela é fácil de decorar e
   * difícil de entender. Desenhar `A(x)` crescendo enquanto a região é pintada
   * mostra que o número é só o último ponto de uma função — e que, abaixo do
   * eixo, ela DESCE, que é o assunto da «área com sinal».
   */
  protected readonly curvasDoPasso = computed<readonly CurvaPlot[]>(() => {
    const f = this.fn();
    const de = this.de();
    const ate = this.estadoDoPasso()?.ate ?? de;

    return [
      ...this.curvas(),
      {
        fn: (x: number) => (x <= ate ? integralNumerica(f, de, x) : Number.NaN),
        cor: 'acento' as const,
        tracejada: true,
        rotulo: this.i18n.t('depurador.curvaDaArea'),
      },
    ];
  });

  protected readonly pontosDoPasso = computed<readonly PontoPlot[]>(() => {
    const estado = this.estadoDoPasso();
    if (estado === undefined) {
      return [];
    }

    return [{ x: estado.ate, y: estado.area, rotulo: 'A(x)', cor: 'acento' as const }];
  });

  protected readonly areasDoPasso = computed<readonly AreaPlot[]>(() => {
    const estado = this.estadoDoPasso();
    return estado === undefined ? [] : [{ fn: this.fn(), de: this.de(), ate: estado.ate, cor: 'acento' as const }];
  });

  protected readonly descricaoDoPasso = computed(() =>
    this.i18n.t('depurador.descricaoVarredura', {
      de: this.formatar(this.de()),
      ate: this.formatar(this.estadoDoPasso()?.ate ?? this.de()),
      area: this.formatar(this.estadoDoPasso()?.area ?? 0),
    }),
  );

  constructor() {
    inject(TeoriaService).registrar(TEORIA_DEFINIDA);
  }

  protected formatar(valor: number): string {
    return Number(valor.toFixed(4)).toLocaleString('pt-BR', { maximumFractionDigits: 4 });
  }
}
