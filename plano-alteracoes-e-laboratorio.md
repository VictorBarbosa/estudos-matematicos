# Plano de alterações — as correções da mesa-redonda e o Laboratório

> Escrito em 16/12/2026, a partir da mesa-redonda de 15/12/2026 (quatro agentes: matemático,
> engenheiro aeroespacial, admissão no Québec e ensino para adultos) e do pedido de um setor de
> treino interativo, com gráficos, plano cartesiano, movimento e resolução de problemas.
> Código lido: `7644717` (29/11/2026).

**A régua deste plano**, tirada da mesa: até o primeiro dia de aula, o que decide tudo é passar em
**MATH 203** no primeiro semestre da Concordia. MATH 205 e PHYS 205 exigem MATH 203 com C− ou mais.
Cada alteração abaixo diz qual parte desse caminho ela serve.

---

## 0. Antes de começar: o Laboratório contra a recomendação da mesa

A mesa pediu para congelar funcionalidades novas até o primeiro dia, porque o gargalo é hora de
estudo, não software. O Laboratório é uma funcionalidade nova, e só se paga sob três condições.

1. **Treina o que o caminho crítico cobra.** No teste de qualificação do MATH 203, 7 das 20
   questões são de plano cartesiano (5 de retas, 1 de eixo da parábola, 1 de circunferência) e 2
   são do círculo trigonométrico. A autoavaliação oficial do MATH 203 pede a análise de uma função
   racional e o gráfico de um módulo com transformações. Hoje nenhum exercício do site pede para
   produzir ou ler um gráfico: todos terminam num valor digitado.
2. **É construído um passo à frente do estudo, nunca três.** Cada peça entra pouco antes de você
   chegar ao tópico que ela serve (seção 6). O que serve ao Cálculo 1 espera até lá.
3. **Não come as horas de estudo.** O código fica fora das horas reservadas à trilha e às listas.
   Se o Laboratório virar o projeto, ele perde para o próprio objetivo.

---

## 1. Correções de conteúdo — fazer primeiro

Os quatro agentes concordaram: corrigir antes de qualquer outra coisa. Teoria errada ensina errado,
e estes trechos ficam em Funções e Pré-cálculo, que vêm cedo na trilha.

O texto em português fica no `.teoria.ts`; o francês e o inglês do mesmo verbete ficam no
`<topico>.i18n.json`. Os três mudam juntos, e `npm test` cobra a tradução de quem declara o campo.

### 1.1 Buraco ou assíntota — o erro está também no motor

| Onde | Hoje |
| --- | --- |
| `features/funcoes/funcoes-racionais/funcoes-racionais.teoria.ts:76` | fórmula `p(a) = q(a) = 0 ⟹ buraco em x = a` |
| `features/pre-calculo/vizinhancas-e-infinito/vizinhancas-e-infinito.teoria.ts:114` | «Se numerador e denominador zeram juntos, não há assíntota: há um buraco.» |
| `features/pre-calculo/vizinhancas-e-infinito/vizinhancas-e-infinito.gerador.ts:45` | nota «Se os dois zerassem juntos, haveria um buraco em vez de assíntota.» (e a tradução em `core/math/translations/math-translations.json`) |
| `core/math/funcoes/racionais/racionais.ts:73-74` | `buracos` são os zeros comuns; `assintotasVerticais`, os zeros só do denominador |

**O contraexemplo.** (x − 3)/(x − 3)² zera em cima e embaixo em x = 3, e tem assíntota ali.

**A regra certa.** Cancele o fator (x − a) o máximo de vezes. Se a ainda zera o denominador, é
assíntota; se não zera mais, é buraco.

```math
\frac{p(x)}{q(x)} = \frac{(x-a)^m\,r(x)}{(x-a)^n\,s(x)},\quad r(a) \neq 0,\ s(a) \neq 0:
\qquad m \ge n \Rightarrow \text{buraco}, \qquad m < n \Rightarrow \text{assíntota}
```

