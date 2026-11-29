import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { Polinomio, teoremaFundamentalComPassos } from '@core/math';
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
import { PassoAPasso } from '@shared/components/passo-a-passo/passo-a-passo';
import { I18nService } from '@core/i18n/services/i18n.service';
import { textoLocal } from '@core/i18n/textos-locais';
import textos from '@features/calculo-2/teorema-fundamental/teorema-fundamental.i18n.json';
import { geradorTfc } from '@features/calculo-2/teorema-fundamental/teorema-fundamental.gerador';
import { TEORIA_TFC } from '@features/calculo-2/teorema-fundamental/teorema-fundamental.teoria';
import { Depurador } from '@shared/components/depurador/depurador';
import { LinhaPseudo } from '@shared/components/depurador/models/depurador.model';
import { linhasDaVarredura } from '@shared/components/depurador/construtores/linhas';
import {
  limitesIguais,
  quadrosDaVarredura,
} from '@shared/components/depurador/construtores/varredura-quadros';

@Component({
  selector: 'app-teorema-fundamental',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    AreaTreino,
    ConceitosTopico,
    ControleParametro,
    Depurador,
    Formula,
    MathPlot,
    PassoAPasso,
    TopicoLayout,
  ],
  templateUrl: './teorema-fundamental.html',
  styleUrl: './teorema-fundamental.scss',
})
export class TeoremaFundamental {
  protected readonly i18n = inject(I18nService);
  protected readonly texto = textoLocal(textos);
  protected readonly gerador = geradorTfc;
  protected readonly conceitos = TEORIA_TFC.map((teoria) => teoria.id);

  protected readonly a = signal(1);
  protected readonly b = signal(0);
  /** O limite superior, que desliza para mostrar a área acumulando. */
  protected readonly x = signal(2);

  protected readonly funcao = computed(() => Polinomio.de(0, this.b(), this.a()));
  protected readonly acumulada = computed(() => this.funcao().integrar(0));

  protected readonly analise = computed(() =>
    teoremaFundamentalComPassos(this.funcao(), 0, this.x()),
  );

  protected readonly areaAteX = computed(() => this.acumulada().avaliar(this.x()));

  /** A altura da curva no ponto, que é a derivada da área acumulada. */
  protected readonly alturaNoPonto = computed(() => this.funcao().avaliar(this.x()));

  protected readonly curvas = computed<readonly CurvaPlot[]>(() => {
    const f = this.funcao();
    const area = this.acumulada();

    return [
      { fn: (t) => f.avaliar(t), cor: 'serie-1', rotulo: 'f(x)' },
      { fn: (t) => area.avaliar(t), cor: 'acento', rotulo: this.texto('areaAcumuladaCurva') },
    ];
  });

  protected readonly areas = computed<readonly AreaPlot[]>(() => [
    { fn: (t) => this.funcao().avaliar(t), de: 0, ate: this.x(), cor: 'serie-1' },
  ]);

  protected readonly pontos = computed<readonly PontoPlot[]>(() => [
    {
      x: this.x(),
      y: this.areaAteX(),
      rotulo: `A(${this.x()}) = ${this.formatar(this.areaAteX())}`,
      cor: 'acento',
    },
    {
      x: this.x(),
      y: this.alturaNoPonto(),
      rotulo: `f(${this.x()}) = ${this.formatar(this.alturaNoPonto())}`,
      cor: 'serie-1',
    },
  ]);

  protected readonly dominio = computed(() => ({ xMin: -1, xMax: 5 }));

  protected readonly descricaoGrafico = computed(() =>
    this.texto('descricaoGrafico', {
      x: this.x(),
      area: this.formatar(this.areaAteX()),
      altura: this.formatar(this.alturaNoPonto()),
    }),
  );

  /** O passo a passo da área: o limite superior andando de a até b. */
  protected readonly passo = signal(0);

  protected readonly quadrosDoLaco = computed(() =>
    quadrosDaVarredura((valor) => this.funcao().avaliar(valor), 0, limitesIguais(0, 5, 10), (valor) => this.formatar(valor)),
  );

  protected readonly linhasDoLaco = computed<readonly LinhaPseudo[]>(() =>
    linhasDaVarredura((chave) => this.i18n.t(chave)),
  );

  private readonly estadoDoPasso = computed(() => this.quadrosDoLaco()[this.passo()]?.estado);

  /**
   * A curva da área acumulada NASCENDO, em vez de já desenhada.
   *
   * É o coração do teorema, e desenhá-la inteira desde o começo o esconde: a
   * curva de cima não é um dado, é o rastro que a área de baixo vai deixando.
   * Devolver `NaN` adiante do ponto da varredura faz o `math-plot` cortar o
   * traço ali — a mesma mecânica que ele já usa para assíntotas.
   */
  protected readonly curvasDoPasso = computed<readonly CurvaPlot[]>(() => {
    const f = this.funcao();
    const area = this.acumulada();
    const ate = this.estadoDoPasso()?.ate ?? 0;

    return [
      { fn: (t: number) => f.avaliar(t), cor: 'serie-1' as const, rotulo: 'f(x)' },
      {
        fn: (t: number) => (t <= ate ? area.avaliar(t) : Number.NaN),
        cor: 'acento' as const,
        rotulo: this.texto('areaAcumuladaCurva'),
      },
    ];
  });

  /** Os dois pontos que o teorema liga: a altura embaixo e a área em cima. */
  protected readonly pontosDoPasso = computed<readonly PontoPlot[]>(() => {
    const estado = this.estadoDoPasso();
    if (estado === undefined) {
      return [];
    }

    return [
      { x: estado.ate, y: estado.area, rotulo: 'A(x)', cor: 'acento' as const },
      { x: estado.ate, y: estado.altura, rotulo: 'f(x)', cor: 'serie-1' as const },
    ];
  });

  protected readonly areasDoPasso = computed<readonly AreaPlot[]>(() => {
    const estado = this.estadoDoPasso();
    return estado === undefined ? [] : [{ fn: (valor: number) => this.funcao().avaliar(valor), de: 0, ate: estado.ate, cor: 'acento' as const }];
  });

  protected readonly descricaoDoPasso = computed(() =>
    this.i18n.t('depurador.descricaoVarredura', {
      de: this.formatar(0),
      ate: this.formatar(this.estadoDoPasso()?.ate ?? 0),
      area: this.formatar(this.estadoDoPasso()?.area ?? 0),
    }),
  );

  constructor() {
    inject(TeoriaService).registrar(TEORIA_TFC);
  }

  protected formatar(valor: number): string {
    return Number(valor.toFixed(4)).toLocaleString('pt-BR', { maximumFractionDigits: 4 });
  }
}
