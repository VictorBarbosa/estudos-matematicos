import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { I18nService } from '@core/i18n/services/i18n.service';
import { textoLocal } from '@core/i18n/textos-locais';
import {
  criarAtividadeCirculoTrigonometrico,
  criarAtividadeDeFParaFLinha,
  criarAtividadeEsbocoPorTracos,
  criarAtividadeCircunferencia,
  criarAtividadeFuncaoRacional,
  criarAtividadeLerOGrafico,
  criarAtividadeParabola,
  criarAtividadeParalelaPerpendicular,
  criarAtividadePontoMedio,
  criarAtividadePontos,
  criarAtividadeReta,
  criarAtividadeTangente,
  criarAtividadeTransformacoes,
  criarAtividadeZoom,
} from '@core/laboratorio/atividades/atividades';
import { criarProblema, type OpcaoDeProblema } from '@core/laboratorio/problemas/problemas';
import { MathTranslationsService } from '@core/math/translations/math-translations.service';
import {
  Exercicio,
  GeradorExercicio,
  Nivel,
  corrigir,
  diagnosticoEm,
} from '@core/treino/models/treino.model';
import { criarRng } from '@core/treino/rng/rng';
import { geradorEquacao1 } from '@features/algebra/equacao-primeiro-grau/equacao-primeiro-grau.gerador';
import { geradorEquacao2 } from '@features/algebra/equacao-segundo-grau/equacao-segundo-grau.gerador';
import { geradorFracoesAlgebricas } from '@features/algebra/fracoes-algebricas/fracoes-algebricas.gerador';
import { Formula } from '@shared/components/formula/formula';
import { PassoAPasso } from '@shared/components/passo-a-passo/passo-a-passo';
import { PlanoInterativo } from '@shared/components/plano-interativo/plano-interativo';
import textos from '@features/laboratorio/laboratorio.i18n.json';

