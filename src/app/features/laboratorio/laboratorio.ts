import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { I18nService } from '@core/i18n/services/i18n.service';
import { textoLocal } from '@core/i18n/textos-locais';
import {
  criarAtividadeCirculoTrigonometrico,
  criarAtividadeDeFParaFLinha,
  criarAtividadeEsbocoPorTracos,
  criarAtividadeCircunferencia,
  criarAtividadeFuncaoRacional,
  criarAtividadeLerCoordenadas,
  criarAtividadeLerOGrafico,
  criarAtividadeMedirSegmento,
  criarAtividadeParabola,
  criarAtividadeParalelaPerpendicular,
  criarAtividadePontoMedio,
  criarAtividadePontos,
  criarAtividadeReta,
  criarAtividadeTangente,
  criarAtividadeTransformacoes,
  criarAtividadeZoom,
} from '@core/laboratorio/atividades/atividades';
import {
  criarAtividadeCarrinho,
  criarAtividadeDesenharVelocidade,
  criarAtividadeForcas,
  criarAtividadeLancamento,
  criarAtividadeMola,
  criarAtividadeQualGrafico,
} from '@core/laboratorio/cenas/atividades-de-movimento';
import { criarPassoDePolya, PASSOS_DE_POLYA } from '@core/laboratorio/problemas/polya';
import {
  criarAtividadeVerdadeiroOuFalso,
  criarProblema,
  type OpcaoDeProblema,
} from '@core/laboratorio/problemas/problemas';
import { MathTranslationsService } from '@core/math/translations/math-translations.service';
import {
  Exercicio,
  GeradorExercicio,
  Nivel,
  corrigir,
  diagnosticoEm,
  formatoRespostaEm,
} from '@core/treino/models/treino.model';
import { criarRng } from '@core/treino/rng/rng';
import { geradorEquacao1 } from '@features/algebra/equacao-primeiro-grau/equacao-primeiro-grau.gerador';
import { geradorEquacao2 } from '@features/algebra/equacao-segundo-grau/equacao-segundo-grau.gerador';
import { geradorFracoesAlgebricas } from '@features/algebra/fracoes-algebricas/fracoes-algebricas.gerador';
import { Formula } from '@shared/components/formula/formula';
import { PassoAPasso } from '@shared/components/passo-a-passo/passo-a-passo';
import { PalcoMovimento } from '@shared/components/palco-movimento/palco-movimento';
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
/** As três alas da tela. */
type Ala = 'desenhar' | 'resolver' | 'movimento';

/**
 * Apaga o tipo do domínio de um gerador.
 *
 * As atividades respondem em texto canônico, em escolha e em número, e a tela
 * só precisa do que foi digitado. Sem isto, as três famílias não caberiam no
 * mesmo mapa — e a alternativa seria três mapas e três cópias da mecânica de
 * conferir, que é justamente o que este Laboratório não quer ter.
 */
function qualquer<T>(gerador: GeradorExercicio<T>): GeradorExercicio<never> {
  return gerador as unknown as GeradorExercicio<never>;
}

