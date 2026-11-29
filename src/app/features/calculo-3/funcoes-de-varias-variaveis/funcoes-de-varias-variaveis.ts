import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { Quadrica, avaliarQuadrica, quadricaParaTex } from '@core/math';
import { TeoriaService } from '@core/teoria/services/teoria.service';
import { TopicoLayout } from '@layout/topico-layout/topico-layout';
import { AreaTreino } from '@shared/components/area-treino/area-treino';
import { ConceitosTopico } from '@shared/components/conceitos-topico/conceitos-topico';
import { ControleParametro } from '@shared/components/controle-parametro/controle-parametro';
import { Formula } from '@shared/components/formula/formula';
import { MathPlot } from '@shared/components/math-plot/math-plot';
import { CurvaPlot } from '@shared/components/math-plot/models/math-plot.model';
import { I18nService } from '@core/i18n/services/i18n.service';
import { textoLocal } from '@core/i18n/textos-locais';
import textos from '@features/calculo-3/funcoes-de-varias-variaveis/funcoes-de-varias-variaveis.i18n.json';
import { geradorFuncoesVariasVariaveis } from '@features/calculo-3/funcoes-de-varias-variaveis/funcoes-de-varias-variaveis.gerador';
import { TEORIA_MULTIVAR } from '@features/calculo-3/funcoes-de-varias-variaveis/funcoes-de-varias-variaveis.teoria';
import { Depurador } from '@shared/components/depurador/depurador';
import { LinhaPseudo } from '@shared/components/depurador/models/depurador.model';
import { linhasDasFatias } from '@shared/components/depurador/construtores/linhas';
import {
  cortesEntre,
  quadrosDasFatias,
} from '@shared/components/depurador/construtores/fatias-quadros';

@Component({
  selector: 'app-funcoes-de-varias-variaveis',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [AreaTreino, ConceitosTopico, ControleParametro, Depurador, Formula, MathPlot, TopicoLayout],
  templateUrl: './funcoes-de-varias-variaveis.html',
  styleUrl: './funcoes-de-varias-variaveis.scss',
})
export class FuncoesDeVariasVariaveis {
  protected readonly i18n = inject(I18nService);
  protected readonly texto = textoLocal(textos);
  protected readonly gerador = geradorFuncoesVariasVariaveis;
  protected readonly conceitos = TEORIA_MULTIVAR.map((teoria) => teoria.id);

  protected readonly a = signal(1);
  protected readonly b = signal(1);
  protected readonly c = signal(0);
  /** O plano de corte, que transforma a superfície numa curva. */
  protected readonly yDoCorte = signal(1);

  protected readonly funcao = computed<Quadrica>(() => ({
    a: this.a(),
    b: this.b(),
    c: this.c(),
    d: 0,
    e: 0,
    f0: 0,
  }));

  protected readonly funcaoTex = computed(() => `f(x,y) = ${quadricaParaTex(this.funcao())}`);

  protected readonly tipo = computed(() => {
    const determinante = 4 * this.a() * this.b() - this.c() * this.c();
    if (determinante < 0) {
      return this.texto('sela');
    }
    if (determinante === 0) {
      return this.texto('calha');
    }
    return this.a() > 0 ? this.texto('paraboloideCima') : this.texto('paraboloideBaixo');
  });

  protected readonly noCorte = computed(() => avaliarQuadrica(this.funcao(), 0, this.yDoCorte()));

  /** Vários cortes da superfície, cada um uma função de uma variável só. */
  protected readonly curvas = computed<readonly CurvaPlot[]>(() => {
    const q = this.funcao();
    const cores = ['texto-suave', 'serie-2', 'acento', 'serie-4', 'serie-5'] as const;

    return [-2, -1, 0, 1, 2].map((y, indice) => ({
      fn: (x: number) => avaliarQuadrica(q, x, y === 0 ? this.yDoCorte() : y),
      cor: cores[indice],
      rotulo: y === 0 ? `y = ${this.yDoCorte()}` : `y = ${y}`,
    }));
  });

  protected readonly dominio = computed(() => ({ xMin: -4, xMax: 4 }));

  protected readonly descricaoGrafico = computed(() => this.texto('descricaoGrafico'));

  /**
   * O passo a passo da superfície: um corte de cada vez.
   *
   * Este laço não acumula nada, e é de propósito. Uma função de duas variáveis
   * não cabe num gráfico plano; o que se faz é prender o y e olhar a curva que
   * sobra. A superfície é a pilha desses cortes, e o laço é exatamente o gesto
   * de empilhá-los na cabeça.
   */
  protected readonly passo = signal(0);

  protected readonly quadrosDoLaco = computed(() => {
    const q = this.funcao();
    return quadrosDasFatias(
      (y) => avaliarQuadrica(q, 0, y),
      cortesEntre(-3, 3, 9),
      'y',
      (valor) => this.formatar(valor),
    );
  });

  protected readonly linhasDoLaco = computed<readonly LinhaPseudo[]>(() =>
    linhasDasFatias((chave) => this.i18n.t(chave)),
  );

  private readonly estadoDoPasso = computed(() => this.quadrosDoLaco()[this.passo()]?.estado);

  /** A curva do corte corrente, e as já vistas apagadas atrás dela. */
  protected readonly curvasDoPasso = computed<readonly CurvaPlot[]>(() => {
    const q = this.funcao();
    const corte = this.estadoDoPasso()?.corte ?? 0;

    return [{ fn: (x: number) => avaliarQuadrica(q, x, corte), cor: 'acento' as const }];
  });

  protected readonly descricaoDoPasso = computed(() =>
    this.i18n.t('depurador.descricaoFatias', {
      corte: this.formatar(this.estadoDoPasso()?.corte ?? 0),
      valor: this.formatar(this.estadoDoPasso()?.valor ?? 0),
    }),
  );

  constructor() {
    inject(TeoriaService).registrar(TEORIA_MULTIVAR);
  }

  protected formatar(valor: number): string {
    return Number(valor.toFixed(3)).toLocaleString('pt-BR', { maximumFractionDigits: 3 });
  }
}