/**
 * O Laboratório: o setor em que o aluno PRODUZ a resposta e o site confere.
 *
 * ## As duas alas
 *
 * - **Desenhar**: a resposta é uma figura no plano, arrastada com o dedo, o
 *   mouse ou as setas. Nenhum exercício do site pedia isso, e 7 das 20
 *   questões do teste de qualificação do MATH 203 são de plano cartesiano.
 * - **Resolver problemas**: a resposta é uma ESCOLHA sobre uma resolução
 *   alheia — a linha que falta, o passo em que a conta descarrilhou, a regra
 *   que um erro violou. Os cinco mil exercícios do site treinam executar; esta
 *   ala treina ler, conferir e nomear, que é o que a prova cobra quando o
 *   enunciado muda de forma.
 *
 * As duas respondem pelo `corrigir` de sempre: armadilha, diagnóstico e
 * resolução em passos saem de graça.
 *
 * ## Por que fora da trilha, nesta primeira versão
 *
 * Treino livre: não mexe no domínio nem na progressão enquanto as atividades
 * não se provarem — correção sem falso negativo, boa no celular. É por isso
 * que esta tela não injeta `ProgressoService`: o que não conta, não escreve.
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
  private readonly tradutor = inject(MathTranslationsService);
  protected readonly texto = textoLocal(textos);

  /**
   * As atividades prontas, por ala.
   *
   * As bases dos problemas são geradores que já existem — nada de matemática
   * nova aqui. Cada par (base, formato) está coberto por `laboratorio.spec.ts`
   * em todos os níveis: nem toda resolução serve a todo formato, e descobrir
   * isso na tela do aluno seria tarde demais.
   */
  private readonly atividades: Readonly<Record<string, GeradorExercicio<string>>> = {
    pontos: criarAtividadePontos(),
    meio: criarAtividadePontoMedio(),
    reta: criarAtividadeReta(),
    paralela: criarAtividadeParalelaPerpendicular(),
    parabola: criarAtividadeParabola(),
    circunferencia: criarAtividadeCircunferencia(),
    transformacoes: criarAtividadeTransformacoes(),
    racional: criarAtividadeFuncaoRacional(),
    leitura: criarAtividadeLerOGrafico(),
    trigonometrico: criarAtividadeCirculoTrigonometrico(),
    esboco: criarAtividadeEsbocoPorTracos(),
    tangente: criarAtividadeTangente(),
    derivada: criarAtividadeDeFParaFLinha(),
    zoom: criarAtividadeZoom(),
    completar: criarProblema(geradorEquacao1, 'complete-o-passo'),
    erro: criarProblema(geradorEquacao2, 'ache-o-erro'),
    regra: criarProblema(geradorFracoesAlgebricas, 'qual-regra'),
  };

  protected readonly alas = ['desenhar', 'resolver'] as const;

  private readonly ATIVIDADES_DA_ALA: Readonly<Record<string, readonly string[]>> = {
    desenhar: [
      'pontos',
      'meio',
      'reta',
      'paralela',
      'parabola',
      'circunferencia',
      'transformacoes',
      'racional',
      'leitura',
      'trigonometrico',
      'esboco',
      'tangente',
      'derivada',
      'zoom',
    ],
    resolver: ['completar', 'erro', 'regra'],
  };

  protected readonly ala = signal<'desenhar' | 'resolver'>('desenhar');
  protected readonly escolhida = signal('pontos');
  protected readonly nivel = signal<Nivel>('facil');
  protected readonly resposta = signal('');
  protected readonly semente = signal(1);

  protected readonly nomes = computed(() => this.ATIVIDADES_DA_ALA[this.ala()]!);

  protected readonly exercicio = computed<Exercicio<string>>(() =>
    this.atividades[this.escolhida()]!.gerar(this.nivel(), criarRng(this.semente())),
  );

  /** O veredito aparece só depois de conferir, e some ao mexer na resposta. */
  protected readonly conferido = signal(false);

  protected readonly resultado = computed(() => {
    if (!this.conferido()) {
      return null;
    }

    return corrigir(this.atividades[this.escolhida()]!, this.exercicio(), this.resposta());
  });

  /** O diagnóstico na língua da interface, quando o gerador o traduziu. */
  protected readonly diagnostico = computed(() => {
    const veredito = this.resultado();
    return veredito === null ? undefined : diagnosticoEm(veredito, this.i18n.idioma());
  });

  protected readonly enunciado = computed(() => {
    const exercicio = this.exercicio();
    const idioma = this.i18n.idioma();

    return idioma === 'pt'
      ? exercicio.enunciado
      : (exercicio.traducoes?.[idioma]?.enunciado ?? exercicio.enunciado);
  });

  protected readonly dica = computed(() => {
    const exercicio = this.exercicio();
    const idioma = this.i18n.idioma();

    return idioma === 'pt' ? exercicio.dica : (exercicio.traducoes?.[idioma]?.dica ?? exercicio.dica);
  });

  /** A descrição de um passo na língua da interface. */
  protected traduzir(descricao: string): string {
    return this.tradutor.traduzir(descricao);
  }

  /** O rótulo de uma opção, já traduzido quando o gerador o traduziu. */
  protected rotulo(opcao: OpcaoDeProblema): string {
    const idioma = this.i18n.idioma();
    return idioma === 'pt' ? opcao.rotulo : (opcao.rotuloTraducoes?.[idioma] ?? opcao.rotulo);
  }

  protected trocarAla(ala: 'desenhar' | 'resolver'): void {
    this.ala.set(ala);
    this.escolhida.set(this.ATIVIDADES_DA_ALA[ala]![0]!);
    this.proximo();
  }

  protected escolher(nome: string): void {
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

  /** Mexer na resposta apaga o veredito: ele falava da resposta anterior. */
  protected aoDesenhar(valor: string): void {
    this.resposta.set(valor);
    this.conferido.set(false);
  }
}