**O motor.** `analisarRacional` acha as raízes inteiras por avaliação (`raizesInteiras`) e não
sabe a multiplicidade. Os geradores de hoje nunca repetem fator — `doBuraco` sorteia `comum`, `polo`
e `zero` distintos —, então nenhum exercício saiu errado. Mas a regra do motor está errada no caso
geral, e o Explorar ou um gerador futuro podem cair nele. Conserto: contar a multiplicidade de cada
raiz comum por divisão sintética e comparar m com n. Specs novas:

- (x − 3)/(x − 3)² → assíntota em 3;
- (x − 3)²/(x − 3) → buraco em 3;
- (x − 3)(x + 1)/((x − 3)(x − 2)) → buraco em 3 e assíntota em 2, o caso de hoje, que não muda.

Conferir também se os controles do Explorar de `funcoes-racionais` deixam o fator comum coincidir
com o polo.

### 1.2 «O limite é infinito»

`features/calculo-1/limites/limites.teoria.ts:123-124` diz: «Se dá um número diferente de zero
sobre zero, a função explode: o limite é infinito (assíntota vertical).»

Proposta: «Se dá um número diferente de zero sobre zero, a função explode perto do ponto: cada
lateral vai a +∞ ou a −∞, e há assíntota vertical. O limite só é +∞ (ou −∞) quando os dois
laterais concordam, como em 1/(x − 2)². Em 1/(x − 2), eles discordam, e o limite não existe.»

### 1.3 Hipóteses que faltam

| Onde | Hoje | Proposta |
| --- | --- | --- |
| `vizinhancas-e-infinito.teoria.ts:28` | `ε → 0 ⇒ δ → 0` como fórmula da definição | `∀ε > 0 ∃δ > 0: 0 < \|x − a\| < δ ⇒ \|f(x) − L\| < ε`. A nota sobre o ε apertado fica, como intuição |
| `vizinhancas-e-infinito.teoria.ts:87` | «Retas que a curva persegue sem nunca alcançar.» | «Retas das quais a curva se aproxima tanto quanto se queira.» A horizontal pode ser cruzada: (2x² + x)/(x² + 1) vale 2 em x = 2 |
| `limites.teoria.ts:10-12` | leis do limite sem condição | começar por «Se os limites de f e de g existem…» |
| `teorema-fundamental.teoria.ts:14-15` | o TFC sem hipótese | f contínua em [a, b]; na segunda metade, vale onde f é contínua |
| `autovalores-e-autovetores.teoria.ts:12` e `:117` | «qualquer múltiplo» | «qualquer múltiplo **não nulo**»; a linha 17 já exige v ≠ 0 |
| `autovalores-e-autovetores.teoria.ts:125` | «Infinitas soluções, todas a mesma direção.» | falso para A = λI, em que todo vetor não nulo é autovetor |
| `autovalores-e-autovetores.teoria.ts:118-120` | k = (λ − a)/b | só vale com b ≠ 0; se b = 0, usar a segunda linha |

---

## 2. Comentários e documentos desatualizados — só texto

- **`curriculo/curriculo.ts`, comentário do topo**:
  - «No Pré-cálculo… e só então sequências e séries»: séries estão no Cálculo 2;
  - «Combinatória e estatística vêm por último»: Estatística fica entre Cálculo 2 e Cálculo 3;
  - o guarda citado como `core/teoria/teorias.spec.ts` está em `core/teoria/teorias/teorias.spec.ts`.
- **Frações**: `README.md` (linhas 187, 196 e 240) e `curriculo.ts:105` falam em nove tipos e 27
  acertos; `core/progressao/models/progressao.model.ts:157-168` lista 11 tipos, ou seja, 33.
  Decidir qual é o certo (ver 3.1) e alinhar os três.
