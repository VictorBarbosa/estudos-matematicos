import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { TeoriaService } from '@core/teoria/services/teoria.service';
import { TopicoLayout } from '@layout/topico-layout/topico-layout';
import { AreaTreino } from '@shared/components/area-treino/area-treino';
import { ConceitosTopico } from '@shared/components/conceitos-topico/conceitos-topico';
import { ControleParametro } from '@shared/components/controle-parametro/controle-parametro';
import { Formula } from '@shared/components/formula/formula';
import { MathPlot } from '@shared/components/math-plot/math-plot';
import { CurvaPlot, PontoPlot } from '@shared/components/math-plot/models/math-plot.model';
import { I18nService } from '@core/i18n/services/i18n.service';
import { textoLocal } from '@core/i18n/textos-locais';
import textos from '@features/calculo-1/limites-laterais/limites-laterais.i18n.json';
import { geradorLaterais } from '@features/calculo-1/limites-laterais/limites-laterais.gerador';
import { TEORIA_LATERAIS } from '@features/calculo-1/limites-laterais/limites-laterais.teoria';
import { Depurador } from '@shared/components/depurador/depurador';
import { LinhaPseudo } from '@shared/components/depurador/models/depurador.model';
import { linhasDaAproximacao } from '@shared/components/depurador/construtores/linhas';
import { quadrosDaAproximacao } from '@shared/components/depurador/construtores/aproximacao-quadros';

@Component({
  selector: 'app-limites-laterais',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [AreaTreino, ConceitosTopico, ControleParametro, Depurador, Formula, MathPlot, TopicoLayout],
  templateUrl: './limites-laterais.html',
  styleUrl: './limites-laterais.scss',
})
export class LimitesLaterais {
  protected readonly i18n = inject(I18nService);
  protected readonly texto = textoLocal(textos);
  protected readonly gerador = geradorLaterais;
  protected readonly conceitos = TEORIA_LATERAIS.map((teoria) => teoria.id);

  protected readonly ponto = signal(2);
  protected readonly a = signal(1);
  protected readonly b = signal(1);
  protected readonly c = signal(1);
  protected readonly d = signal(4);

  protected readonly valorEsquerda = computed(() => this.a() * this.ponto() + this.b());
  protected readonly valorDireita = computed(() => this.c() * this.ponto() + this.d());

  protected readonly salto = computed(() => this.valorDireita() - this.valorEsquerda());
  protected readonly limiteExiste = computed(() => Math.abs(this.salto()) < 1e-9);

  protected readonly sistemaTex = computed(() => {
    const esquerda = `${this.a() === 1 ? '' : this.a()}x ${this.b() >= 0 ? '+' : '-'} ${Math.abs(this.b())}`;
    const direita = `${this.c() === 1 ? '' : this.c()}x ${this.d() >= 0 ? '+' : '-'} ${Math.abs(this.d())}`;

    return (
      `f(x) = \\begin{cases} ${esquerda} & x < ${this.ponto()} \\\\ ` +
      `${direita} & x \\geq ${this.ponto()} \\end{cases}`
    );
  });

  /** Cada sentença é desenhada só na sua região de validade. */
  protected readonly curvas = computed<readonly CurvaPlot[]>(() => {
    const [p, a, b, c, d] = [this.ponto(), this.a(), this.b(), this.c(), this.d()];

    return [
      {
        fn: (x) => (x < p ? a * x + b : Number.NaN),
        cor: 'serie-1',
        rotulo: this.texto('curvaEsquerda'),
      },
      {
        fn: (x) => (x >= p ? c * x + d : Number.NaN),
        cor: 'serie-2',
        rotulo: this.texto('curvaDireita'),
      },
    ];
  });

  protected readonly pontos = computed<readonly PontoPlot[]>(() => [
    {
      x: this.ponto(),
      y: this.valorEsquerda(),
      rotulo: `L⁻ = ${this.valorEsquerda()}`,
      cor: 'serie-1',
      // A sentença da esquerda não inclui o ponto.
      vazado: true,
    },
    {
      x: this.ponto(),
      y: this.valorDireita(),
      rotulo: `L⁺ = ${this.valorDireita()}`,
      cor: 'serie-2',
    },
  ]);

  protected readonly dominio = computed(() => {
    const valores = [this.valorEsquerda(), this.valorDireita()];
    const folga = Math.max(4, Math.abs(this.salto()) + 2);

    return {
      xMin: this.ponto() - 5,
      xMax: this.ponto() + 5,
      yMin: Math.min(...valores) - folga,
      yMax: Math.max(...valores) + folga,
    };
  });

  protected readonly descricaoGrafico = computed(() =>
    this.limiteExiste()
      ? this.texto('descricaoEmenda')
      : this.texto('descricaoSalto', { valor: Math.abs(this.salto()) }),
  );

  /** O passo a passo do limite: a distância ao ponto caindo de dez em dez. */
  protected readonly passo = signal(0);

  /**
   * De que lado o laço chega.
   *
   * Aqui é o tópico inteiro: o limite pela esquerda e o pela direita são DOIS
   * laços, e é a diferença entre eles que decide se o limite existe. Então o
   * lado é escolha do aluno, e trocar de lado recomeça a execução.
   */
  protected readonly pelaEsquerda = signal(true);

  private readonly fnDoLaco = computed<(x: number) => number>(() => {
    const [p, a, b, c, d] = [this.ponto(), this.a(), this.b(), this.c(), this.d()];
    return (x) => (x < p ? a * x + b : c * x + d);
  });

  protected readonly quadrosDoLaco = computed(() =>
    quadrosDaAproximacao(this.fnDoLaco(), this.ponto(), this.pelaEsquerda(), 5, (valor) => this.formatar(valor)),
  );

  protected readonly linhasDoLaco = computed<readonly LinhaPseudo[]>(() =>
    linhasDaAproximacao((chave) => this.i18n.t(chave)),
  );

  private readonly estadoDoPasso = computed(() => this.quadrosDoLaco()[this.passo()]?.estado);

  /** O ponto que caminha para a borda, e nunca a alcança. */
  protected readonly pontosDoPasso = computed<readonly PontoPlot[]>(() => {
    const estado = this.estadoDoPasso();
    return estado === undefined
      ? []
      : [{ x: estado.x, y: estado.fx, rotulo: 'x', cor: 'acento' as const }];
  });

  protected readonly descricaoDoPasso = computed(() =>
    this.i18n.t('depurador.descricaoAproximacao', {
      x: this.formatar(this.estadoDoPasso()?.x ?? 0),
      y: this.formatar(this.estadoDoPasso()?.fx ?? 0),
      d: this.formatar(this.estadoDoPasso()?.distancia ?? 0),
    }),
  );

  constructor() {
    inject(TeoriaService).registrar(TEORIA_LATERAIS);
  }

  /** Ajusta d para que as sentenças se encontrem, eliminando o salto. */
  protected emendar(): void {
    this.d.set(this.a() * this.ponto() + this.b() - this.c() * this.ponto());
  }

  protected formatar(valor: number): string {
    return Number(valor.toFixed(3)).toLocaleString('pt-BR', { maximumFractionDigits: 3 });
  }
}