@Component({
  selector: 'app-laboratorio',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [Formula, PalcoMovimento, PassoAPasso, PlanoInterativo],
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
  private readonly atividades: Readonly<Record<string, GeradorExercicio<never>>> = {
    pontos: qualquer(criarAtividadePontos()),
    ler: qualquer(criarAtividadeLerCoordenadas()),
    medir: qualquer(criarAtividadeMedirSegmento()),
    meio: qualquer(criarAtividadePontoMedio()),
    reta: qualquer(criarAtividadeReta()),
    paralela: qualquer(criarAtividadeParalelaPerpendicular()),
    parabola: qualquer(criarAtividadeParabola()),
    circunferencia: qualquer(criarAtividadeCircunferencia()),
    transformacoes: qualquer(criarAtividadeTransformacoes()),
    racional: qualquer(criarAtividadeFuncaoRacional()),
    leitura: qualquer(criarAtividadeLerOGrafico()),
    trigonometrico: qualquer(criarAtividadeCirculoTrigonometrico()),
    esboco: qualquer(criarAtividadeEsbocoPorTracos()),
    tangente: qualquer(criarAtividadeTangente()),
    derivada: qualquer(criarAtividadeDeFParaFLinha()),
    zoom: qualquer(criarAtividadeZoom()),
    carrinho: qualquer(criarAtividadeCarrinho()),
    grafico: qualquer(criarAtividadeQualGrafico()),
    velocidade: qualquer(criarAtividadeDesenharVelocidade()),
    forcas: qualquer(criarAtividadeForcas()),
    lancamento: qualquer(criarAtividadeLancamento()),
    mola: qualquer(criarAtividadeMola()),
    completar: qualquer(criarProblema(geradorEquacao1, 'complete-o-passo')),
    erro: qualquer(criarProblema(geradorEquacao2, 'ache-o-erro')),
    regra: qualquer(criarProblema(geradorFracoesAlgebricas, 'qual-regra')),
    equacao: qualquer(criarProblema(geradorEquacao1, 'monte-a-equacao')),
    vf: qualquer(criarAtividadeVerdadeiroOuFalso()),
    'polya-entender': qualquer(criarPassoDePolya('entender')),
    'polya-planejar': qualquer(criarPassoDePolya('planejar')),
    'polya-executar': qualquer(criarPassoDePolya('executar')),
    'polya-conferir': qualquer(criarPassoDePolya('conferir')),
  };

  protected readonly alas = ['desenhar', 'resolver', 'movimento'] as const;

  private readonly ATIVIDADES_DA_ALA: Readonly<Record<string, readonly string[]>> = {
    desenhar: [
      'pontos',
      'ler',
      'meio',
      'medir',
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
    resolver: ['completar', 'erro', 'regra', 'equacao', 'vf', 'polya'],
    movimento: ['carrinho', 'grafico', 'velocidade', 'lancamento', 'mola', 'forcas'],
  };

  protected readonly ala = signal<Ala>('desenhar');
  protected readonly escolhida = signal('pontos');
  protected readonly nivel = signal<Nivel>('facil');
  protected readonly resposta = signal('');
  protected readonly semente = signal(1);

  protected readonly nomes = computed(() => this.ATIVIDADES_DA_ALA[this.ala()]!);

  /**
   * Em que passo de Pólya o aluno está.
   *
   * A sequência é o conteúdo: cada passo só aparece depois de o anterior ser
   * respondido. Como todos os quatro nascem da MESMA semente, trocar de passo
   * não troca de problema — é a mesma história, vista do ângulo seguinte.
   */
  protected readonly etapa = signal(0);

  protected readonly ehPolya = computed(() => this.escolhida() === 'polya');

  protected readonly totalDePassos = PASSOS_DE_POLYA.length;

  /** A atividade de fato em jogo: em Pólya, a do passo corrente. */
  private readonly chave = computed(() =>
    this.ehPolya() ? `polya-${PASSOS_DE_POLYA[this.etapa()]}` : this.escolhida(),
  );

  protected readonly exercicio = computed<Exercicio<never>>(() =>
    this.atividades[this.chave()]!.gerar(this.nivel(), criarRng(this.semente())),
  );

  /** O veredito aparece só depois de conferir, e some ao mexer na resposta. */
  protected readonly conferido = signal(false);

  protected readonly resultado = computed(() => {
    if (!this.conferido()) {
      return null;
    }

    return corrigir(this.atividades[this.chave()]!, this.exercicio(), this.resposta());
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

  /**
   * A cena que vai para a tela: a da tentativa, quando o exercício a oferece.
   *
   * É o que faz o lançamento virar pontaria — digitar 40, ver cair perto,
   * digitar 55, ver acertar — em vez de uma conta conferida no fim.
   */
  protected readonly cenaMostrada = computed(() => {
    const exercicio = this.exercicio();
    return exercicio.cenaDaTentativa?.(this.resposta()) ?? exercicio.cena;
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

  protected trocarAla(ala: Ala): void {
    this.ala.set(ala);
    this.escolhida.set(this.ATIVIDADES_DA_ALA[ala]![0]!);
    this.proximo();
  }

  protected escolher(nome: string): void {
    this.escolhida.set(nome);
    this.etapa.set(0);
    this.proximo();
  }

  /**
   * O passo seguinte, no MESMO problema.
   *
   * Não mexe na semente de propósito: é o que mantém o enunciado de pé
   * enquanto o aluno atravessa os quatro passos.
   */
  protected proximoPasso(): void {
    this.etapa.update((atual) => Math.min(this.totalDePassos - 1, atual + 1));
    this.conferido.set(false);
    this.resposta.set('');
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
    this.etapa.set(0);
    this.conferido.set(false);
    this.resposta.set('');
  }

  /**
   * A resposta se digita?
   *
   * Sim quando não há alça para arrastar nem alternativa para tocar. É o caso
   * das atividades de LEITURA — o palco mostra a figura e o aluno diz o número
   * — e o das cenas de movimento, que não têm palco nenhum.
   */
  protected readonly pedeTexto = computed(() => {
    const exercicio = this.exercicio();
    return exercicio.problema === undefined && (exercicio.palco?.alcas.length ?? 0) === 0;
  });

  /** O campo de texto das atividades que se respondem com um número. */
  protected aoDigitar(evento: Event): void {
    this.aoDesenhar((evento.target as HTMLInputElement).value);
  }

  /** O texto de apoio do campo, na língua da interface. */
  protected readonly formatoDaResposta = computed(() =>
    formatoRespostaEm(this.atividades[this.chave()]!, this.i18n.idioma()),
  );

  /** Mexer na resposta apaga o veredito: ele falava da resposta anterior. */
  protected aoDesenhar(valor: string): void {
    this.resposta.set(valor);
    this.conferido.set(false);
  }
}