- **`plano_adicoes_curriculo_aeroespacial.md`**, conferido nas páginas oficiais da Concordia em
  15/12/2026:
  - §1: o bloco tem **30 créditos**: MATH 203, 204, 205, PHYS 204, 205 e CHEM 205 (18), mais 6 de
    ciências naturais e 6 de humanidades e ciências sociais. `MATH 202` não está no bloco de 2026–27.
  - §1: «Não há curso de ondas, óptica ou física moderna» está errado. PHYS 206 (Waves and Modern
    Physics) é uma das opções de ciências naturais, ao lado de PHYS 273 e PHYS 284, que não têm
    pré-requisito. Ondas, Óptica e Física moderna continuam fora do plano pessoal, mas por outro
    motivo: a eletiva ainda não foi escolhida.
  - §1: a via. O ECP é para quem fez fora do Québec uma formação pré-universitária mais curta que
    a de lá. A outra é o **Mature Entry** (21 anos, 24 meses fora da escola, cidadania ou residência
    permanente), que pode acrescentar MATH 200 ou 201. O bloco é o mesmo. Confirmar por escrito com
    a admissão.
  - §1: a sequência. 1º semestre: MATH 203, PHYS 204 e CHEM 205; 2º semestre: MATH 204, MATH 205 e
    PHYS 205. Todo curso de nível 200 que é pré-requisito de outro exige C− ou mais. Prazos: 1º de
    março para o outono e 1º de novembro para o inverno.
  - §5: a diagonalização não está «fora». O plano de curso de MATH 204 do outono de 2026 cobre
    espaços vetoriais, transformações lineares, autovalores e diagonalização nas semanas 8 a 11.
    A etapa 4 está destravada, mas fica para depois do Cálculo 1 (3.4).
  - Topo: o princípio «o que a Concordia exige entra, o resto é enfeite» ganha a régua da mesa —
    o que decide é passar em MATH 203.
- **`avaliacao-estudos-matematicos.md`, §7** («Manter… Física antes do Cálculo»): superado. O plano
  pessoal fica só com matemática até o Cálculo 1; Química e Física saem dele em Configurações, sem
  mexer no código.

---

## 3. Lacunas no caminho crítico — conteúdo pequeno

Na ordem em que você vai precisar, não na de importância.

### 3.1 Entrada mais larga (Matemática básica)

- **Inteiros.** `operacoes-fundamentais.gerador.ts:171` sorteia operandos com
  `pequeno() = rng.inteiro(2, 9)`, nunca negativos, e não há tópico de números inteiros. Acrescentar
  tipos com negativos, ou um tópico «Números inteiros» antes de Frações: o erro de sinal é o que
  mais aparece depois, na Álgebra.
- **Porcentagem.** Não aparece em nenhuma teoria inicial. Cabe como tipo em `razao-proporcao`.
- **Plano cartesiano.** Também não aparece, mas `equacao-primeiro-grau` já fala em reta e eixo x.
  É o primeiro módulo do Laboratório (4.4) e pode ser também um tópico curto antes de Equação do
  1º grau.
- **Referência da área** em `curriculo.ts`: acrescentar os capítulos 3 (Integers) e 6 (Percents)
  do Prealgebra 2e, que hoje ficam de fora.
- **Frações**: 11 tipos, 5 deles de número misto. A mesa sugeriu trocar parte do número misto por
  fração algébrica, mas simplificar fração algébrica exige fatorar. Ela fica em 3.2, depois de
  Fatoração.

### 3.2 Frações algébricas (Álgebra, logo depois de Fatoração)

Não existem no site, e `limites.teoria.ts` já as usa como coisa sabida: cancelar fatores,
multiplicar pelo conjugado.

- **O que cobre:** simplificar (fatorar e cancelar, com a restrição x ≠ a), as quatro operações com
  MMC de polinômios, racionalizar com o conjugado.
- **Armadilhas:** cancelar termo em vez de fator ((x + 3)/3 virar x + 1); esquecer a restrição de
  domínio; errar o sinal ao subtrair uma fração inteira; somar numeradores e denominadores.
- **Referência:** Intermediate Algebra 2e, cap. 7 (Rational Expressions and Functions).
- **Liga com 1.1:** o buraco é exatamente a restrição que o cancelamento esconde.

### 3.3 As duas lacunas do MATH 203 (Cálculo 1)

- **Derivadas das inversas trigonométricas** (§3.9 do Thomas, o livro do curso; §3.7 do OpenStax
  Calculus Volume 1). Não há arcsen nem arctg em `calculo-1`, e a autoavaliação oficial pede a
  derivada de arcsen²(x). Lugar: depois de Derivação implícita, que dá a demonstração. Armadilhas:
  1/√(1 + x²) no lugar de 1/√(1 − x²); esquecer a derivada de dentro; o sinal do arccos.
