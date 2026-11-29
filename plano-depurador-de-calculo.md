# O depurador de cálculo — ver o laço rodando

> Entregue em 29 de novembro de 2026. Vale para os **32 tópicos de cálculo** —
> todos eles, cada um com o laço que o tópico de fato executa.

## O problema

A aba **Explorar** mostrava o **resultado** de um laço que nunca aparecia. Em
`soma-de-riemann`, o deslizante ia de 1 a 100 retângulos e os cem surgiam de uma
vez: dava para ver a área coberta, não a soma sendo construída. Em
`definicao-de-derivada`, a secante saltava de uma posição para outra, sem o
movimento de `h` encolhendo.

A ideia que esses tópicos existem para ensinar — *acumular um pedaço de cada
vez* e *refinar até o erro sumir* — era exatamente a que ficava invisível.

## A ideia

Um painel de depuração ao lado do gráfico, **só na explicação**, nunca no
treino:

```
Δx ← (b − a) / n        ┌───────────────┐
S ← 0                   │   ▏▎▍▌█       │  ← só o que já foi somado,
para i de 1 até n:      │               │     mais o atual em destaque
▶   yᵢ ← f(xᵢ)          └───────────────┘
    S ← S + yᵢ · Δx
devolve S               n 6 │ xᵢ 0,67 │ yᵢ 0,44 │ S 0,52
                        ⏮ ◀ ▶Executar ▶❚ ⏭   lenta·normal·rápida
```

## Três responsabilidades separadas

É isso que faz **um** componente servir a 28 telas.

| Quem | Sabe matemática? | Sabe de tempo? |
|---|---|---|
| Construtores de quadro (`@shared/components/depurador/construtores/`) | sim | não |
| `Depurador` (o componente) | **não** | sim |
| A página do tópico, por `<ng-content select="[palco]">` | sim | não |

O depurador recebe uma lista de quadros prontos, anda nela e avisa onde está;
quem desenha é a página, lendo o mesmo índice. Ele nunca soube o que é um
retângulo.

## Os onze laços

Nenhum deles foi inventado para caber no formato: cada um é o que o tópico
realmente faz.

| Laço | O que percorre | Tópicos |
|---|---|---|
| `riemann-quadros` | um retângulo por vez, `S += yᵢ·Δx` | soma de Riemann |
| `varredura-quadros` | o limite superior andando, `A(x)` crescendo | integral definida, TFC, aplicações, imprópria, física, integrais múltiplas e de linha |
| `secante-quadros` | um `h` por vez, a secante girando | definição de derivada, trigonométricas, exponencial, parciais, direcional |
| `termos-quadros` | um termo do polinômio por vez | regras de derivação, indefinida, aplicações, taxa de variação |
| `aproximacao-quadros` | a distância ao ponto caindo de dez em dez | limites, laterais, continuidade |
| `camadas-quadros` | de fora para dentro | regra da cadeia, derivação implícita |
| `soma-parcial-quadros` | um termo da série por vez | sequências e séries, Taylor |
| `euler-quadros` | um passo `h` atrás da inclinação | métodos numéricos, EDO 1ª, EDO 2ª, aplicações |
| `fatias-quadros` | um corte por vez, sem acumular nada | funções de várias variáveis, coordenadas no espaço |
| `varredura` + contorno | um lado do contorno por vez | teoremas integrais (Green) |
| `tabela-quadros` | uma linha da tabela por vez, sinal alternando | técnicas de integração (por partes) |

## As decisões que custaram pensamento

**Os quadros são pré-computados.** O relógio só incrementa um índice. «Ir para o
quadro 17» é idêntico a «chegar lá rodando» — propriedade de que o passo manual
depende —, o custo por tique é zero, e o teste do componente não precisa de
matemática nenhuma.

**A escala vertical passou a ser declarada.** O `math-plot` sabe deduzir
`yMin`/`yMax` amostrando 200 pontos por curva, mas isso o faria reajustar o eixo
a cada quadro: o gráfico pularia sozinho durante a convergência, que é o
contrário do que uma demonstração precisa mostrar.

**O depurador para quando o painel sai da tela.** `topico-layout` troca de aba
com `[hidden]`, **sem destruir** o componente — sem isso, o relógio seguiria
rodando atrás da sessão de exercícios.

