import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  computed,
  effect,
  inject,
  input,
  model,
  signal,
  untracked,
  viewChild,
} from '@angular/core';
import { I18nService } from '@core/i18n/services/i18n.service';
import { encaixarNaGrade, type Alca, type PalcoGrafico } from '@core/laboratorio/palco/palco';
import {
  PASSO_DO_ANGULO,
  serializarResposta,
  type PontoDesenhado,
  type RespostaGrafica,
} from '@core/laboratorio/resposta-grafica/resposta-grafica';
import { MathPlot } from '@shared/components/math-plot/math-plot';
import {
  LARGURA_DO_PLOT,
  Projecao,
  limitesDoPlot,
  margensPadrao,
  type CurvaPlot,
  type PontoPlot,
  type SegmentoPlot,
} from '@shared/components/math-plot/models/math-plot.model';

/**
 * O plano em que o aluno DESENHA a resposta.
 *
 * ## O que ele acrescenta ao `math-plot`
 *
 * Só alças. O gráfico continua sendo desenhado pelo `math-plot` — tema,
 * tradução, descrição para leitor de tela, tudo de graça —, e por cima vai um
 * SVG do mesmo `viewBox` com os pontos que se arrastam. Os dois projetam pela
 * MESMA conta, que por isso saiu para o modelo como função pura.
 *
 * ## Por que a grade
 *
 * Sem encaixe, a resposta seria «2,0314…» e a correção precisaria de uma folga
 * grande o bastante para aceitar quase tudo. Com a alça pousando no ponto da
 * grade mais próximo, a resposta é exata e a folga pode ser meio passo — o
 * máximo que o próprio componente erra.
 *
 * ## Três maneiras de mover
 *
 * Ponteiro (mouse, dedo, caneta) com `setPointerCapture`, para o arrasto não se
 * perder ao sair do elemento; teclado, porque Tab e setas são o que quem não
 * usa mouse tem; e o anúncio da coordenada a cada parada, porque uma alça que
 * se move em silêncio é inútil para quem não vê a tela.
 */
@Component({
  selector: 'app-plano-interativo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [MathPlot],
  templateUrl: './plano-interativo.html',
  styleUrl: './plano-interativo.scss',
})
export class PlanoInterativo {
  protected readonly i18n = inject(I18nService);

  readonly palco = input.required<PalcoGrafico>();
  readonly altura = input(420);

  /** A resposta em texto canônico, que o `corrigir` recebe sem adaptação. */
  readonly resposta = model('');

  private readonly svg = viewChild<ElementRef<SVGSVGElement>>('camada');

  /** Onde cada alça está agora, por id. */
  private readonly posicoes = signal<Readonly<Record<string, PontoDesenhado>>>({});

  protected readonly arrastando = signal<string | null>(null);

  protected readonly LARGURA = LARGURA_DO_PLOT;

  private readonly margens = computed(() => margensPadrao(true));

  private readonly limites = computed(() =>
    limitesDoPlot(
      this.palco().dominio,
      this.curvas(),
      this.pontosFixos(),
      this.margens(),
      this.altura(),
      false,
    ),
  );

  private readonly projecao = computed(
    () => new Projecao(this.limites(), LARGURA_DO_PLOT, this.altura(), this.margens()),
  );

  protected readonly pontosFixos = computed<readonly PontoPlot[]>(
    () => this.palco().fixos?.pontos ?? [],
  );

  protected readonly segmentosFixos = computed<readonly SegmentoPlot[]>(
    () => this.palco().fixos?.segmentos ?? [],
  );

  /** O que está em jogo, por id, na ordem em que o palco declarou. */
  protected readonly alcas = computed(() =>
    this.palco().alcas.map((alca) => ({ alca, ponto: this.pontoDe(alca) })),
  );

  /** As curvas do enunciado, mais a figura que as alças estão formando. */
  protected readonly curvas = computed<readonly CurvaPlot[]>(() => {
    const doEnunciado = this.palco().fixos?.curvas ?? [];
    const desenhada = this.curvaDasAlcas();

    return desenhada === null ? doEnunciado : [...doEnunciado, desenhada];
  });

  /** Os segmentos do enunciado, mais o raio que as alças estão formando. */
  protected readonly segmentos = computed<readonly SegmentoPlot[]>(() => {
    const palco = this.palco();

    // No círculo trigonométrico o raio sai da origem e vai até a alça: é ele
    // que o aluno está girando, e sem ele a tela mostra um ponto solto.
    if (palco.leitura === 'angulo' && this.alcas().length >= 1) {
      const ponta = this.alcas()[0]!.ponto;
      return [
        ...this.segmentosFixos(),
        { x1: 0, y1: 0, x2: ponta.x, y2: ponta.y, cor: 'acento' as const },
      ];
    }

    if (palco.leitura !== 'circunferencia' || this.alcas().length < 2) {
      return this.segmentosFixos();
    }

    const [centro, borda] = this.alcas();
    return [
      ...this.segmentosFixos(),
      {
        x1: centro!.ponto.x,
        y1: centro!.ponto.y,
        x2: borda!.ponto.x,
        y2: borda!.ponto.y,
        tracejado: true,
      },
    ];
  });