- **Linearização e diferenciais** (§3.11 do Thomas; §4.2 do OpenStax). Também ausentes de
  `calculo-1`. L(x) = f(a) + f′(a)(x − a) e dy = f′(x)·dx; estimar √4,1 e sen 0,1. Lugar: em
  Aplicações da derivada, ou como tópico logo antes. No Laboratório, é a atividade «Zoom até virar
  reta» (4.4).

### 3.4 Depois do Cálculo 1 — não agora

- **MATH 204:** espaços vetoriais, subespaços, base e dimensão, transformações lineares, matrizes
  elementares, diagonalização. A rotação é o exemplo central de transformação linear: Rᵀ = R⁻¹ e
  composição como produto.
- **MATH 205:** integrais trigonométricas (potências de seno, cosseno, tangente e secante). Em
  `tecnicas-de-integracao`, a trigonometria só aparece na substituição trigonométrica.

---

## 4. O Laboratório — o setor de treino interativo

O nome é sugestão. A ideia: um setor novo, em `/laboratorio`, onde **o aluno produz o gráfico e o
site confere**.

### 4.1 As três alas

| Ala | O que treina | Para que serve no caminho crítico |
| --- | --- | --- |
| Gráficos e plano cartesiano | marcar, arrastar, ler e esboçar | 9 das 20 questões do teste de qualificação; a análise de função racional da autoavaliação |
| Movimento | ver a equação virar movimento e o movimento virar gráfico | derivada como taxa, paramétricas, vetores do PHYS 204 |
| Resolver problemas | o caminho entre o enunciado e a conta | problemas de enunciado, que hoje quase não existem |

O Laboratório segue as regras que o resto do site já segue:

- a matemática em TypeScript puro, sem Angular, testável com Vitest;
- exercícios gerados com semente;
- correção que diagnostica, com `armadilhas` e conceito;
- resolução em passos (`Resolucao<T>`), a mesma da explicação.

### 4.2 Peça 1 — o plano interativo

O site já tem um plano cartesiano bom: `shared/components/math-plot` desenha curvas, pontos,
segmentos, áreas e retângulos em SVG, com tema, tradução e descrição para leitor de tela. Mas ele
só mostra. Nenhum gráfico do site aceita arrasto, e não há animação (`requestAnimationFrame` não
aparece no código). A `folha` e a `calculadora` já tratam eventos de ponteiro, e o padrão de arrasto
pode vir de lá.

Proposta: `shared/components/plano-interativo`, uma camada por cima do `app-math-plot`, com o
mesmo `viewBox`:

- **alças** arrastáveis, com Pointer Events e `setPointerCapture`, para mouse, dedo e caneta;
- **grade com encaixe**: a alça cai no ponto da grade mais próximo, e é isso que torna a correção
  exata;
- **teclado**: Tab passa de alça em alça, e as setas movem um passo da grade;
- **leitor de tela**: cada alça anuncia a própria coordenada («ponto A em (2, 3)»), via
  `aria-live`;
- **celular**: `touch-action: none` no SVG e área de toque de pelo menos 44 px por alça.

A conversão entre pixel e coordenada tem de ser a mesma do `math-plot`. Hoje as margens e os
limites são `computed` dentro do componente. O primeiro passo é levar essas contas para
`math-plot/models/math-plot.model.ts`, como funções puras, e fazer os dois componentes usarem as
mesmas.

### 4.3 Peça 2 — a resposta gráfica, dentro do mesmo `corrigir`

O treino corrige por `corrigir(gerador, exercicio, entrada: string)`, em
`core/treino/models/treino.model.ts`: o gerador lê o texto (`analisar`) e compara
(`saoEquivalentes`). A resposta gráfica entra pelo mesmo caminho, sem mudar a assinatura:

1. o plano interativo **serializa** o desenho num texto canônico, como `reta((0,-1),(2,3))` ou
   `circ((1,-2),3)`;
