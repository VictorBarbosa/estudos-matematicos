import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { I18nService } from '@core/i18n/services/i18n.service';
import { textoLocal } from '@core/i18n/textos-locais';
import {
  criarAtividadePontos,
  criarAtividadeReta,
} from '@core/laboratorio/atividades/atividades';
import { Exercicio, GeradorExercicio, Nivel, corrigir } from '@core/treino/models/treino.model';
import { criarRng } from '@core/treino/rng/rng';
import { Formula } from '@shared/components/formula/formula';
import { PassoAPasso } from '@shared/components/passo-a-passo/passo-a-passo';
import { PlanoInterativo } from '@shared/components/plano-interativo/plano-interativo';
import textos from '@features/laboratorio/laboratorio.i18n.json';

/**
 * O Laboratório: o setor em que o aluno PRODUZ o gráfico e o site confere.
 *
 * ## Por que ele existe
 *
 * Nenhum exercício do site pedia para produzir ou ler um gráfico — todos
 * terminavam num valor digitado. E 7 das 20 questões do teste de qualificação
 * do MATH 203 são de plano cartesiano. O buraco era esse.
 *
 * ## Por que fora da trilha, nesta primeira versão
 *
 * Treino livre: não mexe no domínio nem na progressão enquanto as atividades
 * não se provarem — correção sem falso negativo, boa no celular. Quando se
 * provarem, o tipo gráfico entra no gerador do tópico correspondente, e aí sim
 * passa a contar. É por isso que esta tela não injeta `ProgressoService`: o que
 * não conta, não escreve.
 */
@Component({
  selector: 'app-laboratorio',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [Formula, PassoAPasso, PlanoInterativo],
  templateUrl: './laboratorio.html',
  styleUrl: './laboratorio.scss',
})
export class Laboratorio {
  protected readonly i18n = inject(I18nService);
  protected readonly texto = textoLocal(textos);

  /** As atividades prontas. As outras alas entram quando o estudo chegar nelas. */
  private readonly atividades: Readonly<Record<string, GeradorExercicio<string>>> = {
    pontos: criarAtividadePontos(),
    reta: criarAtividadeReta(),
  };

  protected readonly nomes = ['pontos', 'reta'] as const;

  protected readonly escolhida = signal<'pontos' | 'reta'>('pontos');
  protected readonly nivel = signal<Nivel>('facil');
  protected readonly resposta = signal('');
  protected readonly semente = signal(1);

  protected readonly exercicio = computed<Exercicio<string>>(() =>
    this.atividades[this.escolhida()]!.gerar(this.nivel(), criarRng(this.semente())),
  );

  /** O veredito aparece só depois de conferir, e some ao mexer no desenho. */
  protected readonly conferido = signal(false);

  protected readonly resultado = computed(() => {
    if (!this.conferido()) {
      return null;
    }

    return corrigir(this.atividades[this.escolhida()]!, this.exercicio(), this.resposta());
  });

  protected readonly enunciado = computed(() => {
    const exercicio = this.exercicio();
    const idioma = this.i18n.idioma();

    return idioma === 'pt' ? exercicio.enunciado : (exercicio.traducoes?.[idioma]?.enunciado ?? exercicio.enunciado);
  });

  protected readonly dica = computed(() => {
    const exercicio = this.exercicio();
    const idioma = this.i18n.idioma();

    return idioma === 'pt' ? exercicio.dica : (exercicio.traducoes?.[idioma]?.dica ?? exercicio.dica);
  });

  protected escolher(nome: 'pontos' | 'reta'): void {
    this.escolhida.set(nome);
    this.proximo();
  }

  protected definirNivel(nivel: Nivel): void {
    this.nivel.set(nivel);
    this.proximo();
  }

  protected conferir(): void {
    this.conferido.set(true);
  }

  protected proximo(): void {
    this.semente.update((atual) => atual + 1);
    this.conferido.set(false);
    this.resposta.set('');
  }

  /** Mexer no desenho apaga o veredito: ele falava do desenho anterior. */
  protected aoDesenhar(valor: string): void {
    this.resposta.set(valor);
    this.conferido.set(false);
  }
}