  constructor() {
    // Palco novo, alças no lugar de origem: é o que faz o exercício seguinte
    // começar do zero em vez de herdar o desenho do anterior.
    effect(() => {
      const palco = this.palco();
      untracked(() => {
        this.posicoes.set(
          Object.fromEntries(palco.alcas.map((alca) => [alca.id, { x: alca.x, y: alca.y }])),
        );
        this.publicar();
      });
    });
  }

  protected aoApontar(evento: PointerEvent, id: string): void {
    const alvo = evento.target as Element;
    alvo.setPointerCapture?.(evento.pointerId);
    this.arrastando.set(id);
    evento.preventDefault();
  }

  protected aoMover(evento: PointerEvent): void {
    const id = this.arrastando();
    if (id === null) {
      return;
    }

    const ponto = this.coordenadaDoEvento(evento);
    if (ponto !== null) {
      this.mover(id, ponto.x, ponto.y);
    }
  }

  protected aoSoltar(evento: PointerEvent): void {
    const alvo = evento.target as Element;
    alvo.releasePointerCapture?.(evento.pointerId);
    this.arrastando.set(null);
  }

  /** Setas movem um passo da grade; Home devolve a alça ao lugar de origem. */
  protected aoTeclar(evento: KeyboardEvent, alca: Alca): void {
    const passo = this.palco().passoGrade;
    const atual = this.pontoDe(alca);

    const movimentos: Readonly<Record<string, readonly [number, number]>> = {
      ArrowRight: [passo, 0],
      ArrowLeft: [-passo, 0],
      ArrowUp: [0, passo],
      ArrowDown: [0, -passo],
    };

    if (evento.key === 'Home') {
      evento.preventDefault();
      this.mover(alca.id, alca.x, alca.y);
      return;
    }

    // No círculo, esquerda e direita GIRAM: andar em x tiraria a alça da borda.
    if (alca.trilho === 'circulo') {
      const giro = evento.key === 'ArrowRight' || evento.key === 'ArrowUp' ? 1 : -1;
      if (movimentos[evento.key] === undefined) {
        return;
      }
      evento.preventDefault();
      const raio = Math.hypot(alca.x, alca.y) || 1;
      const radianos = ((this.grausDe(atual) + giro * PASSO_DO_ANGULO) * Math.PI) / 180;
      this.mover(alca.id, raio * Math.cos(radianos), raio * Math.sin(radianos));
      return;
    }

    const movimento = movimentos[evento.key];
    if (movimento === undefined) {
      return;
    }

    evento.preventDefault();
    this.mover(alca.id, atual.x + movimento[0], atual.y + movimento[1]);
  }

  /** O que o leitor de tela diz da alça: o rótulo e onde ela está. */
  protected anuncio(alca: Alca): string {
    const ponto = this.pontoDe(alca);

    // No círculo, o par de coordenadas não é o que se está escolhendo.
    if (alca.trilho === 'circulo') {
      return `${alca.rotulo}: ${this.grausDe(ponto)}°`;
    }

    return `${alca.rotulo}: (${this.escrever(ponto.x)}, ${this.escrever(ponto.y)})`;
  }

  protected px(valor: number): number {
    return this.projecao().px(valor);
  }

  protected py(valor: number): number {
    return this.projecao().py(valor);
  }

  private pontoDe(alca: Alca): PontoDesenhado {
    return this.posicoes()[alca.id] ?? { x: alca.x, y: alca.y };
  }

  private escrever(valor: number): string {
    return Number(valor.toFixed(2)).toLocaleString('pt-BR', { maximumFractionDigits: 2 });
  }

  /** Move a alça para o ponto da grade mais próximo, respeitando o trilho. */
  private mover(id: string, x: number, y: number): void {
    const alca = this.palco().alcas.find((candidata) => candidata.id === id);
    if (alca === undefined) {
      return;
    }

    const { xMin, xMax, yMin, yMax } = this.limites();
    const passo = this.palco().passoGrade;

    const destino: PontoDesenhado =
      alca.trilho === 'circulo'
        ? this.naBorda(alca, x, y)
        : {
            x:
              alca.trilho === 'y'
                ? alca.x
                : encaixarNaGrade(Math.min(xMax, Math.max(xMin, x)), passo),
            y:
              alca.trilho === 'x'
                ? alca.y
                : encaixarNaGrade(Math.min(yMax, Math.max(yMin, y)), passo),
          };

    this.posicoes.update((atuais) => ({ ...atuais, [id]: destino }));
    this.publicar();
  }

