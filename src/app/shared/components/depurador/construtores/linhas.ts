import { LinhaPseudo } from '@shared/components/depurador/models/depurador.model';

/**
 * O pseudo-código de cada laço, montado a partir do dicionário global.
 *
 * Fica aqui, e não no `i18n.json` de cada tópico, porque o mesmo laço aparece
 * em vários: a varredura da área serve ao Teorema Fundamental, à integral
 * definida, às aplicações e à imprópria. Repetir as quatro linhas em seis
 * arquivos seria convidar a que uma delas divergisse das outras.
 *
 * Quase tudo é notação — `S`, `Δx`, `yᵢ` —, que é a mesma nas três línguas por
 * direito; só as palavras estruturais («para», «enquanto», «devolve») mudam.
 */

/** O que o chamador passa: o `t` do `I18nService`. */
export type Traduzir = (chave: string) => string;

const montar = (
  t: Traduzir,
  linhas: readonly (readonly [chave: string, recuo?: 0 | 1 | 2])[],
): readonly LinhaPseudo[] =>
  linhas.map(([chave, recuo]) => ({ texto: t(`depurador.${chave}`), recuo }));

/** A soma de Riemann: um retângulo de cada vez. */
export const linhasDeRiemann = (t: Traduzir): readonly LinhaPseudo[] =>
  montar(t, [
    ['riemannLargura'],
    ['riemannZera'],
    ['riemannPara'],
    ['riemannAmostra', 1],
    ['riemannAcumula', 1],
    ['riemannDevolve'],
  ]);

/** A secante virando tangente: um `h` de cada vez. */
export const linhasDaSecante = (t: Traduzir): readonly LinhaPseudo[] =>
  montar(t, [
    ['secanteInicia'],
    ['secanteEnquanto'],
    ['secanteInclinacao', 1],
    ['secanteEncolhe', 1],
    ['secanteTende'],
  ]);

/** A área acumulada: o limite superior andando. */
export const linhasDaVarredura = (t: Traduzir): readonly LinhaPseudo[] =>
  montar(t, [
    ['varreduraZera'],
    ['varreduraPara'],
    ['varreduraAcumula', 1],
    ['varreduraDevolve'],
  ]);

/** Derivar ou integrar um polinômio: um termo de cada vez. */
export const linhasDeTermos = (t: Traduzir): readonly LinhaPseudo[] =>
  montar(t, [
    ['termosZera'],
    ['termosPara'],
    ['termosRegra', 1],
    ['termosAcumula', 1],
    ['termosDevolve'],
  ]);

/** Chegar perto de um ponto: uma casa decimal de cada vez. */
export const linhasDaAproximacao = (t: Traduzir): readonly LinhaPseudo[] =>
  montar(t, [
    ['aproxInicia'],
    ['aproxEnquanto'],
    ['aproxPonto', 1],
    ['aproxValor', 1],
    ['aproxEncolhe', 1],
    ['aproxTende'],
  ]);

/** A regra da cadeia: uma camada de cada vez, de fora para dentro. */
export const linhasDeCamadas = (t: Traduzir): readonly LinhaPseudo[] =>
  montar(t, [
    ['camadasInicia'],
    ['camadasPara'],
    ['camadasDeriva', 1],
    ['camadasMultiplica', 1],
    ['camadasDevolve'],
  ]);

/** Uma série: a soma parcial crescendo termo a termo. */
export const linhasDaSerie = (t: Traduzir): readonly LinhaPseudo[] =>
  montar(t, [
    ['serieZera'],
    ['seriePara'],
    ['serieTermo', 1],
    ['serieAcumula', 1],
    ['serieTende'],
  ]);

/** Euler: a solução andando `h` por vez atrás da inclinação. */
export const linhasDeEuler = (t: Traduzir): readonly LinhaPseudo[] =>
  montar(t, [
    ['eulerInicia'],
    ['eulerPara'],
    ['eulerInclinacao', 1],
    ['eulerAvanca', 1],
    ['eulerDevolve'],
  ]);

/** Ler um objeto grande demais para a tela, um corte de cada vez. */
export const linhasDasFatias = (t: Traduzir): readonly LinhaPseudo[] =>
  montar(t, [['fatiasPara'], ['fatiasCorta', 1], ['fatiasObserva', 1], ['fatiasFim']]);

/** Por partes repetida: o método tabular, com o sinal alternando. */
export const linhasDaTabela = (t: Traduzir): readonly LinhaPseudo[] =>
  montar(t, [
    ['tabelaInicia'],
    ['tabelaEnquanto'],
    ['tabelaDeriva', 1],
    ['tabelaAcumula', 1],
    ['tabelaDevolve'],
  ]);

/** O contorno de Green: um lado de cada vez, somando o que o campo faz. */
export const linhasDoContorno = (t: Traduzir): readonly LinhaPseudo[] =>
  montar(t, [
    ['contornoZera'],
    ['contornoPara'],
    ['contornoAcumula', 1],
    ['contornoCompara'],
  ]);
