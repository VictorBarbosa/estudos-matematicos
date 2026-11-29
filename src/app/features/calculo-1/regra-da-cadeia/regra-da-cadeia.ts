import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { derivadaNumerica } from '@core/math';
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
import textos from '@features/calculo-1/regra-da-cadeia/regra-da-cadeia.i18n.json';
import { geradorCadeia } from '@features/calculo-1/regra-da-cadeia/regra-da-cadeia.gerador';
import { TEORIA_CADEIA } from '@features/calculo-1/regra-da-cadeia/regra-da-cadeia.teoria';
import { Depurador } from '@shared/components/depurador/depurador';
import { LinhaPseudo } from '@shared/components/depurador/models/depurador.model';
import { linhasDeCamadas } from '@shared/components/depurador/construtores/linhas';
import {
  Camada,
  quadrosDeCamadas,
} from '@shared/components/depurador/construtores/camadas-quadros';

@Component({
  selector: 'app-regra-da-cadeia',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [AreaTreino, ConceitosTopico, ControleParametro, Depurador, Formula, MathPlot, TopicoLayout],
  templateUrl: './regra-da-cadeia.html',
  styleUrl: './regra-da-cadeia.scss',
})
export class RegraDaCadeia {
  protected readonly i18n = inject(I18nService);
  protected readonly texto = textoLocal(textos);
  protected readonly gerador = geradorCadeia;
  protected readonly conceitos = TEORIA_CADEIA.map((teoria) => teoria.id);

  protected readonly a = signal(2);
  protected readonly b = signal(1);
  protected readonly n = signal(2);
  protected readonly ponto = signal(1);

  protected readonly fn = computed(() => {
    const [a, b, n] = [this.a(), this.b(), this.n()];
    return (x: number) => (a * x + b) ** n;
  });

  protected readonly internoNoPonto = computed(() => this.a() * this.ponto() + this.b());

  /** O valor correto, pela cadeia. */
  protected readonly comCadeia = computed(
    () => this.n() * this.internoNoPonto() ** (this.n() - 1) * this.a(),
  );

  /** O erro clássico: esquecer o fator interno. */
  protected readonly semFatorInterno = computed(
    () => this.n() * this.internoNoPonto() ** (this.n() - 1),
  );

  /** Verificação independente, por derivação numérica. */
  protected readonly numerica = computed(() => derivadaNumerica(this.fn(), this.ponto()));

  protected readonly funcaoTex = computed(() => {
    const interno = `${this.a() === 1 ? '' : this.a()}x ${this.b() >= 0 ? '+' : '-'} ${Math.abs(this.b())}`;
    return `f(x) = \\left(${interno}\\right)^{${this.n()}}`;
  });

  protected readonly derivadaTex = computed(() => {
    const interno = `${this.a() === 1 ? '' : this.a()}x ${this.b() >= 0 ? '+' : '-'} ${Math.abs(this.b())}`;
    return `f'(x) = ${this.n()}\\left(${interno}\\right)^{${this.n() - 1}} \\cdot ${this.a()}`;
  });

  /** A função, a derivada correta e a versão sem o fator interno. */
  protected readonly curvas = computed<readonly CurvaPlot[]>(() => {
    const [a, b, n] = [this.a(), this.b(), this.n()];

    return [
      { fn: this.fn(), cor: 'serie-1', rotulo: this.texto('curvaF') },
      {
        fn: (x) => n * (a * x + b) ** (n - 1) * a,
        cor: 'acento',
        rotulo: this.texto('curvaCorreta'),
      },
      {
        fn: (x) => n * (a * x + b) ** (n - 1),
        cor: 'erro',
        tracejada: true,
        rotulo: this.texto('curvaErrada'),
      },
    ];
  });

  protected readonly dominio = computed(() => ({ xMin: -3, xMax: 3 }));

  protected readonly descricaoGrafico = computed(() =>
    this.texto('descricaoGrafico', { a: this.a() }),
  );

  /** O passo a passo da cadeia: uma camada de cada vez, de fora para dentro. */
  protected readonly passo = signal(0);

  private readonly camadas = computed<readonly Camada[]>(() => {
    const [a, b, n] = [this.a(), this.b(), this.n()];
    const dentro = `${a === 1 ? '' : a}x ${b >= 0 ? '+' : '-'} ${Math.abs(b)}`;

    return [
      {
        tex: `u^{${n}}`,
        derivadaTex: `${n}u^{${n - 1}}`,
        rotulo: this.i18n.t('depurador.camadaDeFora'),
      },
      { tex: dentro, derivadaTex: `${a}`, rotulo: this.i18n.t('depurador.camadaDeDentro') },
    ];
  });

  protected readonly quadrosDoLaco = computed(() =>
    quadrosDeCamadas(this.camadas(), (valor) => this.formatar(valor)),
  );

  protected readonly linhasDoLaco = computed<readonly LinhaPseudo[]>(() =>
    linhasDeCamadas((chave) => this.i18n.t(chave)),
  );

  private readonly estadoDoPasso = computed(() => this.quadrosDoLaco()[this.passo()]?.estado);

  protected readonly descricaoDoPasso = computed(() =>
    this.i18n.t('depurador.descricaoCamadas', {
      feitas: this.estadoDoPasso()?.feitas ?? 0,
      total: this.camadas().length,
    }),
  );

  constructor() {
    inject(TeoriaService).registrar(TEORIA_CADEIA);
  }

  protected formatar(valor: number): string {
    return Number(valor.toFixed(4)).toLocaleString('pt-BR', { maximumFractionDigits: 4 });
  }
}