  /**
   * A alça do círculo: mesmo raio de sempre, ângulo de 15 em 15 graus.
   *
   * O raio vem de onde a alça nasceu, e não do ponteiro: no círculo
   * trigonométrico o que o aluno escolhe é o ÂNGULO, e deixar o raio variar
   * sugeriria que o seno depende do tamanho do desenho.
   */
  private naBorda(alca: Alca, x: number, y: number): PontoDesenhado {
    const raio = Math.hypot(alca.x, alca.y) || 1;
    const bruto = (Math.atan2(y, x) * 180) / Math.PI;
    const graus = Math.round(bruto / PASSO_DO_ANGULO) * PASSO_DO_ANGULO;
    const radianos = (graus * Math.PI) / 180;

    return {
      x: Number((raio * Math.cos(radianos)).toFixed(4)),
      y: Number((raio * Math.sin(radianos)).toFixed(4)),
    };
  }

  /** O ângulo da alça, em graus de 0 a 360. */
  private grausDe(ponto: PontoDesenhado): number {
    const bruto = (Math.atan2(ponto.y, ponto.x) * 180) / Math.PI;
    return (Math.round((((bruto % 360) + 360) % 360) / PASSO_DO_ANGULO) * PASSO_DO_ANGULO) % 360;
  }

  /**
   * Do pixel da tela para a coordenada matemática.
   *
   * Passa pela matriz do próprio SVG (`getScreenCTM`), e não por uma regra de
   * três sobre o `getBoundingClientRect`: com `preserveAspectRatio` o desenho
   * pode ter barras nas laterais, e a regra de três erraria exatamente nelas.
   */
  private coordenadaDoEvento(evento: PointerEvent): PontoDesenhado | null {
    const svg = this.svg()?.nativeElement;
    const matriz = svg?.getScreenCTM?.();
    if (svg === undefined || matriz === null || matriz === undefined) {
      return null;
    }

    const ponto = new DOMPoint(evento.clientX, evento.clientY).matrixTransform(matriz.inverse());
    const projecao = this.projecao();

    return { x: projecao.mx(ponto.x), y: projecao.my(ponto.y) };
  }

  /** A figura que as alças formam, para o aluno ver o que está desenhando. */
  private curvaDasAlcas(): CurvaPlot | null {
    const palco = this.palco();
    const pontos = palco.alcas.map((alca) => this.pontoDe(alca));

    if (palco.leitura === 'reta' && pontos.length >= 2) {
      const [a, b] = pontos;
      if (Math.abs(a!.x - b!.x) < 1e-9) {
        // Reta vertical não é função: o `math-plot` a desenha como segmento.
        return null;
      }
      const m = (b!.y - a!.y) / (b!.x - a!.x);
      return { fn: (x) => a!.y + m * (x - a!.x), cor: 'acento' };
    }

    if (palco.leitura === 'parabola' && pontos.length >= 2) {
      const [vertice, por] = pontos;
      const dx = por!.x - vertice!.x;
      if (Math.abs(dx) < 1e-9) {
        return null;
      }
      const a = (por!.y - vertice!.y) / (dx * dx);
      return { fn: (x) => vertice!.y + a * (x - vertice!.x) ** 2, cor: 'acento' };
    }

    return null;
  }

  /** O desenho vira texto canônico e sobe para quem hospeda o plano. */
  private publicar(): void {
    const palco = this.palco();
    const pontos = palco.alcas.map((alca) => this.pontoDe(alca));
    const resposta = this.montarResposta(palco, pontos);

    this.resposta.set(resposta === null ? '' : serializarResposta(resposta));
  }

  private montarResposta(
    palco: PalcoGrafico,
    pontos: readonly PontoDesenhado[],
  ): RespostaGrafica | null {
    switch (palco.leitura) {
      case 'ponto':
        return pontos.length >= 1 ? { tipo: 'ponto', ponto: pontos[0]! } : null;
      case 'pontos':
        return { tipo: 'pontos', pontos };
      case 'reta':
        return pontos.length >= 2 ? { tipo: 'reta', de: pontos[0]!, ate: pontos[1]! } : null;
      case 'parabola':
        return pontos.length >= 2
          ? { tipo: 'parabola', vertice: pontos[0]!, por: pontos[1]! }
          : null;
      case 'angulo':
        return pontos.length >= 1 ? { tipo: 'angulo', graus: this.grausDe(pontos[0]!) } : null;
      case 'circunferencia':
        return pontos.length >= 2
          ? {
              tipo: 'circunferencia',
              centro: pontos[0]!,
              raio: Math.hypot(pontos[1]!.x - pontos[0]!.x, pontos[1]!.y - pontos[0]!.y),
            }
          : null;
    }
  }
}