**A convergência virou tabela, não animação.** Dobrar o `n` no meio da execução
invalidaria o passo corrente, e cem paradas não ensinam nada que doze não
ensinem. Quatro linhas — n = 4, 8, 16, 32 — mostram o erro caindo pela metade.
O `n` do depurador é separado do `n` do painel de cima, de propósito.

**O pseudo-código é simbólico.** `S`, `Δx`, `yᵢ`, `h` são notação, iguais nas
três línguas por direito. Só as palavras estruturais traduzem — na soma de
Riemann, 2 das 6 linhas —, e um teste garante exatamente isso. Era também a
única saída viável: `textos.spec.ts` reprova frase com 25 caracteres ou mais
idêntica ao português.

**Onde não há laço, não há depurador.** A honestidade importa aqui:

- **Na derivada o laço não tem acumulador nem última volta.** `h → 0` é um
  limite, e a sequência `h, h/2, h/4…` é escolha nossa. O fecho diz `m → f′(x)`,
  e não «devolve m»; um teste exige que a distância até a derivada exata caia a
  cada volta.
- **Nem todo laço acumula.** `fatias-quadros` percorre e só: uma superfície de
  duas variáveis não cabe num gráfico plano, e o que se faz é prender o `y` e
  olhar a curva que sobra. Fingir um acumulador ali seria mentira, então o
  painel mostra o valor do corte corrente, nunca um total.
- **A substituição não tem laço, e o depurador não aparece nela.** É uma
  reescrita só, feita uma vez — o `passo-a-passo` já a mostra melhor. Quem
  repete é a integração por partes, até a derivada de `u` zerar: tem condição de
  parada, acumulador e corpo. O método tabular é esse laço escrito como tabela,
  e o sinal alternando — onde quase todo erro acontece — vira uma linha do
  pseudo-código em vez de uma regra decorada. Na aba da substituição, a tela
  **diz** por que não há laço, em vez de inventar um.
- **Em Green, o acumulador é próprio.** Cada lado do contorno tem o seu
  integrando; passar Simpson pelos cantos divergiria do número que a própria
  tela mostra. Um teste exige que a volta completa feche com esse número.

**Começa parado.** `prefers-reduced-motion` desliga o auto-play de vez (por
`matchMedia` em TypeScript — a regra CSS global não para `setInterval` nenhum);
a narração para leitor de tela só fala quando a execução para, porque anunciar
quatro valores a cada 700 ms afogaria quem depende dela.

## Por que na aba Explorar, e não no modal de teoria

Quatro motivos, e o primeiro basta:

1. No vocabulário do projeto, «explicação» **é** a aba Explorar — e o modal é
   aberto de dentro do treino, que era justamente o lugar excluído.
2. `Teoria` é dado puro e serializável; quadros precisam de uma função e de um
   `n` que o aluno controla.
3. `teoria-dialog` é instância única no shell, ou seja, caminho crítico do
   pacote.
4. `teoria-dialog.spec.ts` exige que o modal comece literalmente vazio.

Resultado: nenhuma das oito travas de `teorias.spec.ts` entrou em jogo.

## Onde está o código

| Caminho | O que é |
|---|---|
| `src/app/shared/components/depurador/` | o componente, o modelo e os oito construtores |
| `src/app/shared/components/depurador/construtores/linhas.ts` | o pseudo-código, montado do dicionário global |
| `src/app/core/dispositivo/services/movimento.service.ts` | quem pediu menos movimento |
| `src/app/core/i18n/dicionarios/{pt,fr,en}.json` | seção `depurador` |

## Como conferir

```bash
npm test -- --watch=false --include=app/shared/components/depurador
npm test                      # a suíte inteira
npm run verificar:geradores   # intocado: o depurador não sorteia nada
npm start                     # e abrir qualquer tópico de cálculo → Explorar
```

Na tela: entra parado; ▶ acende um pedaço de cada vez com o acumulador crescendo
no painel; ⏭ salta ao fim; o gráfico **não muda de escala** durante a execução; e
trocar para a aba Treinar com o depurador tocando **para** o relógio.

Dois testes valem pelos outros: `depurador-nas-telas.spec.ts` monta as 32 telas
e percorre cada laço quadro a quadro, conferindo que sempre há exatamente uma
linha ativa e que nenhuma chave de tradução vazou crua; e
`depurador-nos-idiomas.spec.ts` confere que as palavras mudam de língua e que os
símbolos não.