2. o `analisar` do gerador lê esse texto e devolve o tipo da resposta;
3. o `saoEquivalentes` compara com folga de meio passo da grade.

Assim armadilhas, domínio, revisão espaçada e as duas provas funcionam sem mudança.

O que falta no modelo é o **palco**: o que o exercício mostra e o que o aluno pode mexer.

```ts
/** Campo novo e opcional em Exercicio<T>. Sem ele, o exercício é o de hoje. */
export interface PalcoGrafico {
  readonly dominio: DominioPlot; // o mesmo tipo do math-plot
  readonly passoGrade: number; // 1, 0,5…: onde as alças encaixam
  readonly fixos: {
    // o que o enunciado mostra
    readonly curvas?: readonly CurvaPlot[];
    readonly pontos?: readonly PontoPlot[];
    readonly segmentos?: readonly SegmentoPlot[];
  };
  readonly alcas: readonly Alca[]; // o que o aluno arrasta
  readonly leitura: LeituraGrafica; // como as alças viram resposta
}

export interface Alca {
  readonly id: string;
  readonly rotulo: string; // «A», «vértice», «centro»
  readonly x: number; // posição inicial
  readonly y: number;
  /** Prende a alça a um eixo: a assíntota vertical só anda em x. */
  readonly trilho?: 'x' | 'y';
}

export type LeituraGrafica =
  | 'ponto'
  | 'pontos'
  | 'reta'
  | 'parabola'
  | 'circunferencia'
  | 'transformacao'
  | 'assintotas'
  | 'tracos';
```

As três telas que servem exercício — `area-treino`, `prova` e `surpresa` — trocam o
`app-campo-resposta` pelo `app-plano-interativo` quando o exercício tem `palco`.

**Os geradores só sorteiam respostas que caem na grade.** Se a reta certa corta o eixo em 1/3 e a
grade é de 0,5, o aluno nunca chega lá. Um guarda de teste novo sorteia muitas sementes de cada
gerador gráfico e confere que o gabarito é alcançável.

**Armadilhas gráficas.** O diagnóstico é o coração, como no resto do site:

| Leitura | Erro previsto | Como aparece no desenho |
| --- | --- | --- |
| ponto | trocou x e y | marcou (3, 2) em vez de (2, 3) |
| reta | inclinação com sinal trocado | reta espelhada |
| reta | usou Δx/Δy | inclinação inversa |
| perpendicular | usou −m em vez de −1/m | as retas não fazem 90° |
| parábola | h com sinal trocado | y = (x − 2)² com vértice em x = −2 |
| circunferência | usou r² como raio | círculo grande demais |
| transformação | f(x − 2) para a esquerda | deslocou para o lado errado |
| transformação | −f(x) no lugar de f(−x) | refletiu no eixo errado |
| assíntotas | assíntota onde o fator cancela | marcou o buraco como assíntota (1.1) |

### 4.4 Módulo A — Gráficos e plano cartesiano

Na ordem da trilha. A última coluna diz o que a atividade cobre no teste de qualificação (TQ) ou na
autoavaliação (AA) do MATH 203.

| Atividade | O aluno faz | O site confere | Cobre |
| --- | --- | --- | --- |
| Marcar e ler pontos | clica em (x, y); lê as coordenadas de um ponto dado | o ponto, na grade | a base de tudo |
| Distância e ponto médio | arrasta M até o meio de AB; mede AB | M e a distância | TQ: ponto médio e comprimento |
| Reta | arrasta dois pontos até ter y = mx + b | m e b, ou x = c | TQ: forma reduzida e reta horizontal |
| Paralela e perpendicular | desenha a reta pedida por um ponto dado | inclinação e passagem | TQ: paralela e perpendicular |
| Parábola | arrasta o vértice e um ponto | a, h e k; o eixo x = h | TQ: eixo de simetria; completar quadrado |
| Circunferência | arrasta o centro e um ponto da borda | centro e raio | TQ: equação da circunferência |
| Círculo trigonométrico | arrasta o ângulo até 2π/3; lê seno e cosseno | ângulo e sinais | TQ: sen(2π/3) e cotg(3π/2) |
| Transformações | arrasta uma cópia de f até virar a·f(x − h) + k | a, h, k e reflexões | AA: gráfico de módulo com transformações |
| Função racional | posiciona assíntotas e buracos | verticais, horizontal e buracos | AA: análise de função racional |
| Ler o gráfico | dado o gráfico, diz f(2), os zeros, onde cresce | números e intervalos | a leitura que o MATH 203 supõe |
| Esboço por traços | marca zeros, extremos, assíntotas e o sinal de f | os traços, não os pixels | AA: análise de função racional |
| Tangente | arrasta a reta tangente num ponto da curva | a inclinação, com folga | Cálculo 1 |
| De f para f′ | marca onde f′ zera, é positiva e é negativa | sinais e zeros de f′ | Cálculo 1 |
| Zoom até virar reta | aproxima a curva até parecer a tangente; escreve L(x) | L(x) | MATH 203 §3.11 (3.3) |

