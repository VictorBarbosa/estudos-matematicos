import { achatar, type DicionarioBruto } from '@core/i18n/models/i18n.model';
import en from '@core/i18n/dicionarios/en.json';
import fr from '@core/i18n/dicionarios/fr.json';
import pt from '@core/i18n/dicionarios/pt.json';
import {
  linhasDaAproximacao,
  linhasDaSecante,
  linhasDeRiemann,
} from '@shared/components/depurador/construtores/linhas';

/**
 * O pseudo-código nas três línguas.
 *
 * A regra do desenho tem duas metades, e as duas podem quebrar caladas: uma
 * linha que esqueceu de ser traduzida aparece em português na tela francesa, e
 * um símbolo «traduzido» vira notação errada.
 *
 * O teste fala direto com os dicionários, sem montar tela nenhuma. A versão
 * anterior montava o componente e ESPERAVA o francês ser baixado — o idioma
 * novo não vem no pacote inicial —, e esperar por relógio num runner de duas
 * CPUs é como se escreve um teste que falha às terças.
 */
const DICIONARIOS = {
  pt: achatar(pt as DicionarioBruto),
  fr: achatar(fr as DicionarioBruto),
  en: achatar(en as DicionarioBruto),
};

const em = (idioma: keyof typeof DICIONARIOS) => (chave: string) =>
  DICIONARIOS[idioma][chave] ?? `FALTA:${chave}`;

const textos = (
  montar: (t: (chave: string) => string) => readonly { texto: string }[],
  idioma: keyof typeof DICIONARIOS,
): string[] => montar(em(idioma)).map((linha) => linha.texto);

describe('o pseudo-código nas três línguas', () => {
  it('a soma de Riemann traduz as palavras e preserva os símbolos', () => {
    expect(textos(linhasDeRiemann, 'fr')).toEqual([
      'Δx ← (b − a) / n',
      'S ← 0',
      'pour i de 1 à n :',
      'yᵢ ← f(xᵢ)',
      'S ← S + yᵢ · Δx',
      'renvoyer S',
    ]);

    expect(textos(linhasDeRiemann, 'en')).toEqual([
      'Δx ← (b − a) / n',
      'S ← 0',
      'for i from 1 to n:',
      'yᵢ ← f(xᵢ)',
      'S ← S + yᵢ · Δx',
      'return S',
    ]);
  });

  it('a secante e a aproximação também mudam de língua', () => {
    expect(textos(linhasDaSecante, 'fr')).toContain('tant que h > 0 :');
    expect(textos(linhasDaSecante, 'en')).toContain('while h > 0:');
    expect(textos(linhasDaAproximacao, 'fr')).toContain('tant que d > 0 :');
    expect(textos(linhasDaAproximacao, 'en')).toContain('while d > 0:');
  });

  it('só as palavras mudam: a notação é a mesma nas três', () => {
    for (const idioma of ['fr', 'en'] as const) {
      const portugues = textos(linhasDeRiemann, 'pt');
      const outra = textos(linhasDeRiemann, idioma);
      const diferentes = outra.filter((linha, i) => linha !== portugues[i]);

      // Duas das seis linhas têm palavra: o «para» e o «devolve».
      expect(diferentes.length, idioma).toBe(2);
    }
  });

  it('nenhuma chave do pseudo-código falta em nenhuma língua', () => {
    const faltando: string[] = [];

    for (const idioma of ['pt', 'fr', 'en'] as const) {
      for (const montar of [linhasDeRiemann, linhasDaSecante, linhasDaAproximacao]) {
        for (const linha of textos(montar, idioma)) {
          if (linha.startsWith('FALTA:')) {
            faltando.push(`${idioma}/${linha}`);
          }
        }
      }
    }

    expect(faltando).toEqual([]);
  });
});