O esboço é conferido por traços porque desenho à mão livre não se corrige com segurança — e porque
os traços são justamente o que a análise de uma função pede.

### 4.5 Módulo B — Movimento

O objetivo não é simular física por si: é ver **a equação virar movimento e o movimento virar
gráfico**. É onde a derivada deixa de ser regra e vira velocidade.

| Cena | O aluno faz | A matemática |
| --- | --- | --- |
| Carrinho na reta | vê s(t), v(t) e a(t) andando junto com o carrinho; desenha v(t) para o carrinho parar em x = 5 | derivada como taxa; área sob v(t) como deslocamento |
| Qual gráfico é este movimento? | assiste a um movimento e escolhe, ou desenha, s(t) | leitura de gráfico |
| Lançamento | ajusta ângulo e velocidade para acertar um alvo | paramétricas; seno e cosseno para decompor; eliminar t dá uma parábola |
| Mola | casa A, ω e φ com um gráfico dado | amplitude, período e fase de A·cos(ωt + φ) |
| Forças | arrasta forças até a resultante zerar | vetores, componentes, equilíbrio (PHYS 204) |

O foguete pairando, com PD, fica fora do site até o Cálculo 1 acabar: a mesa o mandou para o
caderno do foguete, com a conta à mão conferida em Rust.

#### Biblioteca de física: precisa?

Para estas cenas, não. Cada uma tem solução fechada, ou é uma EDO simples que o motor já integra
(`core/math/calculo/edo/edo.ts`; `core/math/fisica/cinematica`, `movimento`, `rotacao`…). Um motor
de corpos rígidos resolve colisões e vínculos com o próprio integrador: o aluno veria o movimento,
não a equação, e o princípio «resolver é devolver a demonstração» se perderia.

Proposta, sem dependência nova:

- **a cena é uma função do tempo**: `estado(t)`, em TS puro, em `core/laboratorio/cenas`;
- **o componente desenha o instante t**, com um controle de tempo (`app-controle-parametro`) que
  toca e pausa, como o depurador já faz com `setInterval`. Rebobinar, parar num instante e testar
  saem de graça;
- **EDO sem solução fechada**: a trajetória sai pré-calculada pelo RK4 do motor, com passo fixo, e
  o componente interpola.

Quando uma biblioteca passaria a valer:

| Biblioteca | O que é | Quando usar |
| --- | --- | --- |
| [Rapier](https://rapier.rs) | motor 2D e 3D escrito em Rust, Apache-2.0, com bindings JS em WebAssembly e uma build determinística | contato, colisão e juntas, como as pernas do foguete tocando o chão; dá para escrever a cena em Rust |
| [Matter.js](https://brm.io/matter-js/) | motor 2D de corpos rígidos em JS puro, MIT | o mesmo, mais simples e sem WebAssembly |
| [Planck.js](https://github.com/piqnt/planck.js) | reescrita do Box2D em JS e TS, MIT | o mesmo, com a API do Box2D |
| [JSXGraph](https://jsxgraph.org) | geometria interativa e gráficos em JS puro, LGPL ou MIT, de um grupo de didática da matemática da Universidade de Bayreuth | só se o plano interativo próprio não der conta: trocar o `math-plot` quebraria tema, tradução e acessibilidade |

### 4.6 Módulo C — Resolver problemas

Hoje todo enunciado de matemática termina num número (a mesa contou cerca de 5 300), e os problemas
de contexto que ela olhou eram de um passo. Este módulo treina o caminho, com o método de Pólya em
quatro passos. Cada passo vira uma interação conferida:

| Passo | O que o aluno faz | Como o site confere |
| --- | --- | --- |
| 1. Entender | toca, no enunciado, o que é dado e o que é pedido; escolhe a unidade da resposta | conta, unidade e texto já são separados por `partesDoEnunciado` (`core/enunciados`) |
| 2. Planejar | escolhe a relação que liga o dado ao pedido, ou monta o esquema no plano interativo | opção certa; o esquema como resposta gráfica |
| 3. Executar | resolve com o campo de resposta de hoje | `corrigir`, como sempre |
| 4. Conferir | responde a checagens: a unidade bate? Se v dobra, t cai pela metade? O sinal faz sentido? | verdadeiro ou falso |

Formatos novos, que saem quase de graça dos `passos` que o motor já devolve:

- **complete o passo k**: exemplo resolvido com retirada gradual. No Fácil falta um passo; no
  Difícil, quase todos. Aqui ver a resolução é o exercício, então não zera a sequência (hoje,
  `core/treino/sessao-treino/sessao-treino.ts:172` conta desistir como erro);
- **que regra você violou?**: logo depois de um erro diagnosticado, o aluno escolhe a regra entre
  as armadilhas do tema;
- **ache o erro**: uma resolução inteira com um passo errado, e o aluno toca o passo;
- **verdadeiro ou falso, com contraexemplo**: prepara o «mostre que W é subespaço» do MATH 204;
- **monte a equação**: do enunciado à equação, sem resolver; confere-se pelo conjunto solução.

Todos voltam ao `corrigir` com uma resposta em texto canônico, como `passo:3` ou
`regra:sinal-ao-distribuir`.

### 4.7 Onde mora o código

```
src/app/
  core/laboratorio/
    resposta-grafica/   tipos, texto canônico, folga, armadilhas gráficas
    palco/              PalcoGrafico, Alca, LeituraGrafica
    cenas/              estado(t) de cada cena de movimento, sobre core/math/fisica
    problemas/          os quatro passos e os formatos novos
  shared/components/
    plano-interativo/   math-plot + alças (ponteiro, teclado, toque)
    palco-movimento/    a cena no instante t, com o controle de tempo
  features/laboratorio/ a rota /laboratorio, as três alas e as atividades
```

A matemática nova mora em `core/`, como manda o README, e os geradores gráficos implementam
`GeradorExercicio`.

### 4.8 Laboratório primeiro, trilha depois

Na primeira versão, o Laboratório não mexe na trilha nem no domínio: é treino livre. Quando uma
atividade se provar — correção sem falso negativo, boa no celular —, o tipo gráfico entra no
gerador do tópico correspondente (`funcao-afim`, `funcao-quadratica`, `circunferencia`,
`ponto-e-reta`, `transformacoes-de-graficos`, `funcoes-racionais`) e passa a contar para o domínio.

### 4.9 Critérios de aceite da primeira versão

- [ ] O plano interativo funciona com mouse, dedo e teclado, e anuncia as coordenadas.
- [ ] Existem as atividades Pontos, Reta, Paralela e perpendicular, Parábola e Circunferência, cada
      uma com pelo menos três armadilhas diagnosticadas.
- [ ] Elas cobrem as 7 questões de plano cartesiano do teste de qualificação.
- [ ] Todo gabarito sorteado cai na grade (guarda de teste com muitas sementes).
- [ ] Texto canônico → `analisar` → serializar devolve o mesmo desenho (spec de ida e volta).
- [ ] Nada muda na trilha, no domínio ou nas provas.
- [ ] `npm test` passa, inclusive o guarda de traduções.

---

## 5. Fora de escopo

- Física com colisões e motor de corpos rígidos (4.5).
- PD, Kalman, quatérnios e sistemas x′ = Ax: caderno do foguete, até o Cálculo 1 acabar.
- 3D no Laboratório: o `vista-3d` fica com o Cálculo 3.
- Corrigir desenho à mão livre por pixel: confere-se por traços (4.4).
- Ondas, Óptica e Física moderna no plano pessoal, até a escolha da eletiva.

---

## 6. Ordem de execução

Cada peça entra pouco antes de você chegar ao tópico que ela serve. A ordem supõe que você começa
do zero; se o teste de qualificação mostrar outra coisa, comece do ponto em que você está.

| # | O quê | Seção | Quando |
| --- | --- | --- | --- |
| 1 | Corrigir os erros e as hipóteses; consertar o motor de racionais | 1 | já |
| 2 | Atualizar comentários e documentos | 2 | já |
| 3 | Inteiros e porcentagem | 3.1 | antes de Frações |
| 4 | Plano interativo, resposta gráfica, Pontos e Reta; o tópico Plano cartesiano | 4.2–4.4, 3.1 | antes de Equação do 1º grau |
| 5 | Frações algébricas | 3.2 | logo depois de Fatoração |
| 6 | Resolver problemas: complete o passo, ache o erro, regra violada | 4.6 | durante a Álgebra |
| 7 | Distância e ponto médio, Paralela e perpendicular, Parábola, Circunferência | 4.4 | antes de Funções |
| 8 | Transformações, Função racional, Ler o gráfico, Círculo trigonométrico | 4.4 | antes de Transformações de gráficos e de Trigonometria |
| 9 | Derivadas das inversas trigonométricas e linearização | 3.3 | antes do Cálculo 1 |
| 10 | Tangente, De f para f′, Zoom até virar reta, Esboço por traços | 4.4 | durante o Cálculo 1 |
| 11 | Movimento | 4.5 | durante o Cálculo 1 |
| 12 | MATH 204 com a rotação; integrais trigonométricas | 3.4 | depois do Cálculo 1 |

---

## 7. Fontes

- Mesa-redonda de 15/12/2026: documento «Mesa-redonda: as matérias do Estudos Matemáticos».
- Concordia, consultada em 15/12/2026:
  - [plano de curso de MATH 203, outono de 2026](https://www.concordia.ca/content/dam/artsci/math-stats/docs/Outlines2026-2027/CourseOutlinesFall26/MATH203_2_26.pdf): seções cobertas e teste de qualificação, com gabarito;
  - [autoavaliação de MATH 203](https://www.concordia.ca/content/dam/concordia/offices/ssc/learning/documents/math-assessment/math-203-self-assessment.pdf);
  - planos de [MATH 204](https://www.concordia.ca/content/dam/artsci/math-stats/docs/Outlines2026-2027/CourseOutlinesFall26/MATH204_2_26.pdf) e [MATH 205](https://www.concordia.ca/content/dam/artsci/math-stats/docs/Outlines2026-2027/CourseOutlinesFall26/MATH205_2_26.pdf);
  - calendário: [71.20.2, Extended Credit Program](https://www.concordia.ca/academics/undergraduate/calendar/current/section-71-gina-cody-school-of-engineering-and-computer-science/section-71-20-beng/section-71-20-2-alternative-entry-programs.html), [seção 14, Mature Entry](https://www.concordia.ca/academics/undergraduate/calendar/current/section-14-alternative-entry/mature-entry.html), [71.10, regras acadêmicas](https://www.concordia.ca/academics/undergraduate/calendar/current/section-71-gina-cody-school-of-engineering-and-computer-science/section-71-10-gina-cody-school-of-engineering-and-computer-science.html) e [cursos de Física](https://www.concordia.ca/academics/undergraduate/calendar/current/section-31-faculty-of-arts-and-science/section-31-230-department-of-physics/physics-courses.html);
  - [sequência de cursos do Mature Entry e do ECP](https://www.concordia.ca/ginacody/students/academic-services/undergraduate/course-sequences/mature-entry.html).
- Livros abertos: OpenStax Prealgebra 2e (caps. 3 e 6), Intermediate Algebra 2e (cap. 7) e
  Calculus Volume 1 (§3.7 e §4.2).
- Bibliotecas: os links da tabela em 4.5.
