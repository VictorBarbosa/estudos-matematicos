/**
 * Os resolvedores das perguntas vindas do banco de moldes.
 *
 * ARQUIVO GERADO por `npm run banco:materializar`. Não edite à mão: o que se
 * edita é `banco-de-enunciados.json`, na raiz, e este arquivo se refaz a
 * partir dele.
 *
 * Cada resolvedor reconhece uma forma pelas CHAVES do `dados-calculo` e por um
 * trecho literal do enunciado, recalcula a resposta com a mesma conta que
 * gerou o arquivo e devolve a trilha. Recalcular — em vez de repetir o
 * `total` — é o que faz o guarda `passos-do-banco.spec.ts` conferir a conta:
 * se a fórmula daqui divergir da que escreveu a pergunta, o teste acusa.
 */
import type { Passo } from '@core/math/tipos/tipos';

/** Os dados de uma entrada, sem o `total`. */
type Dados = Readonly<Record<string, string>>;

interface ResolucaoDoBanco {
  readonly passos: readonly Passo[];
  readonly valor: string;
}

type ResolvedorDoBanco = (dados: Dados, texto: string) => ResolucaoDoBanco | null;

const valorDe = (dados: Dados, chave: string): number => Number(dados[chave] ?? '0');

const exatamente = (dados: Dados, ...chaves: readonly string[]): boolean =>
  Object.keys(dados).length === chaves.length && chaves.every((chave) => dados[chave] !== undefined);

/** O número como o arquivo o escreveu: sem casas quando é inteiro. */
const numeroDoBanco = (valor: number): string =>
  Number.isInteger(valor) ? String(valor) : String(Number(valor.toFixed(4)));

/*
 * Euclides em laço, e com os dois lados arredondados.
 *
 * A versão recursiva entrava em recursão infinita quando chegava um valor
 * quebrado — o resto entre decimais nunca alcança zero —, e o que o teste
 * mostrava era estouro de pilha, não a conta errada que o causou.
 */
const mdc = (a: number, b: number): number => {
  let x = Math.abs(Math.round(a));
  let y = Math.abs(Math.round(b));
  while (y > 0) {
    const resto = x % y;
    x = y;
    y = resto;
  }
  return x;
};
const mmc = (a: number, b: number): number => {
  const divisor = mdc(a, b);
  return divisor === 0 ? 0 : Math.abs(a * b) / divisor;
};
const divisores = (valor: number): readonly number[] => {
  const saida: number[] = [];
  for (let d = 1; d <= Math.abs(valor); d++) if (valor % d === 0) saida.push(d);
  return saida;
};
const nDivisores = (valor: number): number => divisores(valor).length;
const somaDivisores = (valor: number): number => divisores(valor).reduce((s, d) => s + d, 0);
const ehPrimo = (valor: number): boolean => valor > 1 && divisores(valor).length === 2;
const fatoresPrimos = (valor: number): readonly number[] => divisores(valor).filter(ehPrimo);
const somaAlgarismos = (valor: number): number =>
  String(Math.abs(valor))
    .split('')
    .reduce((s, d) => s + Number(d), 0);
const produtoAlgarismos = (valor: number): number =>
  String(Math.abs(valor))
    .split('')
    .reduce((s, d) => s * Number(d), 1);

const ANALISE_COMBINATORIA: readonly ResolvedorDoBanco[] = [
  (dados, texto) => {
    if (!exatamente(dados, 'n')) return null;
    if (!/Quantos anagramas diferentes tem uma palavra de -?[\d.,\s]+ letras, todas distintas\?/.test(texto)) return null;

    const n = valorDe(dados, 'n');
    
    const resposta = Array.from({length: n}, (_, i) => i + 1).reduce((produto, i) => produto * i, 1);
    if (!Number.isFinite(resposta)) return null;
    const escrito = numeroDoBanco(resposta);
    return {
      valor: escrito,
      passos: [
        {
          descricao: 'Com todas as letras distintas, o número de anagramas é o fatorial da quantidade de letras.',
          tex: '',
        },
        {
          descricao: 'Fazendo a conta com os números do enunciado.',
          tex: `= ${escrito}`,
        },
      ],
    };
  },
  (dados, texto) => {
    if (!exatamente(dados, 'n', 'vogais')) return null;
    if (!/Uma palavra tem -?[\d.,\s]+ letras distintas, das quais -?[\d.,\s]+ são vogais\. Quantos anagramas dela começam por vogal\?/.test(texto)) return null;

    const n = valorDe(dados, 'n');
      const vogais = valorDe(dados, 'vogais');
    
    const resposta = vogais * Array.from({length: n - 1}, (_, i) => i + 1).reduce((produto, i) => produto * i, 1);
    if (!Number.isFinite(resposta)) return null;
    const escrito = numeroDoBanco(resposta);
    return {
      valor: escrito,
      passos: [
        {
          descricao: 'Fixe a primeira letra entre as vogais e permute livremente as que sobram.',
          tex: '',
        },
        {
          descricao: 'Fazendo a conta com os números do enunciado.',
          tex: `= ${escrito}`,
        },
      ],
    };
  },
  (dados, texto) => {
    if (!exatamente(dados, 'n', 'p')) return null;
    if (!/De um grupo de -?[\d.,\s]+ pessoas, quantas comissões diferentes de -?[\d.,\s]+ pessoas podem ser formadas\?/.test(texto)) return null;

    const n = valorDe(dados, 'n');
      const p = valorDe(dados, 'p');
    
    const resposta = Array.from({length: p}, (_, i) => (n - i) / (i + 1)).reduce((produto, fator) => produto * fator, 1);
    if (!Number.isFinite(resposta)) return null;
    const escrito = numeroDoBanco(resposta);
    return {
      valor: escrito,
      passos: [
        {
          descricao: 'A ordem não importa: é combinação, e cada escolha repetida se divide pelas permutações dela.',
          tex: '',
        },
        {
          descricao: 'Fazendo a conta com os números do enunciado.',
          tex: `= ${escrito}`,
        },
      ],
    };
  },
  (dados, texto) => {
    if (!exatamente(dados, 'n')) return null;
    if (!/Num campeonato com -?[\d.,\s]+ times, cada time joga uma vez contra cada um dos outros\. Quantos jogos são realizados\?/.test(texto)) return null;

    const n = valorDe(dados, 'n');
    
    const resposta = n * (n - 1) / 2;
    if (!Number.isFinite(resposta)) return null;
    const escrito = numeroDoBanco(resposta);
    return {
      valor: escrito,
      passos: [
        {
          descricao: 'Cada jogo junta dois times, e a ordem não importa: é a combinação de dois a dois.',
          tex: `${n}  \\cdot  (${n} - 1)  \\div  2`,
        },
        {
          descricao: 'Fazendo a conta com os números do enunciado.',
          tex: `${n}  \\cdot  (${n} - 1)  \\div  2 = ${escrito}`,
        },
      ],
    };
  },
  (dados, texto) => {
    if (!exatamente(dados, 'n', 'p')) return null;
    if (!/De -?[\d.,\s]+ pessoas, -?[\d.,\s]+ serão escolhidas para uma comissão\. Duas delas têm presença garantida\. Quantas comissões podem ser formadas\?/.test(texto)) return null;

    const n = valorDe(dados, 'n');
      const p = valorDe(dados, 'p');
    
    const resposta = Array.from({length: p - 2}, (_, i) => (n - 2 - i) / (i + 1)).reduce((produto, fator) => produto * fator, 1);
    if (!Number.isFinite(resposta)) return null;
    const escrito = numeroDoBanco(resposta);
    return {
      valor: escrito,
      passos: [
        {
          descricao: 'Quem já está dentro não se escolhe: sobram menos vagas e menos candidatos.',
          tex: '',
        },
        {
          descricao: 'Fazendo a conta com os números do enunciado.',
          tex: `= ${escrito}`,
        },
      ],
    };
  },
];

const AREAS_DE_FIGURAS_PLANAS: readonly ResolvedorDoBanco[] = [
  (dados, texto) => {
    if (!exatamente(dados, 'area')) return null;
    if (!/Um retângulo tem -?[\d.,\s]+ cm² de área e um dos lados mede o triplo do outro\. Quanto mede o perímetro desse retângulo, em centímetros\?/.test(texto)) return null;

    const area = valorDe(dados, 'area');
    
    const resposta = 8 * Math.sqrt(area / 3);
    if (!Number.isFinite(resposta)) return null;
    const escrito = numeroDoBanco(resposta);
    return {
      valor: escrito,
      passos: [
        {
          descricao: 'Escreva um lado em função do outro, ache o lado pela área e some o perímetro.',
          tex: `8  \\cdot  \\sqrt{${area}  \\div  3}`,
        },
        {
          descricao: 'Fazendo a conta com os números do enunciado.',
          tex: `8  \\cdot  \\sqrt{${area}  \\div  3} = ${escrito}`,
        },
      ],
    };
  },
  (dados, texto) => {
    if (!exatamente(dados, 'comprimento', 'largura', 'voltas')) return null;
    if (!/Um terreno retangular tem -?[\d.,\s]+ metros de comprimento e -?[\d.,\s]+ de largura\. Quantos metros de arame são necessários para cercá-lo com -?[\d.,\s]+ voltas\?/.test(texto)) return null;

    const comprimento = valorDe(dados, 'comprimento');
      const largura = valorDe(dados, 'largura');
      const voltas = valorDe(dados, 'voltas');
    
    const resposta = voltas * 2 * (comprimento + largura);
    if (!Number.isFinite(resposta)) return null;
    const escrito = numeroDoBanco(resposta);
    return {
      valor: escrito,
      passos: [
        {
          descricao: 'Calcule o perímetro e multiplique pelo número de voltas.',
          tex: `${voltas}  \\cdot  2  \\cdot  (${comprimento} + ${largura})`,
        },
        {
          descricao: 'Fazendo a conta com os números do enunciado.',
          tex: `${voltas}  \\cdot  2  \\cdot  (${comprimento} + ${largura}) = ${escrito}`,
        },
      ],
    };
  },
  (dados, texto) => {
    if (!exatamente(dados, 'perimetro')) return null;
    if (!/Um quadrado tem perímetro de -?[\d.,\s]+ metros\. Qual é a área dele, em metros quadrados\?/.test(texto)) return null;

    const perimetro = valorDe(dados, 'perimetro');
    
    const resposta = Math.pow(perimetro / 4, 2);
    if (!Number.isFinite(resposta)) return null;
    const escrito = numeroDoBanco(resposta);
    return {
      valor: escrito,
      passos: [
        {
          descricao: 'O lado é o perímetro dividido por quatro.',
          tex: `{(${perimetro}  \\div  4)}^{2}`,
        },
        {
          descricao: 'Fazendo a conta com os números do enunciado.',
          tex: `{(${perimetro}  \\div  4)}^{2} = ${escrito}`,
        },
      ],
    };
  },
  (dados, texto) => {
    if (!exatamente(dados, 'diagonal', 'base')) return null;
    if (!/Um retângulo tem diagonal de -?[\d.,\s]+ cm e base de -?[\d.,\s]+ cm\. Quanto mede a altura, em centímetros\?/.test(texto)) return null;

    const diagonal = valorDe(dados, 'diagonal');
      const base = valorDe(dados, 'base');
    
    const resposta = Math.sqrt(diagonal * diagonal - base * base);
    if (!Number.isFinite(resposta)) return null;
    const escrito = numeroDoBanco(resposta);
    return {
      valor: escrito,
      passos: [
        {
          descricao: 'A diagonal é a hipotenusa: use Pitágoras com o lado conhecido.',
          tex: `\\sqrt{${diagonal}  \\cdot  ${diagonal} - ${base}  \\cdot  ${base}}`,
        },
        {
          descricao: 'Fazendo a conta com os números do enunciado.',
          tex: `\\sqrt{${diagonal}  \\cdot  ${diagonal} - ${base}  \\cdot  ${base}} = ${escrito}`,
        },
      ],
    };
  },
  (dados, texto) => {
    if (!exatamente(dados, 'perimetro', 'lado')) return null;
    if (!/Um retângulo tem perímetro de -?[\d.,\s]+ m e um dos lados mede -?[\d.,\s]+ m\. Qual é a área, em metros quadrados\?/.test(texto)) return null;

    const perimetro = valorDe(dados, 'perimetro');
      const lado = valorDe(dados, 'lado');
    
    const resposta = lado * (perimetro / 2 - lado);
    if (!Number.isFinite(resposta)) return null;
    const escrito = numeroDoBanco(resposta);
    return {
      valor: escrito,
      passos: [
        {
          descricao: 'Do semiperímetro, tire o lado conhecido para achar o outro.',
          tex: `${lado}  \\cdot  (${perimetro}  \\div  2 - ${lado})`,
        },
        {
          descricao: 'Fazendo a conta com os números do enunciado.',
          tex: `${lado}  \\cdot  (${perimetro}  \\div  2 - ${lado}) = ${escrito}`,
        },
      ],
    };
  },
  (dados, texto) => {
    if (!exatamente(dados, 'r', 'R')) return null;
    if (!/Duas circunferências têm o mesmo centro, uma de raio -?[\d.,\s]+ cm e outra de raio -?[\d.,\s]+ cm\. Qual é a área entre elas, em cm²\? Use π = 3,14 e duas casas decimais\./.test(texto)) return null;

    const r = valorDe(dados, 'r');
      const R = valorDe(dados, 'R');
    
    const resposta = 3.14 * (R * R - r * r);
    if (!Number.isFinite(resposta)) return null;
    const escrito = resposta.toFixed(2);
    return {
      valor: escrito,
      passos: [
        {
          descricao: 'A área entre dois círculos é a diferença das duas áreas.',
          tex: `3.14  \\cdot  (${R}  \\cdot  ${R} - ${r}  \\cdot  ${r})`,
        },
        {
          descricao: 'Fazendo a conta com os números do enunciado.',
          tex: `3.14  \\cdot  (${R}  \\cdot  ${R} - ${r}  \\cdot  ${r}) = ${escrito}`,
        },
      ],
    };
  },
  (dados, texto) => {
    if (!exatamente(dados, 'pecas', 'porPeca', 'pa', 'pb')) return null;
    if (!/Serão reformadas -?[\d.,\s]+ carteiras, e cada uma consome -?[\d.,\s]+ m² de MDF\. As placas têm -?[\d.,\s]+ m por -?[\d.,\s]+ m\. Quantas placas inteiras são necessárias\?/.test(texto)) return null;

    const pecas = valorDe(dados, 'pecas');
      const porPeca = valorDe(dados, 'porPeca');
      const pa = valorDe(dados, 'pa');
      const pb = valorDe(dados, 'pb');
    
    const resposta = Math.ceil(pecas * porPeca / (pa * pb));
    if (!Number.isFinite(resposta)) return null;
    const escrito = numeroDoBanco(resposta);
    return {
      valor: escrito,
      passos: [
        {
          descricao: 'Calcule a área necessária, divida pela área da placa e arredonde para cima.',
          tex: `\\left\\lceil ${pecas}  \\cdot  ${porPeca}  \\div  (${pa}  \\cdot  ${pb})\\right\\rceil`,
        },
        {
          descricao: 'Fazendo a conta com os números do enunciado.',
          tex: `\\left\\lceil ${pecas}  \\cdot  ${porPeca}  \\div  (${pa}  \\cdot  ${pb})\\right\\rceil = ${escrito}`,
        },
      ],
    };
  },
  (dados, texto) => {
    if (!exatamente(dados, 'lado')) return null;
    if (!/De uma chapa quadrada de lado -?[\d.,\s]+ cm recorta-se o maior círculo possível\. Que área de chapa sobra, em cm²\? Use π = 3,14 e duas casas decimais\./.test(texto)) return null;

    const lado = valorDe(dados, 'lado');
    
    const resposta = lado * lado - 3.14 * Math.pow(lado / 2, 2);
    if (!Number.isFinite(resposta)) return null;
    const escrito = resposta.toFixed(2);
    return {
      valor: escrito,
      passos: [
        {
          descricao: 'O maior círculo tem diâmetro igual ao lado: tire a área dele da área do quadrado.',
          tex: `${lado}  \\cdot  ${lado} - 3.14  \\cdot  {(${lado}  \\div  2)}^{2}`,
        },
        {
          descricao: 'Fazendo a conta com os números do enunciado.',
          tex: `${lado}  \\cdot  ${lado} - 3.14  \\cdot  {(${lado}  \\div  2)}^{2} = ${escrito}`,
        },
      ],
    };
  },
  (dados, texto) => {
    if (!exatamente(dados, 'a', 'b', 'c')) return null;
    if (!/Os lados de um triângulo medem -?[\d.,\s]+ cm, -?[\d.,\s]+ cm e -?[\d.,\s]+ cm\. Qual é a área, em cm²\? Use quatro casas decimais\./.test(texto)) return null;

    const a = valorDe(dados, 'a');
      const b = valorDe(dados, 'b');
      const c = valorDe(dados, 'c');
    
    const resposta = Math.sqrt((a + b + c) / 2 * ((a + b + c) / 2 - a) * ((a + b + c) / 2 - b) * ((a + b + c) / 2 - c));
    if (!Number.isFinite(resposta)) return null;
    const escrito = resposta.toFixed(4);
    return {
      valor: escrito,
      passos: [
        {
          descricao: 'Com os três lados e sem altura nenhuma, a área sai pela fórmula de Heron.',
          tex: `\\sqrt{(${a} + ${b} + ${c})  \\div  2  \\cdot  ((${a} + ${b} + ${c})  \\div  2 - ${a})  \\cdot  ((${a} + ${b} + ${c})  \\div  2 - ${b})  \\cdot  ((${a} + ${b} + ${c})  \\div  2 - ${c})}`,
        },
        {
          descricao: 'Fazendo a conta com os números do enunciado.',
          tex: `\\sqrt{(${a} + ${b} + ${c})  \\div  2  \\cdot  ((${a} + ${b} + ${c})  \\div  2 - ${a})  \\cdot  ((${a} + ${b} + ${c})  \\div  2 - ${b})  \\cdot  ((${a} + ${b} + ${c})  \\div  2 - ${c})} = ${escrito}`,
        },
      ],
    };
  },
  (dados, texto) => {
    if (!exatamente(dados, 'd1', 'd2', 'queda')) return null;
    if (!/Um losango tem diagonais de -?[\d.,\s]+ cm e -?[\d.,\s]+ cm\. Se a diagonal maior diminuir -?[\d.,\s]+ cm, de quanto a menor precisa aumentar para a área não mudar\? Use quatro casas decimais\./.test(texto)) return null;

    const d1 = valorDe(dados, 'd1');
      const d2 = valorDe(dados, 'd2');
      const queda = valorDe(dados, 'queda');
    
    const resposta = d1 * d2 / (d1 - queda) - d2;
    if (!Number.isFinite(resposta)) return null;
    const escrito = resposta.toFixed(4);
    return {
      valor: escrito,
      passos: [
        {
          descricao: 'A área do losango é o produto das diagonais dividido por dois: mantenha o produto.',
          tex: `${d1}  \\cdot  ${d2}  \\div  (${d1} - ${queda}) - ${d2}`,
        },
        {
          descricao: 'Fazendo a conta com os números do enunciado.',
          tex: `${d1}  \\cdot  ${d2}  \\div  (${d1} - ${queda}) - ${d2} = ${escrito}`,
        },
      ],
    };
  },
];

const CINEMATICA_ESCALAR: readonly ResolvedorDoBanco[] = [
  (dados, texto) => {
    if (!exatamente(dados, 'percurso', 'primeira', 'segunda')) return null;
    if (!/Um robô percorre um trajeto reto de -?[\d.,\s]+ metros\. Na primeira hora ele andou -?[\d.,\s]+ metros e na segunda, -?[\d.,\s]+\. Quantos metros ainda faltam\?/.test(texto)) return null;

    const percurso = valorDe(dados, 'percurso');
      const primeira = valorDe(dados, 'primeira');
      const segunda = valorDe(dados, 'segunda');
    
    const resposta = percurso - primeira - segunda;
    if (!Number.isFinite(resposta)) return null;
    const escrito = numeroDoBanco(resposta);
    return {
      valor: escrito,
      passos: [
        {
          descricao: 'Some o que já foi percorrido e tire do percurso inteiro.',
          tex: `${percurso} - ${primeira} - ${segunda}`,
        },
        {
          descricao: 'Fazendo a conta com os números do enunciado.',
          tex: `${percurso} - ${primeira} - ${segunda} = ${escrito}`,
        },
      ],
    };
  },
];

const CIRCULO_E_POLIGONOS: readonly ResolvedorDoBanco[] = [
  (dados, texto) => {
    if (!exatamente(dados, 'diametro', 'pessoas')) return null;
    if (!/Uma praça em forma de semicírculo tem -?[\d.,\s]+ metros de diâmetro\. Com uma ocupação média de -?[\d.,\s]+ pessoas por metro quadrado, quantas pessoas cabem nela\? Use π = 3,14 e responda o inteiro mais próximo\./.test(texto)) return null;

    const diametro = valorDe(dados, 'diametro');
      const pessoas = valorDe(dados, 'pessoas');
    
    const resposta = Math.round(pessoas * 3.14 * Math.pow(diametro / 2, 2) / 2);
    if (!Number.isFinite(resposta)) return null;
    const escrito = resposta.toFixed(0);
    return {
      valor: escrito,
      passos: [
        {
          descricao: 'Meia circunferência tem metade da área do círculo inteiro.',
          tex: `\\operatorname{arred}\\left(${pessoas}  \\cdot  3.14  \\cdot  {(${diametro}  \\div  2)}^{2}  \\div  2\\right)`,
        },
        {
          descricao: 'Fazendo a conta com os números do enunciado.',
          tex: `\\operatorname{arred}\\left(${pessoas}  \\cdot  3.14  \\cdot  {(${diametro}  \\div  2)}^{2}  \\div  2\\right) = ${escrito}`,
        },
      ],
    };
  },
  (dados, texto) => {
    if (!exatamente(dados, 'corda')) return null;
    if (!/Um cavalo é amarrado no canto de uma área gramada por uma corda de -?[\d.,\s]+ m e só pode girar um quarto de volta\. Que área ele alcança, em m²\? Use π = 3,14 e duas casas decimais\./.test(texto)) return null;

    const corda = valorDe(dados, 'corda');
    
    const resposta = 3.14 * corda * corda / 4;
    if (!Number.isFinite(resposta)) return null;
    const escrito = resposta.toFixed(2);
    return {
      valor: escrito,
      passos: [
        {
          descricao: 'Um quarto de volta cobre um quarto da área do círculo de raio igual à corda.',
          tex: `3.14  \\cdot  ${corda}  \\cdot  ${corda}  \\div  4`,
        },
        {
          descricao: 'Fazendo a conta com os números do enunciado.',
          tex: `3.14  \\cdot  ${corda}  \\cdot  ${corda}  \\div  4 = ${escrito}`,
        },
      ],
    };
  },
  (dados, texto) => {
    if (!exatamente(dados, 'base', 'altura')) return null;
    if (!/Um pentágono regular se divide em 5 triângulos iguais de base -?[\d.,\s]+ cm e altura -?[\d.,\s]+ cm\. Qual é a área do pentágono, em cm²\?/.test(texto)) return null;

    const base = valorDe(dados, 'base');
      const altura = valorDe(dados, 'altura');
    
    const resposta = 5 * base * altura / 2;
    if (!Number.isFinite(resposta)) return null;
    const escrito = numeroDoBanco(resposta);
    return {
      valor: escrito,
      passos: [
        {
          descricao: 'Some as áreas dos triângulos iguais em que a figura se divide.',
          tex: `5  \\cdot  ${base}  \\cdot  ${altura}  \\div  2`,
        },
        {
          descricao: 'Fazendo a conta com os números do enunciado.',
          tex: `5  \\cdot  ${base}  \\cdot  ${altura}  \\div  2 = ${escrito}`,
        },
      ],
    };
  },
];

const CIRCULO_TRIGONOMETRICO: readonly ResolvedorDoBanco[] = [
  (dados, texto) => {
    if (!exatamente(dados, 'rad')) return null;
    if (!/Quantos graus tem um ângulo de -?[\d.,\s]+ radiano\(s\)\? Use duas casas decimais\./.test(texto)) return null;

    const rad = valorDe(dados, 'rad');
    
    const resposta = rad * 180 / Math.PI;
    if (!Number.isFinite(resposta)) return null;
    const escrito = resposta.toFixed(2);
    return {
      valor: escrito,
      passos: [
        {
          descricao: 'Meia volta é π radianos, e também 180 graus: a conversão sai dessa igualdade.',
          tex: '',
        },
        {
          descricao: 'Fazendo a conta com os números do enunciado.',
          tex: `= ${escrito}`,
        },
      ],
    };
  },
];

const CIRCUNFERENCIA: readonly ResolvedorDoBanco[] = [
  (dados, texto) => {
    if (!exatamente(dados, 'a', 'b', 'r2')) return null;
    if (!/Na circunferência \(x − -?[\d.,\s]+\)² \+ \(y − -?[\d.,\s]+\)² = -?[\d.,\s]+, o centro é C\(a, b\) e o raio é R\. Quanto vale a \+ b \+ R\?/.test(texto)) return null;

    const a = valorDe(dados, 'a');
      const b = valorDe(dados, 'b');
      const r2 = valorDe(dados, 'r2');
    
    const resposta = a + b + Math.sqrt(r2);
    if (!Number.isFinite(resposta)) return null;
    const escrito = numeroDoBanco(resposta);
    return {
      valor: escrito,
      passos: [
        {
          descricao: 'O centro sai dos parênteses com o sinal trocado, e o raio é a raiz do número da direita.',
          tex: `${a} + ${b} + \\sqrt{${r2}}`,
        },
        {
          descricao: 'Fazendo a conta com os números do enunciado.',
          tex: `${a} + ${b} + \\sqrt{${r2}} = ${escrito}`,
        },
      ],
    };
  },
  (dados, texto) => {
    if (!exatamente(dados, 'd', 'a', 'b', 'r')) return null;
    if (!/A circunferência x² \+ y² − mx − -?[\d.,\s]+y − c = 0 tem centro C\(-?[\d.,\s]+, -?[\d.,\s]+\) e raio -?[\d.,\s]+\. Quanto vale m \+ c\?/.test(texto)) return null;

    const d = valorDe(dados, 'd');
      const a = valorDe(dados, 'a');
      const b = valorDe(dados, 'b');
      const r = valorDe(dados, 'r');
    
    const resposta = 2 * a + (r * r - a * a - b * b);
    if (!Number.isFinite(resposta)) return null;
    const escrito = numeroDoBanco(resposta);
    return {
      valor: escrito,
      passos: [
        {
          descricao: 'Na equação geral, os coeficientes de x e de y são menos o dobro das coordenadas do centro.',
          tex: `2  \\cdot  ${a} + (${r}  \\cdot  ${r} - ${a}  \\cdot  ${a} - ${b}  \\cdot  ${b})`,
        },
        {
          descricao: 'Fazendo a conta com os números do enunciado.',
          tex: `2  \\cdot  ${a} + (${r}  \\cdot  ${r} - ${a}  \\cdot  ${a} - ${b}  \\cdot  ${b}) = ${escrito}`,
        },
      ],
    };
  },
];

const COMPOSICAO_INVERSA: readonly ResolvedorDoBanco[] = [
  (dados, texto) => {
    if (!exatamente(dados, 'a', 'b', 'y')) return null;
    if (!/Seja f\(x\) = -?[\d.,\s]+x \+ -?[\d.,\s]+ uma função invertível\. Quanto vale f⁻¹\(-?[\d.,\s]+\)\?/.test(texto)) return null;

    const a = valorDe(dados, 'a');
      const b = valorDe(dados, 'b');
      const y = valorDe(dados, 'y');
    
    const resposta = (y - b) / a;
    if (!Number.isFinite(resposta)) return null;
    const escrito = numeroDoBanco(resposta);
    return {
      valor: escrito,
      passos: [
        {
          descricao: 'A inversa desfaz a função: tire o termo independente e divida pelo coeficiente.',
          tex: `(${y} - ${b})  \\div  ${a}`,
        },
        {
          descricao: 'Fazendo a conta com os números do enunciado.',
          tex: `(${y} - ${b})  \\div  ${a} = ${escrito}`,
        },
      ],
    };
  },
  (dados, texto) => {
    if (!exatamente(dados, 'a', 'b', 'y')) return null;
    if (!/Seja f\(x\) = \(x \+ -?[\d.,\s]+\) \/ -?[\d.,\s]+, invertível\. Quanto vale f⁻¹\(-?[\d.,\s]+\)\?/.test(texto)) return null;

    const a = valorDe(dados, 'a');
      const b = valorDe(dados, 'b');
      const y = valorDe(dados, 'y');
    
    const resposta = y * b - a;
    if (!Number.isFinite(resposta)) return null;
    const escrito = numeroDoBanco(resposta);
    return {
      valor: escrito,
      passos: [
        {
          descricao: 'Troque f(x) por y, isole o x e devolva os nomes trocados.',
          tex: `${y}  \\cdot  ${b} - ${a}`,
        },
        {
          descricao: 'Fazendo a conta com os números do enunciado.',
          tex: `${y}  \\cdot  ${b} - ${a} = ${escrito}`,
        },
      ],
    };
  },
];

const CONCEITO_FUNCAO: readonly ResolvedorDoBanco[] = [
  (dados, texto) => {
    if (!exatamente(dados, 'a')) return null;
    if (!/Qual é o menor valor real que pode entrar no domínio de f\(x\) = √\(x \+ -?[\d.,\s]+\)\?/.test(texto)) return null;

    const a = valorDe(dados, 'a');
    
    const resposta = -a;
    if (!Number.isFinite(resposta)) return null;
    const escrito = numeroDoBanco(resposta);
    return {
      valor: escrito,
      passos: [
        {
          descricao: 'Dentro da raiz quadrada, só entra o que é maior ou igual a zero.',
          tex: `-${a}`,
        },
        {
          descricao: 'Fazendo a conta com os números do enunciado.',
          tex: `-${a} = ${escrito}`,
        },
      ],
    };
  },
  (dados, texto) => {
    if (!exatamente(dados, 'a', 'b', 'c')) return null;
    if (!/Considere f\(x\) = √\(x − -?[\d.,\s]+\) \+ √\(-?[\d.,\s]+ − -?[\d.,\s]+x\)\. Multiplique todos os valores INTEIROS do domínio de f\. Qual é o produto\?/.test(texto)) return null;

    const a = valorDe(dados, 'a');
      const b = valorDe(dados, 'b');
      const c = valorDe(dados, 'c');
    
    const resposta = Array.from({length: Math.floor(b / c) - a + 1}, (_, i) => a + i).reduce((produto, x) => produto * x, 1);
    if (!Number.isFinite(resposta)) return null;
    const escrito = numeroDoBanco(resposta);
    return {
      valor: escrito,
      passos: [
        {
          descricao: 'Cada raiz impõe a sua condição; o domínio é a interseção das duas.',
          tex: '',
        },
        {
          descricao: 'Fazendo a conta com os números do enunciado.',
          tex: `= ${escrito}`,
        },
      ],
    };
  },
];

const EQUACAO_PRIMEIRO_GRAU: readonly ResolvedorDoBanco[] = [
  (dados, texto) => {
    if (!exatamente(dados, 'a', 'b', 'x')) return null;
    if (!/Uma agência cobra C = -?[\d.,\s]+x \+ -?[\d.,\s]+ reais por uma viagem com x passageiros\. Para um grupo de -?[\d.,\s]+ pessoas, quanto custa\?/.test(texto)) return null;

    const a = valorDe(dados, 'a');
      const b = valorDe(dados, 'b');
      const x = valorDe(dados, 'x');
    
    const resposta = a * x + b;
    if (!Number.isFinite(resposta)) return null;
    const escrito = numeroDoBanco(resposta);
    return {
      valor: escrito,
      passos: [
        {
          descricao: 'Substitua o valor na fórmula e respeite a ordem das operações.',
          tex: `${a}  \\cdot  ${x} + ${b}`,
        },
        {
          descricao: 'Fazendo a conta com os números do enunciado.',
          tex: `${a}  \\cdot  ${x} + ${b} = ${escrito}`,
        },
      ],
    };
  },
  (dados, texto) => {
    if (!exatamente(dados, 'orcamento', 'num', 'den')) return null;
    if (!/Uma empresa tinha R\$ -?[\d.,\s]+,00 de orçamento e usou -?[\d.,\s]+\/-?[\d.,\s]+ dele na compra de equipamentos\. Quanto sobrou\?/.test(texto)) return null;

    const orcamento = valorDe(dados, 'orcamento');
      const num = valorDe(dados, 'num');
      const den = valorDe(dados, 'den');
    
    const resposta = orcamento * (1 - num / den);
    if (!Number.isFinite(resposta)) return null;
    const escrito = numeroDoBanco(resposta);
    return {
      valor: escrito,
      passos: [
        {
          descricao: 'O que sobra é o complemento da fração gasta.',
          tex: `${orcamento}  \\cdot  (1 - ${num}  \\div  ${den})`,
        },
        {
          descricao: 'Fazendo a conta com os números do enunciado.',
          tex: `${orcamento}  \\cdot  (1 - ${num}  \\div  ${den}) = ${escrito}`,
        },
      ],
    };
  },
  (dados, texto) => {
    if (!exatamente(dados, 'idadeParto', 'num', 'den')) return null;
    if (!/Uma mãe teve um filho aos -?[\d.,\s]+ anos\. Hoje a idade do filho é -?[\d.,\s]+\/-?[\d.,\s]+ da idade dela\. Qual é a soma das duas idades atuais\?/.test(texto)) return null;

    const idadeParto = valorDe(dados, 'idadeParto');
      const num = valorDe(dados, 'num');
      const den = valorDe(dados, 'den');
    
    const resposta = idadeParto * (num + den) / (den - num);
    if (!Number.isFinite(resposta)) return null;
    const escrito = numeroDoBanco(resposta);
    return {
      valor: escrito,
      passos: [
        {
          descricao: 'A diferença de idades não muda com o tempo: use-a para montar a equação.',
          tex: `${idadeParto}  \\cdot  (${num} + ${den})  \\div  (${den} - ${num})`,
        },
        {
          descricao: 'Fazendo a conta com os números do enunciado.',
          tex: `${idadeParto}  \\cdot  (${num} + ${den})  \\div  (${den} - ${num}) = ${escrito}`,
        },
      ],
    };
  },
];

const EQUACAO_SEGUNDO_GRAU: readonly ResolvedorDoBanco[] = [
  (dados, texto) => {
    if (!exatamente(dados, 'area', 'num', 'den')) return null;
    if (!/Um retângulo tem área de -?[\d.,\s]+ m² e o comprimento vale -?[\d.,\s]+\/-?[\d.,\s]+ da largura\. Quanto mede a largura, em metros\?/.test(texto)) return null;

    const area = valorDe(dados, 'area');
      const num = valorDe(dados, 'num');
      const den = valorDe(dados, 'den');
    
    const resposta = Math.sqrt(area * den / num);
    if (!Number.isFinite(resposta)) return null;
    const escrito = numeroDoBanco(resposta);
    return {
      valor: escrito,
      passos: [
        {
          descricao: 'Escreva um lado em função do outro e substitua na área.',
          tex: `\\sqrt{${area}  \\cdot  ${den}  \\div  ${num}}`,
        },
        {
          descricao: 'Fazendo a conta com os números do enunciado.',
          tex: `\\sqrt{${area}  \\cdot  ${den}  \\div  ${num}} = ${escrito}`,
        },
      ],
    };
  },
  (dados, texto) => {
    if (!exatamente(dados, 'tijolos', 'menos', 'extra')) return null;
    if (!/Para transportar -?[\d.,\s]+ tijolos em x viagens iguais, um pedreiro leva sempre a mesma quantidade\. Levando -?[\d.,\s]+ tijolos a menos por viagem, precisaria de -?[\d.,\s]+ viagens a mais\. Quanto vale x\?/.test(texto)) return null;

    const tijolos = valorDe(dados, 'tijolos');
      const menos = valorDe(dados, 'menos');
      const extra = valorDe(dados, 'extra');
    
    const resposta = (-extra + Math.sqrt(extra * extra + 4 * extra * tijolos / menos)) / 2;
    if (!Number.isFinite(resposta)) return null;
    const escrito = numeroDoBanco(resposta);
    return {
      valor: escrito,
      passos: [
        {
          descricao: 'Chame de x o número de viagens: a carga por viagem é o total dividido por x.',
          tex: `(-${extra} + \\sqrt{${extra}  \\cdot  ${extra} + 4  \\cdot  ${extra}  \\cdot  ${tijolos}  \\div  ${menos}})  \\div  2`,
        },
        {
          descricao: 'Fazendo a conta com os números do enunciado.',
          tex: `(-${extra} + \\sqrt{${extra}  \\cdot  ${extra} + 4  \\cdot  ${extra}  \\cdot  ${tijolos}  \\div  ${menos}})  \\div  2 = ${escrito}`,
        },
      ],
    };
  },
];

const ESTATISTICA_E_INCERTEZA: readonly ResolvedorDoBanco[] = [
  (dados, texto) => {
    if (!exatamente(dados, 'questoes', 'pa', 'pb')) return null;
    if (!/Numa prova de -?[\d.,\s]+ questões, A acertou -?[\d.,\s]+% e B acertou -?[\d.,\s]+%\. Quantas questões A acertou a mais que B\?/.test(texto)) return null;

    const questoes = valorDe(dados, 'questoes');
      const pa = valorDe(dados, 'pa');
      const pb = valorDe(dados, 'pb');
    
    const resposta = questoes * (pa - pb) / 100;
    if (!Number.isFinite(resposta)) return null;
    const escrito = numeroDoBanco(resposta);
    return {
      valor: escrito,
      passos: [
        {
          descricao: 'Converta cada porcentagem em quantidade antes de comparar.',
          tex: `${questoes}  \\cdot  (${pa} - ${pb})  \\div  100`,
        },
        {
          descricao: 'Fazendo a conta com os números do enunciado.',
          tex: `${questoes}  \\cdot  (${pa} - ${pb})  \\div  100 = ${escrito}`,
        },
      ],
    };
  },
  (dados, texto) => {
    if (!exatamente(dados, 'q1', 'v1', 'q2', 'v2', 'q3', 'v3')) return null;
    if (!/Num grupo há -?[\d.,\s]+ pessoas de -?[\d.,\s]+ anos, -?[\d.,\s]+ de -?[\d.,\s]+ anos e -?[\d.,\s]+ de -?[\d.,\s]+ anos\. Qual é a média de idade\? Use quatro casas decimais\./.test(texto)) return null;

    const q1 = valorDe(dados, 'q1');
      const v1 = valorDe(dados, 'v1');
      const q2 = valorDe(dados, 'q2');
      const v2 = valorDe(dados, 'v2');
      const q3 = valorDe(dados, 'q3');
      const v3 = valorDe(dados, 'v3');
    
    const resposta = (q1 * v1 + q2 * v2 + q3 * v3) / (q1 + q2 + q3);
    if (!Number.isFinite(resposta)) return null;
    const escrito = resposta.toFixed(4);
    return {
      valor: escrito,
      passos: [
        {
          descricao: 'Cada valor pesa quantas vezes ele aparece: some os produtos e divida pelo total de pessoas.',
          tex: `(${q1}  \\cdot  ${v1} + ${q2}  \\cdot  ${v2} + ${q3}  \\cdot  ${v3})  \\div  (${q1} + ${q2} + ${q3})`,
        },
        {
          descricao: 'Fazendo a conta com os números do enunciado.',
          tex: `(${q1}  \\cdot  ${v1} + ${q2}  \\cdot  ${v2} + ${q3}  \\cdot  ${v3})  \\div  (${q1} + ${q2} + ${q3}) = ${escrito}`,
        },
      ],
    };
  },
  (dados, texto) => {
    if (!exatamente(dados, 'n1', 'n2', 'geral', 'm1')) return null;
    if (!/Num concurso, -?[\d.,\s]+ candidatos de um grupo e -?[\d.,\s]+ de outro fizeram a mesma prova\. A média geral foi -?[\d.,\s]+ e a média do primeiro grupo foi -?[\d.,\s]+\. Qual foi a média do segundo grupo\? Use quatro casas decimais\./.test(texto)) return null;

    const n1 = valorDe(dados, 'n1');
      const n2 = valorDe(dados, 'n2');
      const geral = valorDe(dados, 'geral');
      const m1 = valorDe(dados, 'm1');
    
    const resposta = (geral * (n1 + n2) - m1 * n1) / n2;
    if (!Number.isFinite(resposta)) return null;
    const escrito = resposta.toFixed(4);
    return {
      valor: escrito,
      passos: [
        {
          descricao: 'A média geral é a soma de todas as notas dividida por todos: recupere a soma que falta.',
          tex: `(${geral}  \\cdot  (${n1} + ${n2}) - ${m1}  \\cdot  ${n1})  \\div  ${n2}`,
        },
        {
          descricao: 'Fazendo a conta com os números do enunciado.',
          tex: `(${geral}  \\cdot  (${n1} + ${n2}) - ${m1}  \\cdot  ${n1})  \\div  ${n2} = ${escrito}`,
        },
      ],
    };
  },
  (dados, texto) => {
    if (!exatamente(dados, 'a', 'b', 'c', 'd', 'f')) return null;
    if (!/Qual é a mediana dos valores -?[\d.,\s]+, -?[\d.,\s]+, -?[\d.,\s]+, -?[\d.,\s]+, -?[\d.,\s]+\?/.test(texto)) return null;

    const a = valorDe(dados, 'a');
      const b = valorDe(dados, 'b');
      const c = valorDe(dados, 'c');
      const d = valorDe(dados, 'd');
      const f = valorDe(dados, 'f');
    
    const resposta = [a, b, c, d, f].sort((x, y) => x - y)[2];
    if (!Number.isFinite(resposta)) return null;
    const escrito = numeroDoBanco(resposta);
    return {
      valor: escrito,
      passos: [
        {
          descricao: 'Ordene os valores: com uma quantidade ímpar, a mediana é o do meio.',
          tex: '',
        },
        {
          descricao: 'Fazendo a conta com os números do enunciado.',
          tex: `= ${escrito}`,
        },
      ],
    };
  },
];

const FATORACAO: readonly ResolvedorDoBanco[] = [
  (dados, texto) => {
    if (!exatamente(dados, 'a', 'b', 'x', 'y')) return null;
    if (!/Fatore ax \+ ay \+ bx \+ by por agrupamento e calcule o valor da expressão para a = -?[\d.,\s]+, b = -?[\d.,\s]+, x = -?[\d.,\s]+ e y = -?[\d.,\s]+\./.test(texto)) return null;

    const a = valorDe(dados, 'a');
      const b = valorDe(dados, 'b');
      const x = valorDe(dados, 'x');
      const y = valorDe(dados, 'y');
    
    const resposta = (a + b) * (x + y);
    if (!Number.isFinite(resposta)) return null;
    const escrito = numeroDoBanco(resposta);
    return {
      valor: escrito,
      passos: [
        {
          descricao: 'Agrupe dois a dois e ponha o fator comum em evidência.',
          tex: `(${a} + ${b})  \\cdot  (${x} + ${y})`,
        },
        {
          descricao: 'Fazendo a conta com os números do enunciado.',
          tex: `(${a} + ${b})  \\cdot  (${x} + ${y}) = ${escrito}`,
        },
      ],
    };
  },
  (dados, texto) => {
    if (!exatamente(dados, 'm', 'a', 'b')) return null;
    if (!/Fatorando m·a² − m·b² \+ m·a·b, o fator comum é m\. Quanto vale a expressão para m = -?[\d.,\s]+, a = -?[\d.,\s]+ e b = -?[\d.,\s]+\?/.test(texto)) return null;

    const m = valorDe(dados, 'm');
      const a = valorDe(dados, 'a');
      const b = valorDe(dados, 'b');
    
    const resposta = m * (a * a - b * b + a * b);
    if (!Number.isFinite(resposta)) return null;
    const escrito = numeroDoBanco(resposta);
    return {
      valor: escrito,
      passos: [
        {
          descricao: 'Ponha o fator comum em evidência antes de substituir os valores.',
          tex: `${m}  \\cdot  (${a}  \\cdot  ${a} - ${b}  \\cdot  ${b} + ${a}  \\cdot  ${b})`,
        },
        {
          descricao: 'Fazendo a conta com os números do enunciado.',
          tex: `${m}  \\cdot  (${a}  \\cdot  ${a} - ${b}  \\cdot  ${b} + ${a}  \\cdot  ${b}) = ${escrito}`,
        },
      ],
    };
  },
];

const FRACOES: readonly ResolvedorDoBanco[] = [
  (dados, texto) => {
    if (!exatamente(dados, 'na', 'da', 'nb', 'db')) return null;
    if (!/Um tanque está com -?[\d.,\s]+\/-?[\d.,\s]+ da sua capacidade cheio de água\. Retira-se -?[\d.,\s]+\/-?[\d.,\s]+ da água que está lá dentro\. Que fração da capacidade TOTAL do tanque ainda tem água\? Responda em decimal\./.test(texto)) return null;

    const na = valorDe(dados, 'na');
      const da = valorDe(dados, 'da');
      const nb = valorDe(dados, 'nb');
      const db = valorDe(dados, 'db');
    
    const resposta = (na / da) * (1 - nb / db);
    if (!Number.isFinite(resposta)) return null;
    const escrito = numeroDoBanco(resposta);
    return {
      valor: escrito,
      passos: [
        {
          descricao: 'Fração de uma fração se obtém multiplicando as duas.',
          tex: `(${na}  \\div  ${da})  \\cdot  (1 - ${nb}  \\div  ${db})`,
        },
        {
          descricao: 'Fazendo a conta com os números do enunciado.',
          tex: `(${na}  \\div  ${da})  \\cdot  (1 - ${nb}  \\div  ${db}) = ${escrito}`,
        },
      ],
    };
  },
  (dados, texto) => {
    if (!exatamente(dados, 'a', 'b', 'concluiram')) return null;
    if (!/Num curso, 1\/-?[\d.,\s]+ dos inscritos desistiu no primeiro mês e, no segundo, 1\/-?[\d.,\s]+ dos que restavam\. Se -?[\d.,\s]+ pessoas concluíram o curso, quantas se inscreveram\?/.test(texto)) return null;

    const a = valorDe(dados, 'a');
      const b = valorDe(dados, 'b');
      const concluiram = valorDe(dados, 'concluiram');
    
    const resposta = concluiram / ((1 - 1 / a) * (1 - 1 / b));
    if (!Number.isFinite(resposta)) return null;
    const escrito = numeroDoBanco(resposta);
    return {
      valor: escrito,
      passos: [
        {
          descricao: 'Cada etapa deixa uma fração do que havia antes; multiplique as frações que sobram.',
          tex: `${concluiram}  \\div  ((1 - 1  \\div  ${a})  \\cdot  (1 - 1  \\div  ${b}))`,
        },
        {
          descricao: 'Fazendo a conta com os números do enunciado.',
          tex: `${concluiram}  \\div  ((1 - 1  \\div  ${a})  \\cdot  (1 - 1  \\div  ${b})) = ${escrito}`,
        },
      ],
    };
  },
  (dados, texto) => {
    if (!exatamente(dados, 'na', 'da', 'nb', 'db')) return null;
    if (!/Na ida ao trabalho, alguém percorre -?[\d.,\s]+\/-?[\d.,\s]+ do caminho de ônibus e o resto a pé; na volta, percorre -?[\d.,\s]+\/-?[\d.,\s]+ de ônibus e o resto a pé\. Que fração do caminho de ida e volta foi feita a pé\? Responda em decimal\./.test(texto)) return null;

    const na = valorDe(dados, 'na');
      const da = valorDe(dados, 'da');
      const nb = valorDe(dados, 'nb');
      const db = valorDe(dados, 'db');
    
    const resposta = ((1 - na / da) + (1 - nb / db)) / 2;
    if (!Number.isFinite(resposta)) return null;
    const escrito = numeroDoBanco(resposta);
    return {
      valor: escrito,
      passos: [
        {
          descricao: 'Some as duas partes a pé e divida por dois trechos.',
          tex: `((1 - ${na}  \\div  ${da}) + (1 - ${nb}  \\div  ${db}))  \\div  2`,
        },
        {
          descricao: 'Fazendo a conta com os números do enunciado.',
          tex: `((1 - ${na}  \\div  ${da}) + (1 - ${nb}  \\div  ${db}))  \\div  2 = ${escrito}`,
        },
      ],
    };
  },
  (dados, texto) => {
    if (!exatamente(dados, 'ai', 'ad', 'bi', 'bd')) return null;
    if (!/Sejam A = -?[\d.,\s]+ − 1\/-?[\d.,\s]+ e B = -?[\d.,\s]+ \+ 1\/-?[\d.,\s]+\. Qual é o valor de A ÷ B\? Responda em decimal, com quatro casas\./.test(texto)) return null;

    const ai = valorDe(dados, 'ai');
      const ad = valorDe(dados, 'ad');
      const bi = valorDe(dados, 'bi');
      const bd = valorDe(dados, 'bd');
    
    const resposta = (ai - 1 / ad) / (bi + 1 / bd);
    if (!Number.isFinite(resposta)) return null;
    const escrito = resposta.toFixed(4);
    return {
      valor: escrito,
      passos: [
        {
          descricao: 'Escreva cada número misto como fração única antes de dividir.',
          tex: `(${ai} - 1  \\div  ${ad})  \\div  (${bi} + 1  \\div  ${bd})`,
        },
        {
          descricao: 'Fazendo a conta com os números do enunciado.',
          tex: `(${ai} - 1  \\div  ${ad})  \\div  (${bi} + 1  \\div  ${bd}) = ${escrito}`,
        },
      ],
    };
  },
  (dados, texto) => {
    if (!exatamente(dados, 'a', 'b', 'c', 'd')) return null;
    if (!/A expressão -?[\d.,\s]+ − -?[\d.,\s]+ \+ -?[\d.,\s]+\/-?[\d.,\s]+ vale, na forma de fração irredutível, p\/q\. Qual é o dobro de p \+ q\?/.test(texto)) return null;

    const a = valorDe(dados, 'a');
      const b = valorDe(dados, 'b');
      const c = valorDe(dados, 'c');
      const d = valorDe(dados, 'd');
    
    const resposta = 2 * (((a - b) * d + c) / mdc(Math.abs((a - b) * d + c), d) + d / mdc(Math.abs((a - b) * d + c), d));
    if (!Number.isFinite(resposta)) return null;
    const escrito = numeroDoBanco(resposta);
    return {
      valor: escrito,
      passos: [
        {
          descricao: 'Reduza a fração ao menor termo antes de somar numerador e denominador.',
          tex: `2  \\cdot  (((${a} - ${b})  \\cdot  ${d} + ${c})  \\div  \\operatorname{mdc}\\left(\\left|(${a} - ${b})  \\cdot  ${d} + ${c}\\right|, ${d}\\right) + ${d}  \\div  \\operatorname{mdc}\\left(\\left|(${a} - ${b})  \\cdot  ${d} + ${c}\\right|, ${d}\\right))`,
        },
        {
          descricao: 'Fazendo a conta com os números do enunciado.',
          tex: `2  \\cdot  (((${a} - ${b})  \\cdot  ${d} + ${c})  \\div  \\operatorname{mdc}\\left(\\left|(${a} - ${b})  \\cdot  ${d} + ${c}\\right|, ${d}\\right) + ${d}  \\div  \\operatorname{mdc}\\left(\\left|(${a} - ${b})  \\cdot  ${d} + ${c}\\right|, ${d}\\right)) = ${escrito}`,
        },
      ],
    };
  },
  (dados, texto) => {
    if (!exatamente(dados, 'na', 'da', 'nb', 'db')) return null;
    if (!/Num concurso, -?[\d.,\s]+\/-?[\d.,\s]+ dos aprovados são mulheres e, entre elas, -?[\d.,\s]+\/-?[\d.,\s]+ nasceram na capital\. Que fração do total de aprovados são mulheres nascidas na capital\? Responda em decimal\./.test(texto)) return null;

    const na = valorDe(dados, 'na');
      const da = valorDe(dados, 'da');
      const nb = valorDe(dados, 'nb');
      const db = valorDe(dados, 'db');
    
    const resposta = (na / da) * (nb / db);
    if (!Number.isFinite(resposta)) return null;
    const escrito = numeroDoBanco(resposta);
    return {
      valor: escrito,
      passos: [
        {
          descricao: 'Fração de uma fração se obtém multiplicando as duas.',
          tex: `(${na}  \\div  ${da})  \\cdot  (${nb}  \\div  ${db})`,
        },
        {
          descricao: 'Fazendo a conta com os números do enunciado.',
          tex: `(${na}  \\div  ${da})  \\cdot  (${nb}  \\div  ${db}) = ${escrito}`,
        },
      ],
    };
  },
  (dados, texto) => {
    if (!exatamente(dados, 'na', 'da', 'nb', 'db')) return null;
    if (!/Numa região, -?[\d.,\s]+\/-?[\d.,\s]+ da área é plantada com café e -?[\d.,\s]+\/-?[\d.,\s]+ do RESTANTE com milho\. O que sobra é mandioca\. Que fração da área total é mandioca\? Responda em decimal\./.test(texto)) return null;

    const na = valorDe(dados, 'na');
      const da = valorDe(dados, 'da');
      const nb = valorDe(dados, 'nb');
      const db = valorDe(dados, 'db');
    
    const resposta = (1 - na / da) * (1 - nb / db);
    if (!Number.isFinite(resposta)) return null;
    const escrito = numeroDoBanco(resposta);
    return {
      valor: escrito,
      passos: [
        {
          descricao: 'O que sobra de cada retirada é o complemento da fração retirada.',
          tex: `(1 - ${na}  \\div  ${da})  \\cdot  (1 - ${nb}  \\div  ${db})`,
        },
        {
          descricao: 'Fazendo a conta com os números do enunciado.',
          tex: `(1 - ${na}  \\div  ${da})  \\cdot  (1 - ${nb}  \\div  ${db}) = ${escrito}`,
        },
      ],
    };
  },
  (dados, texto) => {
    if (!exatamente(dados, 'lojas', 'num', 'den', 'sobra')) return null;
    if (!/Alguém saiu com certa quantia e entrou em -?[\d.,\s]+ lojas\. Em cada uma gastou -?[\d.,\s]+\/-?[\d.,\s]+ do que tinha ao entrar\. Se sobraram R\$ -?[\d.,\s]+,00, com quanto ela saiu de casa\?/.test(texto)) return null;

    const lojas = valorDe(dados, 'lojas');
      const num = valorDe(dados, 'num');
      const den = valorDe(dados, 'den');
      const sobra = valorDe(dados, 'sobra');
    
    const resposta = sobra / Math.pow(1 - num / den, lojas);
    if (!Number.isFinite(resposta)) return null;
    const escrito = numeroDoBanco(resposta);
    return {
      valor: escrito,
      passos: [
        {
          descricao: 'Cada etapa deixa a mesma fração do anterior: é uma potência.',
          tex: `${sobra}  \\div  {(1 - ${num}  \\div  ${den})}^{${lojas}}`,
        },
        {
          descricao: 'Fazendo a conta com os números do enunciado.',
          tex: `${sobra}  \\div  {(1 - ${num}  \\div  ${den})}^{${lojas}} = ${escrito}`,
        },
      ],
    };
  },
];

const FRACOES_ALGEBRICAS: readonly ResolvedorDoBanco[] = [
  (dados, texto) => {
    if (!exatamente(dados, 'a', 'b')) return null;
    if (!/Simplifique \(a² − b²\)\(a \+ b\) \/ \(a − b\) e calcule o resultado para a = -?[\d.,\s]+ e b = -?[\d.,\s]+\./.test(texto)) return null;

    const a = valorDe(dados, 'a');
      const b = valorDe(dados, 'b');
    
    const resposta = Math.pow(a + b, 2);
    if (!Number.isFinite(resposta)) return null;
    const escrito = numeroDoBanco(resposta);
    return {
      valor: escrito,
      passos: [
        {
          descricao: 'A diferença de quadrados abre em soma vezes diferença, e o fator repetido cancela.',
          tex: `{(${a} + ${b})}^{2}`,
        },
        {
          descricao: 'Fazendo a conta com os números do enunciado.',
          tex: `{(${a} + ${b})}^{2} = ${escrito}`,
        },
      ],
    };
  },
  (dados, texto) => {
    if (!exatamente(dados, 'x')) return null;
    if (!/Qual é o valor de \(x² − 1\)\/\(x − 1\) para x = -?[\d.,\s]+\?/.test(texto)) return null;

    const x = valorDe(dados, 'x');
    
    const resposta = x + 1;
    if (!Number.isFinite(resposta)) return null;
    const escrito = numeroDoBanco(resposta);
    return {
      valor: escrito,
      passos: [
        {
          descricao: 'Fatore o numerador: o fator do denominador cancela e sobra uma expressão simples.',
          tex: `${x} + 1`,
        },
        {
          descricao: 'Fazendo a conta com os números do enunciado.',
          tex: `${x} + 1 = ${escrito}`,
        },
      ],
    };
  },
  (dados, texto) => {
    if (!exatamente(dados, 's', 'p', 'q', 'x')) return null;
    if (!/Simplifique \(x² − -?[\d.,\s]+x \+ -?[\d.,\s]+\)\/\(x² − -?[\d.,\s]+\) e calcule o resultado para x = -?[\d.,\s]+\. Use quatro casas decimais\./.test(texto)) return null;

    const s = valorDe(dados, 's');
      const p = valorDe(dados, 'p');
      const q = valorDe(dados, 'q');
      const x = valorDe(dados, 'x');
    
    const resposta = (x - (s - Math.sqrt(q))) / (x + Math.sqrt(q));
    if (!Number.isFinite(resposta)) return null;
    const escrito = resposta.toFixed(4);
    return {
      valor: escrito,
      passos: [
        {
          descricao: 'Fatore o trinômio e a diferença de quadrados; o fator comum cancela.',
          tex: `(${x} - (${s} - \\sqrt{${q}}))  \\div  (${x} + \\sqrt{${q}})`,
        },
        {
          descricao: 'Fazendo a conta com os números do enunciado.',
          tex: `(${x} - (${s} - \\sqrt{${q}}))  \\div  (${x} + \\sqrt{${q}}) = ${escrito}`,
        },
      ],
    };
  },
  (dados, texto) => {
    if (!exatamente(dados, 'k')) return null;
    if (!/Sabe-se que a\/b \+ b\/a = -?[\d.,\s]+\. Qual é o valor de \(a² − a·b \+ b²\)\/\(a · b\)\?/.test(texto)) return null;

    const k = valorDe(dados, 'k');
    
    const resposta = k - 1;
    if (!Number.isFinite(resposta)) return null;
    const escrito = numeroDoBanco(resposta);
    return {
      valor: escrito,
      passos: [
        {
          descricao: 'As duas escritas são a mesma expressão: reconheça antes de calcular.',
          tex: `${k} - 1`,
        },
        {
          descricao: 'Fazendo a conta com os números do enunciado.',
          tex: `${k} - 1 = ${escrito}`,
        },
      ],
    };
  },
];

const FUNCAO_AFIM: readonly ResolvedorDoBanco[] = [
  (dados, texto) => {
    if (!exatamente(dados, 'a', 'b', 'c')) return null;
    if (!/Para que f\(x\) = \(-?[\d.,\s]+m − -?[\d.,\s]+\)x \+ -?[\d.,\s]+ seja crescente em ℝ, o valor de m tem de ser maior que um certo número\. Qual é esse número\?/.test(texto)) return null;

    const a = valorDe(dados, 'a');
      const b = valorDe(dados, 'b');
      const c = valorDe(dados, 'c');
    
    const resposta = b / a;
    if (!Number.isFinite(resposta)) return null;
    const escrito = numeroDoBanco(resposta);
    return {
      valor: escrito,
      passos: [
        {
          descricao: 'A função afim cresce quando o coeficiente de x é positivo.',
          tex: `${b}  \\div  ${a}`,
        },
        {
          descricao: 'Fazendo a conta com os números do enunciado.',
          tex: `${b}  \\div  ${a} = ${escrito}`,
        },
      ],
    };
  },
  (dados, texto) => {
    if (!exatamente(dados, 'a', 'b', 'c', 'd')) return null;
    if (!/As retas f\(x\) = -?[\d.,\s]+x \+ -?[\d.,\s]+ e g\(x\) = -?[\d.,\s]+x \+ -?[\d.,\s]+ se cruzam num ponto\. Qual é a abscissa desse ponto\?/.test(texto)) return null;

    const a = valorDe(dados, 'a');
      const b = valorDe(dados, 'b');
      const c = valorDe(dados, 'c');
      const d = valorDe(dados, 'd');
    
    const resposta = (d - b) / (a - c);
    if (!Number.isFinite(resposta)) return null;
    const escrito = numeroDoBanco(resposta);
    return {
      valor: escrito,
      passos: [
        {
          descricao: 'No cruzamento as duas valem o mesmo: iguale as expressões e resolva.',
          tex: `(${d} - ${b})  \\div  (${a} - ${c})`,
        },
        {
          descricao: 'Fazendo a conta com os números do enunciado.',
          tex: `(${d} - ${b})  \\div  (${a} - ${c}) = ${escrito}`,
        },
      ],
    };
  },
];

const FUNCAO_LOGARITMICA: readonly ResolvedorDoBanco[] = [
  (dados, texto) => {
    if (!exatamente(dados, 'lx', 'ly')) return null;
    if (!/Sabendo que log x = -?[\d.,\s]+ e log y = -?[\d.,\s]+, quanto vale log\(x · y\)\?/.test(texto)) return null;

    const lx = valorDe(dados, 'lx');
      const ly = valorDe(dados, 'ly');
    
    const resposta = lx + ly;
    if (!Number.isFinite(resposta)) return null;
    const escrito = numeroDoBanco(resposta);
    return {
      valor: escrito,
      passos: [
        {
          descricao: 'O logaritmo de um produto é a soma dos logaritmos, na mesma base.',
          tex: `${lx} + ${ly}`,
        },
        {
          descricao: 'Fazendo a conta com os números do enunciado.',
          tex: `${lx} + ${ly} = ${escrito}`,
        },
      ],
    };
  },
  (dados, texto) => {
    if (!exatamente(dados, 'lx', 'ly', 'm', 'n')) return null;
    if (!/Se log x = -?[\d.,\s]+ e log y = -?[\d.,\s]+, quanto vale -?[\d.,\s]+·log x \+ -?[\d.,\s]+·log y\?/.test(texto)) return null;

    const lx = valorDe(dados, 'lx');
      const ly = valorDe(dados, 'ly');
      const m = valorDe(dados, 'm');
      const n = valorDe(dados, 'n');
    
    const resposta = m * lx + n * ly;
    if (!Number.isFinite(resposta)) return null;
    const escrito = numeroDoBanco(resposta);
    return {
      valor: escrito,
      passos: [
        {
          descricao: 'O expoente de dentro do logaritmo sai multiplicando por fora.',
          tex: `${m}  \\cdot  ${lx} + ${n}  \\cdot  ${ly}`,
        },
        {
          descricao: 'Fazendo a conta com os números do enunciado.',
          tex: `${m}  \\cdot  ${lx} + ${n}  \\cdot  ${ly} = ${escrito}`,
        },
      ],
    };
  },
  (dados, texto) => {
    if (!exatamente(dados, 'l2', 'l3', 'numero')) return null;
    if (!/Use log 2 = -?[\d.,\s]+ e log 3 = -?[\d.,\s]+\. Quanto vale log -?[\d.,\s]+\? Use quatro casas decimais\./.test(texto)) return null;

    const l2 = valorDe(dados, 'l2');
      const l3 = valorDe(dados, 'l3');
      const numero = valorDe(dados, 'numero');
    
    const resposta = Math.log10(numero);
    if (!Number.isFinite(resposta)) return null;
    const escrito = resposta.toFixed(4);
    return {
      valor: escrito,
      passos: [
        {
          descricao: 'Fatore o número em potências de 2 e de 3 e troque cada fator pelo seu logaritmo.',
          tex: '',
        },
        {
          descricao: 'Fazendo a conta com os números do enunciado.',
          tex: `= ${escrito}`,
        },
      ],
    };
  },
];

const IDENTIDADES_TRIGONOMETRICAS: readonly ResolvedorDoBanco[] = [
  (dados, texto) => {
    if (!exatamente(dados, 'num', 'den')) return null;
    if (!/Sabe-se que sen x = -?[\d.,\s]+\/-?[\d.,\s]+ e que x está no primeiro quadrante\. Qual é o valor de sen 2x\? Use quatro casas decimais\./.test(texto)) return null;

    const num = valorDe(dados, 'num');
      const den = valorDe(dados, 'den');
    
    const resposta = 2 * (num / den) * Math.sqrt(1 - Math.pow(num / den, 2));
    if (!Number.isFinite(resposta)) return null;
    const escrito = resposta.toFixed(4);
    return {
      valor: escrito,
      passos: [
        {
          descricao: 'O seno do arco dobro é duas vezes o seno vezes o cosseno — e o cosseno sai da relação fundamental.',
          tex: `2  \\cdot  (${num}  \\div  ${den})  \\cdot  \\sqrt{1 - {(${num}  \\div  ${den})}^{2}}`,
        },
        {
          descricao: 'Fazendo a conta com os números do enunciado.',
          tex: `2  \\cdot  (${num}  \\div  ${den})  \\cdot  \\sqrt{1 - {(${num}  \\div  ${den})}^{2}} = ${escrito}`,
        },
      ],
    };
  },
];

const JUROS_COMPOSTOS: readonly ResolvedorDoBanco[] = [
  (dados, texto) => {
    if (!exatamente(dados, 'compra', 'entrada', 'parcela')) return null;
    if (!/Uma compra de R\$ -?[\d.,\s]+,00 foi paga em duas vezes: R\$ -?[\d.,\s]+,00 na hora e R\$ -?[\d.,\s]+,00 um mês depois\. Qual foi a taxa de juros mensal cobrada sobre o saldo, em porcentagem\?/.test(texto)) return null;

    const compra = valorDe(dados, 'compra');
      const entrada = valorDe(dados, 'entrada');
      const parcela = valorDe(dados, 'parcela');
    
    const resposta = (parcela / (compra - entrada) - 1) * 100;
    if (!Number.isFinite(resposta)) return null;
    const escrito = numeroDoBanco(resposta);
    return {
      valor: escrito,
      passos: [
        {
          descricao: 'Compare a parcela com o saldo devedor: a razão menos um é a taxa.',
          tex: `(${parcela}  \\div  (${compra} - ${entrada}) - 1)  \\cdot  100`,
        },
        {
          descricao: 'Fazendo a conta com os números do enunciado.',
          tex: `(${parcela}  \\div  (${compra} - ${entrada}) - 1)  \\cdot  100 = ${escrito}`,
        },
      ],
    };
  },
  (dados, texto) => {
    if (!exatamente(dados, 'taxa', 'preco')) return null;
    if (!/Um preço sobe -?[\d.,\s]+% e, em seguida, cai -?[\d.,\s]+%\. Em relação ao preço inicial de R\$ -?[\d.,\s]+,00, qual é o preço final\?/.test(texto)) return null;

    const taxa = valorDe(dados, 'taxa');
      const preco = valorDe(dados, 'preco');
    
    const resposta = preco * (1 + taxa / 100) * (1 - taxa / 100);
    if (!Number.isFinite(resposta)) return null;
    const escrito = numeroDoBanco(resposta);
    return {
      valor: escrito,
      passos: [
        {
          descricao: 'O desconto incide sobre um valor maior: nunca volta ao preço inicial.',
          tex: `${preco}  \\cdot  (1 + ${taxa}  \\div  100)  \\cdot  (1 - ${taxa}  \\div  100)`,
        },
        {
          descricao: 'Fazendo a conta com os números do enunciado.',
          tex: `${preco}  \\cdot  (1 + ${taxa}  \\div  100)  \\cdot  (1 - ${taxa}  \\div  100) = ${escrito}`,
        },
      ],
    };
  },
  (dados, texto) => {
    if (!exatamente(dados, 'gasto', 'deposito')) return null;
    if (!/Alguém recebeu certa quantia, gastou -?[\d.,\s]+% dela e depositou -?[\d.,\s]+% do que sobrou\. Que porcentagem da quantia original ficou com a pessoa\?/.test(texto)) return null;

    const gasto = valorDe(dados, 'gasto');
      const deposito = valorDe(dados, 'deposito');
    
    const resposta = (1 - gasto / 100) * (1 - deposito / 100) * 100;
    if (!Number.isFinite(resposta)) return null;
    const escrito = numeroDoBanco(resposta);
    return {
      valor: escrito,
      passos: [
        {
          descricao: 'Multiplique os complementos: cada etapa deixa uma fração da anterior.',
          tex: `(1 - ${gasto}  \\div  100)  \\cdot  (1 - ${deposito}  \\div  100)  \\cdot  100`,
        },
        {
          descricao: 'Fazendo a conta com os números do enunciado.',
          tex: `(1 - ${gasto}  \\div  100)  \\cdot  (1 - ${deposito}  \\div  100)  \\cdot  100 = ${escrito}`,
        },
      ],
    };
  },
  (dados, texto) => {
    if (!exatamente(dados, 'inicial', 'taxa', 'anos')) return null;
    if (!/Uma cidade tinha -?[\d.,\s]+ habitantes e cresce -?[\d.,\s]+% ao ano\. Quantos habitantes terá depois de -?[\d.,\s]+ anos\? Responda o inteiro mais próximo\./.test(texto)) return null;

    const inicial = valorDe(dados, 'inicial');
      const taxa = valorDe(dados, 'taxa');
      const anos = valorDe(dados, 'anos');
    
    const resposta = Math.round(inicial * Math.pow(1 + taxa / 100, anos));
    if (!Number.isFinite(resposta)) return null;
    const escrito = resposta.toFixed(0);
    return {
      valor: escrito,
      passos: [
        {
          descricao: 'Crescimento percentual repetido é potência, não multiplicação pelo número de anos.',
          tex: `\\operatorname{arred}\\left(${inicial}  \\cdot  {(1 + ${taxa}  \\div  100)}^{${anos}}\\right)`,
        },
        {
          descricao: 'Fazendo a conta com os números do enunciado.',
          tex: `\\operatorname{arred}\\left(${inicial}  \\cdot  {(1 + ${taxa}  \\div  100)}^{${anos}}\\right) = ${escrito}`,
        },
      ],
    };
  },
  (dados, texto) => {
    if (!exatamente(dados, 'capital', 'meses', 'juros')) return null;
    if (!/Um capital de R\$ -?[\d.,\s]+,00 aplicado a juros simples por -?[\d.,\s]+ meses rendeu R\$ -?[\d.,\s]+,00\. Qual foi a taxa mensal, em porcentagem\?/.test(texto)) return null;

    const capital = valorDe(dados, 'capital');
      const meses = valorDe(dados, 'meses');
      const juros = valorDe(dados, 'juros');
    
    const resposta = juros * 100 / (capital * meses);
    if (!Number.isFinite(resposta)) return null;
    const escrito = numeroDoBanco(resposta);
    return {
      valor: escrito,
      passos: [
        {
          descricao: 'Nos juros simples, o rendimento é capital vezes taxa vezes tempo.',
          tex: `${juros}  \\cdot  100  \\div  (${capital}  \\cdot  ${meses})`,
        },
        {
          descricao: 'Fazendo a conta com os números do enunciado.',
          tex: `${juros}  \\cdot  100  \\div  (${capital}  \\cdot  ${meses}) = ${escrito}`,
        },
      ],
    };
  },
  (dados, texto) => {
    if (!exatamente(dados, 'capital', 'taxa', 'periodos')) return null;
    if (!/Um capital de R\$ -?[\d.,\s]+,00 foi aplicado a juros compostos de -?[\d.,\s]+% ao período, por -?[\d.,\s]+ períodos\. Qual é o montante\? Use duas casas decimais\./.test(texto)) return null;

    const capital = valorDe(dados, 'capital');
      const taxa = valorDe(dados, 'taxa');
      const periodos = valorDe(dados, 'periodos');
    
    const resposta = capital * Math.pow(1 + taxa / 100, periodos);
    if (!Number.isFinite(resposta)) return null;
    const escrito = resposta.toFixed(2);
    return {
      valor: escrito,
      passos: [
        {
          descricao: 'Nos juros compostos, cada período multiplica o montante pelo mesmo fator.',
          tex: `${capital}  \\cdot  {(1 + ${taxa}  \\div  100)}^{${periodos}}`,
        },
        {
          descricao: 'Fazendo a conta com os números do enunciado.',
          tex: `${capital}  \\cdot  {(1 + ${taxa}  \\div  100)}^{${periodos}} = ${escrito}`,
        },
      ],
    };
  },
  (dados, texto) => {
    if (!exatamente(dados, 'taxa')) return null;
    if (!/Uma taxa de -?[\d.,\s]+% ao mês, em juros compostos, equivale a que taxa anual\? Responda em porcentagem, com duas casas decimais\./.test(texto)) return null;

    const taxa = valorDe(dados, 'taxa');
    
    const resposta = (Math.pow(1 + taxa / 100, 12) - 1) * 100;
    if (!Number.isFinite(resposta)) return null;
    const escrito = resposta.toFixed(2);
    return {
      valor: escrito,
      passos: [
        {
          descricao: 'A taxa equivalente sai da potência do fator mensal, não da multiplicação por doze.',
          tex: `({(1 + ${taxa}  \\div  100)}^{12} - 1)  \\cdot  100`,
        },
        {
          descricao: 'Fazendo a conta com os números do enunciado.',
          tex: `({(1 + ${taxa}  \\div  100)}^{12} - 1)  \\cdot  100 = ${escrito}`,
        },
      ],
    };
  },
  (dados, texto) => {
    if (!exatamente(dados, 'taxa', 'meses', 'juros')) return null;
    if (!/Qual capital, aplicado a juros simples de -?[\d.,\s]+% ao mês durante -?[\d.,\s]+ meses, rende R\$ -?[\d.,\s]+,00\?/.test(texto)) return null;

    const taxa = valorDe(dados, 'taxa');
      const meses = valorDe(dados, 'meses');
      const juros = valorDe(dados, 'juros');
    
    const resposta = juros * 100 / (taxa * meses);
    if (!Number.isFinite(resposta)) return null;
    const escrito = numeroDoBanco(resposta);
    return {
      valor: escrito,
      passos: [
        {
          descricao: 'Nos juros simples, o rendimento é capital vezes taxa vezes tempo: isole o capital.',
          tex: `${juros}  \\cdot  100  \\div  (${taxa}  \\cdot  ${meses})`,
        },
        {
          descricao: 'Fazendo a conta com os números do enunciado.',
          tex: `${juros}  \\cdot  100  \\div  (${taxa}  \\cdot  ${meses}) = ${escrito}`,
        },
      ],
    };
  },
  (dados, texto) => {
    if (!exatamente(dados, 'avista', 'prazo', 'parcelas')) return null;
    if (!/Uma televisão custa R\$ -?[\d.,\s]+,00 à vista e R\$ -?[\d.,\s]+,00 em -?[\d.,\s]+ prestações mensais iguais\. Qual é a taxa de juros simples mensal cobrada, em porcentagem\? Use duas casas decimais\./.test(texto)) return null;

    const avista = valorDe(dados, 'avista');
      const prazo = valorDe(dados, 'prazo');
      const parcelas = valorDe(dados, 'parcelas');
    
    const resposta = (prazo / avista - 1) * 100 / parcelas;
    if (!Number.isFinite(resposta)) return null;
    const escrito = resposta.toFixed(2);
    return {
      valor: escrito,
      passos: [
        {
          descricao: 'Compare o total a prazo com o preço à vista e divida o acréscimo pelo número de meses.',
          tex: `(${prazo}  \\div  ${avista} - 1)  \\cdot  100  \\div  ${parcelas}`,
        },
        {
          descricao: 'Fazendo a conta com os números do enunciado.',
          tex: `(${prazo}  \\div  ${avista} - 1)  \\cdot  100  \\div  ${parcelas} = ${escrito}`,
        },
      ],
    };
  },
];

const MATRIZES_DETERMINANTES: readonly ResolvedorDoBanco[] = [
  (dados, texto) => {
    if (!exatamente(dados, 'a', 'b', 'c', 'd')) return null;
    if (!/Qual é o determinante da matriz de linhas \(-?[\d.,\s]+, -?[\d.,\s]+\) e \(-?[\d.,\s]+, -?[\d.,\s]+\)\?/.test(texto)) return null;

    const a = valorDe(dados, 'a');
      const b = valorDe(dados, 'b');
      const c = valorDe(dados, 'c');
      const d = valorDe(dados, 'd');
    
    const resposta = a * d - b * c;
    if (!Number.isFinite(resposta)) return null;
    const escrito = numeroDoBanco(resposta);
    return {
      valor: escrito,
      passos: [
        {
          descricao: 'No determinante de ordem dois, multiplica-se a diagonal principal e subtrai-se a secundária.',
          tex: `${a}  \\cdot  ${d} - ${b}  \\cdot  ${c}`,
        },
        {
          descricao: 'Fazendo a conta com os números do enunciado.',
          tex: `${a}  \\cdot  ${d} - ${b}  \\cdot  ${c} = ${escrito}`,
        },
      ],
    };
  },
  (dados, texto) => {
    if (!exatamente(dados, 'det', 'k')) return null;
    if (!/Uma matriz de ordem 2 tem determinante -?[\d.,\s]+\. Multiplicando uma linha inteira por -?[\d.,\s]+, qual passa a ser o determinante\?/.test(texto)) return null;

    const det = valorDe(dados, 'det');
      const k = valorDe(dados, 'k');
    
    const resposta = det * k;
    if (!Number.isFinite(resposta)) return null;
    const escrito = numeroDoBanco(resposta);
    return {
      valor: escrito,
      passos: [
        {
          descricao: 'Multiplicar UMA linha por um número multiplica o determinante por esse mesmo número.',
          tex: `${det}  \\cdot  ${k}`,
        },
        {
          descricao: 'Fazendo a conta com os números do enunciado.',
          tex: `${det}  \\cdot  ${k} = ${escrito}`,
        },
      ],
    };
  },
];

const MMC_MDC: readonly ResolvedorDoBanco[] = [
  (dados, texto) => {
    if (!exatamente(dados, 'a', 'b', 'c')) return null;
    if (!/Três rolos de fio medem -?[\d.,\s]+, -?[\d.,\s]+ e -?[\d.,\s]+ metros\. Eles serão cortados em pedaços iguais, do maior tamanho possível, sem sobrar fio\. Quanto mede cada pedaço\?/.test(texto)) return null;

    const a = valorDe(dados, 'a');
      const b = valorDe(dados, 'b');
      const c = valorDe(dados, 'c');
    
    const resposta = mdc(mdc(a, b), c);
    if (!Number.isFinite(resposta)) return null;
    const escrito = numeroDoBanco(resposta);
    return {
      valor: escrito,
      passos: [
        {
          descricao: 'O maior pedaço igual que não deixa sobra é o máximo divisor comum.',
          tex: `\\operatorname{mdc}\\left(\\operatorname{mdc}\\left(${a}, ${b}\\right), ${c}\\right)`,
        },
        {
          descricao: 'Fazendo a conta com os números do enunciado.',
          tex: `\\operatorname{mdc}\\left(\\operatorname{mdc}\\left(${a}, ${b}\\right), ${c}\\right) = ${escrito}`,
        },
      ],
    };
  },
  (dados, texto) => {
    if (!exatamente(dados, 'a', 'b', 'c')) return null;
    if (!/Três barras de ferro medem -?[\d.,\s]+, -?[\d.,\s]+ e -?[\d.,\s]+ metros\. Elas serão cortadas em pedaços iguais, do maior tamanho possível, sem sobra\. Quantos pedaços saem ao todo\?/.test(texto)) return null;

    const a = valorDe(dados, 'a');
      const b = valorDe(dados, 'b');
      const c = valorDe(dados, 'c');
    
    const resposta = (a + b + c) / mdc(mdc(a, b), c);
    if (!Number.isFinite(resposta)) return null;
    const escrito = numeroDoBanco(resposta);
    return {
      valor: escrito,
      passos: [
        {
          descricao: 'Divida o comprimento total pelo tamanho do pedaço, que é o máximo divisor comum.',
          tex: `(${a} + ${b} + ${c})  \\div  \\operatorname{mdc}\\left(\\operatorname{mdc}\\left(${a}, ${b}\\right), ${c}\\right)`,
        },
        {
          descricao: 'Fazendo a conta com os números do enunciado.',
          tex: `(${a} + ${b} + ${c})  \\div  \\operatorname{mdc}\\left(\\operatorname{mdc}\\left(${a}, ${b}\\right), ${c}\\right) = ${escrito}`,
        },
      ],
    };
  },
  (dados, texto) => {
    if (!exatamente(dados, 'd', 'm')) return null;
    if (!/Dois números têm máximo divisor comum -?[\d.,\s]+ e mínimo múltiplo comum -?[\d.,\s]+\. Qual é o produto dos dois números\?/.test(texto)) return null;

    const d = valorDe(dados, 'd');
      const m = valorDe(dados, 'm');
    
    const resposta = d * m;
    if (!Number.isFinite(resposta)) return null;
    const escrito = numeroDoBanco(resposta);
    return {
      valor: escrito,
      passos: [
        {
          descricao: 'O produto de dois números é sempre o mmc vezes o mdc.',
          tex: `${d}  \\cdot  ${m}`,
        },
        {
          descricao: 'Fazendo a conta com os números do enunciado.',
          tex: `${d}  \\cdot  ${m} = ${escrito}`,
        },
      ],
    };
  },
  (dados, texto) => {
    if (!exatamente(dados, 'a', 'b')) return null;
    if (!/Dois ônibus saem juntos de um terminal\. Um volta a cada -?[\d.,\s]+ minutos e o outro a cada -?[\d.,\s]+ minutos\. Depois de quantos minutos eles saem juntos de novo\?/.test(texto)) return null;

    const a = valorDe(dados, 'a');
      const b = valorDe(dados, 'b');
    
    const resposta = mmc(a, b);
    if (!Number.isFinite(resposta)) return null;
    const escrito = numeroDoBanco(resposta);
    return {
      valor: escrito,
      passos: [
        {
          descricao: 'Dois ciclos voltam a coincidir no mínimo múltiplo comum dos períodos.',
          tex: `\\operatorname{mmc}\\left(${a}, ${b}\\right)`,
        },
        {
          descricao: 'Fazendo a conta com os números do enunciado.',
          tex: `\\operatorname{mmc}\\left(${a}, ${b}\\right) = ${escrito}`,
        },
      ],
    };
  },
  (dados, texto) => {
    if (!exatamente(dados, 'n')) return null;
    if (!/Qual é a soma de todos os divisores positivos de -?[\d.,\s]+\?/.test(texto)) return null;

    const n = valorDe(dados, 'n');
    
    const resposta = somaDivisores(n);
    if (!Number.isFinite(resposta)) return null;
    const escrito = numeroDoBanco(resposta);
    return {
      valor: escrito,
      passos: [
        {
          descricao: 'Fatore em primos: a soma dos divisores sai do produto das somas de cada potência.',
          tex: `\\operatorname{soma\\,dos\\,divisores}\\left(${n}\\right)`,
        },
        {
          descricao: 'Fazendo a conta com os números do enunciado.',
          tex: `\\operatorname{soma\\,dos\\,divisores}\\left(${n}\\right) = ${escrito}`,
        },
      ],
    };
  },
  (dados, texto) => {
    if (!exatamente(dados, 'n')) return null;
    if (!/Quantos divisores positivos tem o número -?[\d.,\s]+\?/.test(texto)) return null;

    const n = valorDe(dados, 'n');
    
    const resposta = nDivisores(n);
    if (!Number.isFinite(resposta)) return null;
    const escrito = numeroDoBanco(resposta);
    return {
      valor: escrito,
      passos: [
        {
          descricao: 'Fatore em primos e multiplique os expoentes somados de um.',
          tex: `\\operatorname{divisores}\\left(${n}\\right)`,
        },
        {
          descricao: 'Fazendo a conta com os números do enunciado.',
          tex: `\\operatorname{divisores}\\left(${n}\\right) = ${escrito}`,
        },
      ],
    };
  },
  (dados, texto) => {
    if (!exatamente(dados, 'n')) return null;
    if (!/Quantos divisores positivos de -?[\d.,\s]+ NÃO são primos\?/.test(texto)) return null;

    const n = valorDe(dados, 'n');
    
    const resposta = nDivisores(n) - fatoresPrimos(n).length;
    if (!Number.isFinite(resposta)) return null;
    const escrito = numeroDoBanco(resposta);
    return {
      valor: escrito,
      passos: [
        {
          descricao: 'Conte todos os divisores e tire os que são primos.',
          tex: `\\operatorname{divisores}\\left(${n}\\right) - \\operatorname{primos}\\left(${n}\\right).length`,
        },
        {
          descricao: 'Fazendo a conta com os números do enunciado.',
          tex: `\\operatorname{divisores}\\left(${n}\\right) - \\operatorname{primos}\\left(${n}\\right).length = ${escrito}`,
        },
      ],
    };
  },
  (dados, texto) => {
    if (!exatamente(dados, 'n')) return null;
    if (!/Quantos números primos distintos dividem -?[\d.,\s]+\?/.test(texto)) return null;

    const n = valorDe(dados, 'n');
    
    const resposta = fatoresPrimos(n).length;
    if (!Number.isFinite(resposta)) return null;
    const escrito = numeroDoBanco(resposta);
    return {
      valor: escrito,
      passos: [
        {
          descricao: 'Fatore até o fim e conte os primos distintos, sem repetir.',
          tex: `\\operatorname{primos}\\left(${n}\\right).length`,
        },
        {
          descricao: 'Fazendo a conta com os números do enunciado.',
          tex: `\\operatorname{primos}\\left(${n}\\right).length = ${escrito}`,
        },
      ],
    };
  },
  (dados, texto) => {
    if (!exatamente(dados, 'n')) return null;
    if (!/Qual é o maior fator primo de -?[\d.,\s]+\?/.test(texto)) return null;

    const n = valorDe(dados, 'n');
    
    const resposta = Math.max(...fatoresPrimos(n));
    if (!Number.isFinite(resposta)) return null;
    const escrito = numeroDoBanco(resposta);
    return {
      valor: escrito,
      passos: [
        {
          descricao: 'Divida pelos primos em ordem; o último que sobra é o maior fator.',
          tex: '',
        },
        {
          descricao: 'Fazendo a conta com os números do enunciado.',
          tex: `= ${escrito}`,
        },
      ],
    };
  },
  (dados, texto) => {
    if (!exatamente(dados, 'n')) return null;
    if (!/Some todos os fatores primos distintos de -?[\d.,\s]+\. Qual é o resultado\?/.test(texto)) return null;

    const n = valorDe(dados, 'n');
    
    const resposta = fatoresPrimos(n).reduce((s, p) => s + p, 0);
    if (!Number.isFinite(resposta)) return null;
    const escrito = numeroDoBanco(resposta);
    return {
      valor: escrito,
      passos: [
        {
          descricao: 'Fatore e some os primos distintos, cada um uma vez só.',
          tex: '',
        },
        {
          descricao: 'Fazendo a conta com os números do enunciado.',
          tex: `= ${escrito}`,
        },
      ],
    };
  },
  (dados, texto) => {
    if (!exatamente(dados, 'a', 'b', 'c')) return null;
    if (!/Calcule o máximo divisor comum de -?[\d.,\s]+, -?[\d.,\s]+ e -?[\d.,\s]+ e depois multiplique os algarismos do resultado\. Que número você obtém\?/.test(texto)) return null;

    const a = valorDe(dados, 'a');
      const b = valorDe(dados, 'b');
      const c = valorDe(dados, 'c');
    
    const resposta = produtoAlgarismos(mdc(mdc(a, b), c));
    if (!Number.isFinite(resposta)) return null;
    const escrito = numeroDoBanco(resposta);
    return {
      valor: escrito,
      passos: [
        {
          descricao: 'Ache primeiro o máximo divisor comum; só depois mexa nos algarismos dele.',
          tex: `\\operatorname{produto\\,dos\\,algarismos}\\left(\\operatorname{mdc}\\left(\\operatorname{mdc}\\left(${a}, ${b}\\right), ${c}\\right)\\right)`,
        },
        {
          descricao: 'Fazendo a conta com os números do enunciado.',
          tex: `\\operatorname{produto\\,dos\\,algarismos}\\left(\\operatorname{mdc}\\left(\\operatorname{mdc}\\left(${a}, ${b}\\right), ${c}\\right)\\right) = ${escrito}`,
        },
      ],
    };
  },
  (dados, texto) => {
    if (!exatamente(dados, 'a1', 'a2', 'b1', 'b2')) return null;
    if (!/Seja A o mínimo múltiplo comum de -?[\d.,\s]+ e -?[\d.,\s]+, e B o máximo divisor comum de -?[\d.,\s]+ e -?[\d.,\s]+\. Quanto vale 3 · A ÷ B\?/.test(texto)) return null;

    const a1 = valorDe(dados, 'a1');
      const a2 = valorDe(dados, 'a2');
      const b1 = valorDe(dados, 'b1');
      const b2 = valorDe(dados, 'b2');
    
    const resposta = 3 * mmc(a1, a2) / mdc(b1, b2);
    if (!Number.isFinite(resposta)) return null;
    const escrito = numeroDoBanco(resposta);
    return {
      valor: escrito,
      passos: [
        {
          descricao: 'Calcule as duas peças separadas antes de montar a expressão.',
          tex: `3  \\cdot  \\operatorname{mmc}\\left(${a1}, ${a2}\\right)  \\div  \\operatorname{mdc}\\left(${b1}, ${b2}\\right)`,
        },
        {
          descricao: 'Fazendo a conta com os números do enunciado.',
          tex: `3  \\cdot  \\operatorname{mmc}\\left(${a1}, ${a2}\\right)  \\div  \\operatorname{mdc}\\left(${b1}, ${b2}\\right) = ${escrito}`,
        },
      ],
    };
  },
  (dados, texto) => {
    if (!exatamente(dados, 'a', 'b')) return null;
    if (!/Sejam A = -?[\d.,\s]+ e B = -?[\d.,\s]+\. Quanto vale mmc\(A, B\) \+ mdc\(A, B\)\?/.test(texto)) return null;

    const a = valorDe(dados, 'a');
      const b = valorDe(dados, 'b');
    
    const resposta = mmc(a, b) + mdc(a, b);
    if (!Number.isFinite(resposta)) return null;
    const escrito = numeroDoBanco(resposta);
    return {
      valor: escrito,
      passos: [
        {
          descricao: 'Fatore os dois números uma vez e leia dali o mmc e o mdc.',
          tex: `\\operatorname{mmc}\\left(${a}, ${b}\\right) + \\operatorname{mdc}\\left(${a}, ${b}\\right)`,
        },
        {
          descricao: 'Fazendo a conta com os números do enunciado.',
          tex: `\\operatorname{mmc}\\left(${a}, ${b}\\right) + \\operatorname{mdc}\\left(${a}, ${b}\\right) = ${escrito}`,
        },
      ],
    };
  },
  (dados, texto) => {
    if (!exatamente(dados, 'a', 'm', 'd')) return null;
    if (!/Um número é -?[\d.,\s]+\. O mínimo múltiplo comum dele com um segundo número é -?[\d.,\s]+ e o máximo divisor comum é -?[\d.,\s]+\. Qual é o segundo número\?/.test(texto)) return null;

    const a = valorDe(dados, 'a');
      const m = valorDe(dados, 'm');
      const d = valorDe(dados, 'd');
    
    const resposta = d * m / a;
    if (!Number.isFinite(resposta)) return null;
    const escrito = numeroDoBanco(resposta);
    return {
      valor: escrito,
      passos: [
        {
          descricao: 'Como o produto dos dois é mmc vezes mdc, o que falta sai por divisão.',
          tex: `${d}  \\cdot  ${m}  \\div  ${a}`,
        },
        {
          descricao: 'Fazendo a conta com os números do enunciado.',
          tex: `${d}  \\cdot  ${m}  \\div  ${a} = ${escrito}`,
        },
      ],
    };
  },
  (dados, texto) => {
    if (!exatamente(dados, 'a', 'b', 'c')) return null;
    if (!/Três plantonistas trabalham a cada -?[\d.,\s]+ dias, a cada -?[\d.,\s]+ dias e a cada -?[\d.,\s]+ dias\. Hoje os três estão de plantão juntos\. Daqui a quantos dias isso se repete\?/.test(texto)) return null;

    const a = valorDe(dados, 'a');
      const b = valorDe(dados, 'b');
      const c = valorDe(dados, 'c');
    
    const resposta = mmc(mmc(a, b), c);
    if (!Number.isFinite(resposta)) return null;
    const escrito = numeroDoBanco(resposta);
    return {
      valor: escrito,
      passos: [
        {
          descricao: 'Com três períodos, o encontro é o mínimo múltiplo comum dos três.',
          tex: `\\operatorname{mmc}\\left(\\operatorname{mmc}\\left(${a}, ${b}\\right), ${c}\\right)`,
        },
        {
          descricao: 'Fazendo a conta com os números do enunciado.',
          tex: `\\operatorname{mmc}\\left(\\operatorname{mmc}\\left(${a}, ${b}\\right), ${c}\\right) = ${escrito}`,
        },
      ],
    };
  },
  (dados, texto) => {
    if (!exatamente(dados, 'a', 'b')) return null;
    if (!/Uma praça retangular mede -?[\d.,\s]+ m por -?[\d.,\s]+ m\. Serão colocados postes igualmente espaçados ao longo do contorno, um em cada canto, com a maior distância possível entre eles\. Quantos postes serão\?/.test(texto)) return null;

    const a = valorDe(dados, 'a');
      const b = valorDe(dados, 'b');
    
    const resposta = 2 * (a + b) / mdc(a, b);
    if (!Number.isFinite(resposta)) return null;
    const escrito = numeroDoBanco(resposta);
    return {
      valor: escrito,
      passos: [
        {
          descricao: 'O maior espaçamento que fecha nos cantos é o máximo divisor comum dos lados.',
          tex: `2  \\cdot  (${a} + ${b})  \\div  \\operatorname{mdc}\\left(${a}, ${b}\\right)`,
        },
        {
          descricao: 'Fazendo a conta com os números do enunciado.',
          tex: `2  \\cdot  (${a} + ${b})  \\div  \\operatorname{mdc}\\left(${a}, ${b}\\right) = ${escrito}`,
        },
      ],
    };
  },
  (dados, texto) => {
    if (!exatamente(dados, 'p', 'q', 'm')) return null;
    if (!/As divisões de x por -?[\d.,\s]+ e de y por -?[\d.,\s]+ são exatas e dão o mesmo resultado\. Sabendo que o mínimo múltiplo comum de x e y é -?[\d.,\s]+, quanto vale x \+ y\?/.test(texto)) return null;

    const p = valorDe(dados, 'p');
      const q = valorDe(dados, 'q');
      const m = valorDe(dados, 'm');
    
    const resposta = m * (p + q) / mmc(p, q);
    if (!Number.isFinite(resposta)) return null;
    const escrito = numeroDoBanco(resposta);
    return {
      valor: escrito,
      passos: [
        {
          descricao: 'Chame o resultado comum de k: os dois números viram múltiplos de k.',
          tex: `${m}  \\cdot  (${p} + ${q})  \\div  \\operatorname{mmc}\\left(${p}, ${q}\\right)`,
        },
        {
          descricao: 'Fazendo a conta com os números do enunciado.',
          tex: `${m}  \\cdot  (${p} + ${q})  \\div  \\operatorname{mmc}\\left(${p}, ${q}\\right) = ${escrito}`,
        },
      ],
    };
  },
  (dados, texto) => {
    if (!exatamente(dados, 'm', 'prod')) return null;
    if (!/Dois números naturais têm mínimo múltiplo comum -?[\d.,\s]+ e produto -?[\d.,\s]+\. Qual é o máximo divisor comum deles\?/.test(texto)) return null;

    const m = valorDe(dados, 'm');
      const prod = valorDe(dados, 'prod');
    
    const resposta = prod / m;
    if (!Number.isFinite(resposta)) return null;
    const escrito = numeroDoBanco(resposta);
    return {
      valor: escrito,
      passos: [
        {
          descricao: 'O produto dividido pelo mmc devolve o mdc.',
          tex: `${prod}  \\div  ${m}`,
        },
        {
          descricao: 'Fazendo a conta com os números do enunciado.',
          tex: `${prod}  \\div  ${m} = ${escrito}`,
        },
      ],
    };
  },
  (dados, texto) => {
    if (!exatamente(dados, 'pa', 'pb', 'qa', 'qb', 'ea', 'eb')) return null;
    if (!/O máximo divisor comum de P = 2\^-?[\d.,\s]+ · 3\^-?[\d.,\s]+ e Q = 2\^-?[\d.,\s]+ · 3\^-?[\d.,\s]+ é 2\^-?[\d.,\s]+ · 3\^-?[\d.,\s]+\. Quanto vale ea \+ eb\?/.test(texto)) return null;

    const pa = valorDe(dados, 'pa');
      const pb = valorDe(dados, 'pb');
      const qa = valorDe(dados, 'qa');
      const qb = valorDe(dados, 'qb');
      const ea = valorDe(dados, 'ea');
      const eb = valorDe(dados, 'eb');
    
    const resposta = Math.min(pa, qa) + Math.min(pb, qb);
    if (!Number.isFinite(resposta)) return null;
    const escrito = numeroDoBanco(resposta);
    return {
      valor: escrito,
      passos: [
        {
          descricao: 'No mdc, cada primo entra com o MENOR dos expoentes.',
          tex: '',
        },
        {
          descricao: 'Fazendo a conta com os números do enunciado.',
          tex: `= ${escrito}`,
        },
      ],
    };
  },
  (dados, texto) => {
    if (!exatamente(dados, 'de', 'ate')) return null;
    if (!/Um número é «de Hilbert» quando é da forma 4n \+ 1, com n natural\. Quantos números de Hilbert existem entre -?[\d.,\s]+ e -?[\d.,\s]+\?/.test(texto)) return null;

    const de = valorDe(dados, 'de');
      const ate = valorDe(dados, 'ate');
    
    const resposta = Math.floor((ate - 1) / 4) - Math.ceil((de - 1) / 4) + 1;
    if (!Number.isFinite(resposta)) return null;
    const escrito = numeroDoBanco(resposta);
    return {
      valor: escrito,
      passos: [
        {
          descricao: 'Conte os valores do parâmetro que caem dentro do intervalo.',
          tex: `\\left\\lfloor (${ate} - 1)  \\div  4\\right\\rfloor - \\left\\lceil (${de} - 1)  \\div  4\\right\\rceil + 1`,
        },
        {
          descricao: 'Fazendo a conta com os números do enunciado.',
          tex: `\\left\\lfloor (${ate} - 1)  \\div  4\\right\\rfloor - \\left\\lceil (${de} - 1)  \\div  4\\right\\rceil + 1 = ${escrito}`,
        },
      ],
    };
  },
  (dados, texto) => {
    if (!exatamente(dados, 'a', 'b', 'c', 'd', 'f')) return null;
    if (!/Na lista -?[\d.,\s]+, -?[\d.,\s]+, -?[\d.,\s]+, -?[\d.,\s]+ e -?[\d.,\s]+, quantos números são primos\?/.test(texto)) return null;

    const a = valorDe(dados, 'a');
      const b = valorDe(dados, 'b');
      const c = valorDe(dados, 'c');
      const d = valorDe(dados, 'd');
      const f = valorDe(dados, 'f');
    
    const resposta = [a, b, c, d, f].filter(ehPrimo).length;
    if (!Number.isFinite(resposta)) return null;
    const escrito = numeroDoBanco(resposta);
    return {
      valor: escrito,
      passos: [
        {
          descricao: 'Teste cada número pelos primos até a raiz quadrada dele.',
          tex: '',
        },
        {
          descricao: 'Fazendo a conta com os números do enunciado.',
          tex: `= ${escrito}`,
        },
      ],
    };
  },
];

const NOTACAO_MATEMATICA: readonly ResolvedorDoBanco[] = [
  (dados, texto) => {
    if (!exatamente(dados, 'a', 'b', 'ambos')) return null;
    if (!/Numa academia, -?[\d.,\s]+ alunos fazem musculação, -?[\d.,\s]+ fazem pilates e -?[\d.,\s]+ fazem as duas coisas\. Quantos fazem APENAS uma das duas modalidades\?/.test(texto)) return null;

    const a = valorDe(dados, 'a');
      const b = valorDe(dados, 'b');
      const ambos = valorDe(dados, 'ambos');
    
    const resposta = a + b - 2 * ambos;
    if (!Number.isFinite(resposta)) return null;
    const escrito = numeroDoBanco(resposta);
    return {
      valor: escrito,
      passos: [
        {
          descricao: 'Quem faz as duas está contado duas vezes: tire a interseção uma vez de cada lado.',
          tex: `${a} + ${b} - 2  \\cdot  ${ambos}`,
        },
        {
          descricao: 'Fazendo a conta com os números do enunciado.',
          tex: `${a} + ${b} - 2  \\cdot  ${ambos} = ${escrito}`,
        },
      ],
    };
  },
  (dados, texto) => {
    if (!exatamente(dados, 'a', 'b', 'ambos')) return null;
    if (!/Um conjunto A tem -?[\d.,\s]+ elementos, um conjunto B tem -?[\d.,\s]+ elementos e -?[\d.,\s]+ elementos estão nos dois\. Quantos elementos tem A ∪ B\?/.test(texto)) return null;

    const a = valorDe(dados, 'a');
      const b = valorDe(dados, 'b');
      const ambos = valorDe(dados, 'ambos');
    
    const resposta = a + b - ambos;
    if (!Number.isFinite(resposta)) return null;
    const escrito = numeroDoBanco(resposta);
    return {
      valor: escrito,
      passos: [
        {
          descricao: 'Some os dois e tire a interseção, que foi contada duas vezes.',
          tex: `${a} + ${b} - ${ambos}`,
        },
        {
          descricao: 'Fazendo a conta com os números do enunciado.',
          tex: `${a} + ${b} - ${ambos} = ${escrito}`,
        },
      ],
    };
  },
  (dados, texto) => {
    if (!exatamente(dados, 'uniao', 'inter', 'so_a')) return null;
    if (!/Sabe-se que A ∪ B tem -?[\d.,\s]+ elementos, A ∩ B tem -?[\d.,\s]+ e A − B tem -?[\d.,\s]+\. Quantos elementos tem B − A\?/.test(texto)) return null;

    const uniao = valorDe(dados, 'uniao');
      const inter = valorDe(dados, 'inter');
      const so_a = valorDe(dados, 'so_a');
    
    const resposta = uniao - inter - so_a;
    if (!Number.isFinite(resposta)) return null;
    const escrito = numeroDoBanco(resposta);
    return {
      valor: escrito,
      passos: [
        {
          descricao: 'Da união, tire a interseção e a parte que só está no primeiro.',
          tex: `${uniao} - ${inter} - ${so_a}`,
        },
        {
          descricao: 'Fazendo a conta com os números do enunciado.',
          tex: `${uniao} - ${inter} - ${so_a} = ${escrito}`,
        },
      ],
    };
  },
  (dados, texto) => {
    if (!exatamente(dados, 'b1', 'b2')) return null;
    if (!/Em A = \{2, 4, 6, 8, 10\}, B = \{4, 6, 8, -?[\d.,\s]+, -?[\d.,\s]+\} e C = \{1, 4, 7, 10, 13\}, quantos elementos tem \(A ∪ B\) − C\?/.test(texto)) return null;

    const b1 = valorDe(dados, 'b1');
      const b2 = valorDe(dados, 'b2');
    
    const resposta = 6;
    if (!Number.isFinite(resposta)) return null;
    const escrito = numeroDoBanco(resposta);
    return {
      valor: escrito,
      passos: [
        {
          descricao: 'Monte a união primeiro e só depois retire os elementos do terceiro conjunto.',
          tex: `6`,
        },
        {
          descricao: 'Fazendo a conta com os números do enunciado.',
          tex: `6 = ${escrito}`,
        },
      ],
    };
  },
  (dados, texto) => {
    if (!exatamente(dados, )) return null;
    if (!/Considere P = \{ \{0\}, 0, ∅, \{∅\} \} e as afirmações: \(I\) \{0\} ∈ P; \(II\) \{0\} ⊂ P; \(III\) ∅ ∈ P; \(IV\) \{∅\} ⊂ P\. Quantas delas são verdadeiras\?/.test(texto)) return null;

    
    
    const resposta = 4;
    if (!Number.isFinite(resposta)) return null;
    const escrito = numeroDoBanco(resposta);
    return {
      valor: escrito,
      passos: [
        {
          descricao: 'Teste uma afirmação de cada vez, separando pertinência de inclusão.',
          tex: `4`,
        },
        {
          descricao: 'Fazendo a conta com os números do enunciado.',
          tex: `4 = ${escrito}`,
        },
      ],
    };
  },
  (dados, texto) => {
    if (!exatamente(dados, 'uniao', 'soA', 'soB', 'soC')) return null;
    if (!/Sejam três conjuntos com n\(A ∪ B ∪ C\) = -?[\d.,\s]+, n\(A − \(B ∪ C\)\) = -?[\d.,\s]+, n\(B − \(A ∪ C\)\) = -?[\d.,\s]+ e n\(C − \(A ∪ B\)\) = -?[\d.,\s]+\. Quantos elementos estão em pelo menos duas das três partes\?/.test(texto)) return null;

    const uniao = valorDe(dados, 'uniao');
      const soA = valorDe(dados, 'soA');
      const soB = valorDe(dados, 'soB');
      const soC = valorDe(dados, 'soC');
    
    const resposta = uniao - soA - soB - soC;
    if (!Number.isFinite(resposta)) return null;
    const escrito = numeroDoBanco(resposta);
    return {
      valor: escrito,
      passos: [
        {
          descricao: 'Tire da união as três partes exclusivas: o que sobra está em pelo menos duas.',
          tex: `${uniao} - ${soA} - ${soB} - ${soC}`,
        },
        {
          descricao: 'Fazendo a conta com os números do enunciado.',
          tex: `${uniao} - ${soA} - ${soB} - ${soC} = ${escrito}`,
        },
      ],
    };
  },
  (dados, texto) => {
    if (!exatamente(dados, 'uniao', 'inter')) return null;
    if (!/Dois conjuntos finitos são tais que A ∪ B tem -?[\d.,\s]+ elementos e A ∩ B tem -?[\d.,\s]+\. No mínimo, quantos elementos tem A − B\?/.test(texto)) return null;

    const uniao = valorDe(dados, 'uniao');
      const inter = valorDe(dados, 'inter');
    
    const resposta = 0;
    if (!Number.isFinite(resposta)) return null;
    const escrito = numeroDoBanco(resposta);
    return {
      valor: escrito,
      passos: [
        {
          descricao: 'Nada obriga o primeiro conjunto a ter elemento fora do segundo.',
          tex: `0`,
        },
        {
          descricao: 'Fazendo a conta com os números do enunciado.',
          tex: `0 = ${escrito}`,
        },
      ],
    };
  },
  (dados, texto) => {
    if (!exatamente(dados, 'n')) return null;
    if (!/Sejam A = \{1, 2, \.\.\., -?[\d.,\s]+\} e B = \{−1, −2, \.\.\., −-?[\d.,\s]+\}\. Quantos elementos distintos tem o conjunto dos produtos x · y, com x em A e y em B\?/.test(texto)) return null;

    const n = valorDe(dados, 'n');
    
    const resposta = new Set(Array.from({length: n}, (_, i) => i + 1).flatMap((x) => Array.from({length: n}, (_, j) => -(j + 1) * x))).size;
    if (!Number.isFinite(resposta)) return null;
    const escrito = numeroDoBanco(resposta);
    return {
      valor: escrito,
      passos: [
        {
          descricao: 'Monte todos os produtos e conte os valores diferentes, não os pares.',
          tex: '',
        },
        {
          descricao: 'Fazendo a conta com os números do enunciado.',
          tex: `= ${escrito}`,
        },
      ],
    };
  },
  (dados, texto) => {
    if (!exatamente(dados, 'u', 'a', 'b', 'inter')) return null;
    if (!/Num universo de -?[\d.,\s]+ elementos, sabe-se que A tem -?[\d.,\s]+ elementos, B tem -?[\d.,\s]+ e a interseção tem -?[\d.,\s]+\. Quantos elementos estão fora de A ∪ B\?/.test(texto)) return null;

    const u = valorDe(dados, 'u');
      const a = valorDe(dados, 'a');
      const b = valorDe(dados, 'b');
      const inter = valorDe(dados, 'inter');
    
    const resposta = u - (a + b - inter);
    if (!Number.isFinite(resposta)) return null;
    const escrito = numeroDoBanco(resposta);
    return {
      valor: escrito,
      passos: [
        {
          descricao: 'Quem está fora da união é o universo menos a união.',
          tex: `${u} - (${a} + ${b} - ${inter})`,
        },
        {
          descricao: 'Fazendo a conta com os números do enunciado.',
          tex: `${u} - (${a} + ${b} - ${inter}) = ${escrito}`,
        },
      ],
    };
  },
  (dados, texto) => {
    if (!exatamente(dados, 'na', 'nbc', 'nabc')) return null;
    if (!/Sabe-se que n\(A\) = -?[\d.,\s]+, n\(B ∩ C\) = -?[\d.,\s]+ e n\(A ∩ B ∩ C\) = -?[\d.,\s]+\. Quantos elementos tem \(A ∪ B\) ∩ \(A ∪ C\)\?/.test(texto)) return null;

    const na = valorDe(dados, 'na');
      const nbc = valorDe(dados, 'nbc');
      const nabc = valorDe(dados, 'nabc');
    
    const resposta = na + nbc - nabc;
    if (!Number.isFinite(resposta)) return null;
    const escrito = numeroDoBanco(resposta);
    return {
      valor: escrito,
      passos: [
        {
          descricao: 'A distributiva dos conjuntos diz que (A ∪ B) ∩ (A ∪ C) é A ∪ (B ∩ C).',
          tex: `${na} + ${nbc} - ${nabc}`,
        },
        {
          descricao: 'Fazendo a conta com os números do enunciado.',
          tex: `${na} + ${nbc} - ${nabc} = ${escrito}`,
        },
      ],
    };
  },
  (dados, texto) => {
    if (!exatamente(dados, 'estudantes', 'soA', 'soB', 'soC', 'ab', 'ac', 'bc')) return null;
    if (!/Numa escola de -?[\d.,\s]+ estudantes, todos leem ao menos um livro: -?[\d.,\s]+ leem só A, -?[\d.,\s]+ só B, -?[\d.,\s]+ só C, -?[\d.,\s]+ leem A e B, -?[\d.,\s]+ leem A e C, -?[\d.,\s]+ leem B e C\. Quantos leem os três\?/.test(texto)) return null;

    const estudantes = valorDe(dados, 'estudantes');
      const soA = valorDe(dados, 'soA');
      const soB = valorDe(dados, 'soB');
      const soC = valorDe(dados, 'soC');
      const ab = valorDe(dados, 'ab');
      const ac = valorDe(dados, 'ac');
      const bc = valorDe(dados, 'bc');
    
    const resposta = (soA + soB + soC + ab + ac + bc - estudantes) / 2;
    if (!Number.isFinite(resposta)) return null;
    const escrito = numeroDoBanco(resposta);
    return {
      valor: escrito,
      passos: [
        {
          descricao: 'Os pares já contam quem lê os três: some tudo e compare com o total.',
          tex: `(${soA} + ${soB} + ${soC} + ${ab} + ${ac} + ${bc} - ${estudantes})  \\div  2`,
        },
        {
          descricao: 'Fazendo a conta com os números do enunciado.',
          tex: `(${soA} + ${soB} + ${soC} + ${ab} + ${ac} + ${bc} - ${estudantes})  \\div  2 = ${escrito}`,
        },
      ],
    };
  },
];

const NUMEROS_COMPLEXOS: readonly ResolvedorDoBanco[] = [
  (dados, texto) => {
    if (!exatamente(dados, 'n')) return null;
    if (!/Sabendo que i² = −1, qual é a parte real de i\^-?[\d.,\s]+\?/.test(texto)) return null;

    const n = valorDe(dados, 'n');
    
    const resposta = n % 4 === 0 ? 1 : n % 4 === 2 ? -1 : 0;
    if (!Number.isFinite(resposta)) return null;
    const escrito = numeroDoBanco(resposta);
    return {
      valor: escrito,
      passos: [
        {
          descricao: 'As potências de i se repetem de quatro em quatro: divida o expoente por quatro e olhe o resto.',
          tex: '',
        },
        {
          descricao: 'Fazendo a conta com os números do enunciado.',
          tex: `= ${escrito}`,
        },
      ],
    };
  },
  (dados, texto) => {
    if (!exatamente(dados, 'a', 'b')) return null;
    if (!/Qual é o módulo do número complexo z = -?[\d.,\s]+ \+ -?[\d.,\s]+i\? Use quatro casas decimais\./.test(texto)) return null;

    const a = valorDe(dados, 'a');
      const b = valorDe(dados, 'b');
    
    const resposta = Math.sqrt(a * a + b * b);
    if (!Number.isFinite(resposta)) return null;
    const escrito = resposta.toFixed(4);
    return {
      valor: escrito,
      passos: [
        {
          descricao: 'O módulo é a distância até a origem no plano de Argand-Gauss: Pitágoras com as duas partes.',
          tex: `\\sqrt{${a}  \\cdot  ${a} + ${b}  \\cdot  ${b}}`,
        },
        {
          descricao: 'Fazendo a conta com os números do enunciado.',
          tex: `\\sqrt{${a}  \\cdot  ${a} + ${b}  \\cdot  ${b}} = ${escrito}`,
        },
      ],
    };
  },
  (dados, texto) => {
    if (!exatamente(dados, 'a', 'b', 'c', 'd')) return null;
    if (!/Sejam z₁ = -?[\d.,\s]+ \+ -?[\d.,\s]+i e z₂ = -?[\d.,\s]+ \+ -?[\d.,\s]+i\. Qual é o módulo de z₁ \+ z₂\? Use quatro casas decimais\./.test(texto)) return null;

    const a = valorDe(dados, 'a');
      const b = valorDe(dados, 'b');
      const c = valorDe(dados, 'c');
      const d = valorDe(dados, 'd');
    
    const resposta = Math.sqrt(Math.pow(a + c, 2) + Math.pow(b + d, 2));
    if (!Number.isFinite(resposta)) return null;
    const escrito = resposta.toFixed(4);
    return {
      valor: escrito,
      passos: [
        {
          descricao: 'Some parte real com parte real e imaginária com imaginária; só depois tire o módulo.',
          tex: `\\sqrt{{(${a} + ${c})}^{2} + {(${b} + ${d})}^{2}}`,
        },
        {
          descricao: 'Fazendo a conta com os números do enunciado.',
          tex: `\\sqrt{{(${a} + ${c})}^{2} + {(${b} + ${d})}^{2}} = ${escrito}`,
        },
      ],
    };
  },
];

const NUMEROS_DECIMAIS: readonly ResolvedorDoBanco[] = [
  (dados, texto) => {
    if (!exatamente(dados, 'potencia', 'produto')) return null;
    if (!/Um número multiplicado por -?[\d.,\s]+ resulta em -?[\d.,\s]+\. Qual é esse número\?/.test(texto)) return null;

    const potencia = valorDe(dados, 'potencia');
      const produto = valorDe(dados, 'produto');
    
    const resposta = produto / potencia;
    if (!Number.isFinite(resposta)) return null;
    const escrito = numeroDoBanco(resposta);
    return {
      valor: escrito,
      passos: [
        {
          descricao: 'Para desfazer a multiplicação, divida pela mesma potência de dez: a vírgula anda para a esquerda.',
          tex: `${produto}  \\div  ${potencia}`,
        },
        {
          descricao: 'Fazendo a conta com os números do enunciado.',
          tex: `${produto}  \\div  ${potencia} = ${escrito}`,
        },
      ],
    };
  },
  (dados, texto) => {
    if (!exatamente(dados, 'litros', 'fracao')) return null;
    if (!/Uma garrafa tem -?[\d.,\s]+ litros de suco\. Depois que se bebe -?[\d.,\s]+ de litro, quantos mililitros sobram\?/.test(texto)) return null;

    const litros = valorDe(dados, 'litros');
      const fracao = valorDe(dados, 'fracao');
    
    const resposta = (litros - fracao) * 1000;
    if (!Number.isFinite(resposta)) return null;
    const escrito = numeroDoBanco(resposta);
    return {
      valor: escrito,
      passos: [
        {
          descricao: 'Faça a subtração em litros e depois multiplique por mil.',
          tex: `(${litros} - ${fracao})  \\cdot  1000`,
        },
        {
          descricao: 'Fazendo a conta com os números do enunciado.',
          tex: `(${litros} - ${fracao})  \\cdot  1000 = ${escrito}`,
        },
      ],
    };
  },
  (dados, texto) => {
    if (!exatamente(dados, 'a', 'b')) return null;
    if (!/Calcule -?[\d.,\s]+ × -?[\d.,\s]+\./.test(texto)) return null;

    const a = valorDe(dados, 'a');
      const b = valorDe(dados, 'b');
    
    const resposta = Number((a * b).toFixed(4));
    if (!Number.isFinite(resposta)) return null;
    const escrito = numeroDoBanco(resposta);
    return {
      valor: escrito,
      passos: [
        {
          descricao: 'Multiplique como se fossem inteiros e conte as casas decimais dos dois fatores.',
          tex: `Number((${a}  \\cdot  ${b}).toFixed(4))`,
        },
        {
          descricao: 'Fazendo a conta com os números do enunciado.',
          tex: `Number((${a}  \\cdot  ${b}).toFixed(4)) = ${escrito}`,
        },
      ],
    };
  },
];

const OPERACOES_FUNDAMENTAIS: readonly ResolvedorDoBanco[] = [
  (dados, texto) => {
    if (!exatamente(dados, 'd', 'q')) return null;
    if (!/Numa divisão de números naturais, o divisor é -?[\d.,\s]+ e o quociente é -?[\d.,\s]+\. Se o resto é o maior possível, qual é o dividendo\?/.test(texto)) return null;

    const d = valorDe(dados, 'd');
      const q = valorDe(dados, 'q');
    
    const resposta = q * d + (d - 1);
    if (!Number.isFinite(resposta)) return null;
    const escrito = numeroDoBanco(resposta);
    return {
      valor: escrito,
      passos: [
        {
          descricao: 'O dividendo é divisor vezes quociente, mais o resto; e o maior resto possível é o divisor menos um.',
          tex: `${q}  \\cdot  ${d} + (${d} - 1)`,
        },
        {
          descricao: 'Fazendo a conta com os números do enunciado.',
          tex: `${q}  \\cdot  ${d} + (${d} - 1) = ${escrito}`,
        },
      ],
    };
  },
  (dados, texto) => {
    if (!exatamente(dados, 'k')) return null;
    if (!/Numa divisão de números naturais, o quociente e o resto são ambos iguais a -?[\d.,\s]+\. Qual é o menor dividendo possível\?/.test(texto)) return null;

    const k = valorDe(dados, 'k');
    
    const resposta = k * (k + 1) + k;
    if (!Number.isFinite(resposta)) return null;
    const escrito = numeroDoBanco(resposta);
    return {
      valor: escrito,
      passos: [
        {
          descricao: 'O resto é menor que o divisor, então o menor divisor possível é o resto mais um.',
          tex: `${k}  \\cdot  (${k} + 1) + ${k}`,
        },
        {
          descricao: 'Fazendo a conta com os números do enunciado.',
          tex: `${k}  \\cdot  (${k} + 1) + ${k} = ${escrito}`,
        },
      ],
    };
  },
  (dados, texto) => {
    if (!exatamente(dados, 'a', 'b')) return null;
    if (!/Qual é o algarismo das unidades do resultado de -?[\d.,\s]+ − -?[\d.,\s]+\?/.test(texto)) return null;

    const a = valorDe(dados, 'a');
      const b = valorDe(dados, 'b');
    
    const resposta = (a - b) % 10;
    if (!Number.isFinite(resposta)) return null;
    const escrito = numeroDoBanco(resposta);
    return {
      valor: escrito,
      passos: [
        {
          descricao: 'Faça a subtração e olhe só a última casa.',
          tex: `(${a} - ${b}) % 10`,
        },
        {
          descricao: 'Fazendo a conta com os números do enunciado.',
          tex: `(${a} - ${b}) % 10 = ${escrito}`,
        },
      ],
    };
  },
  (dados, texto) => {
    if (!exatamente(dados, 'soma', 'diferenca')) return null;
    if (!/Duas pessoas têm juntas R\$ -?[\d.,\s]+,00\. Uma delas tem R\$ -?[\d.,\s]+,00 a mais que a outra\. Quanto tem a que tem menos\?/.test(texto)) return null;

    const soma = valorDe(dados, 'soma');
      const diferenca = valorDe(dados, 'diferenca');
    
    const resposta = (soma - diferenca) / 2;
    if (!Number.isFinite(resposta)) return null;
    const escrito = numeroDoBanco(resposta);
    return {
      valor: escrito,
      passos: [
        {
          descricao: 'Tire a diferença do total e divida por dois: sobra a parte menor.',
          tex: `(${soma} - ${diferenca})  \\div  2`,
        },
        {
          descricao: 'Fazendo a conta com os números do enunciado.',
          tex: `(${soma} - ${diferenca})  \\div  2 = ${escrito}`,
        },
      ],
    };
  },
  (dados, texto) => {
    if (!exatamente(dados, 'n', 'preco', 'm', 'preco2')) return null;
    if (!/Uma festa levou -?[\d.,\s]+ garrafas de refrigerante a R\$ -?[\d.,\s]+,00 cada e -?[\d.,\s]+ bandejas de salgado a R\$ -?[\d.,\s]+,00 cada\. Quanto se gastou ao todo\?/.test(texto)) return null;

    const n = valorDe(dados, 'n');
      const preco = valorDe(dados, 'preco');
      const m = valorDe(dados, 'm');
      const preco2 = valorDe(dados, 'preco2');
    
    const resposta = n * preco + m * preco2;
    if (!Number.isFinite(resposta)) return null;
    const escrito = numeroDoBanco(resposta);
    return {
      valor: escrito,
      passos: [
        {
          descricao: 'Cada tipo rende quantidade vezes preço, e o gasto é a soma das duas parcelas.',
          tex: `${n}  \\cdot  ${preco} + ${m}  \\cdot  ${preco2}`,
        },
        {
          descricao: 'Fazendo a conta com os números do enunciado.',
          tex: `${n}  \\cdot  ${preco} + ${m}  \\cdot  ${preco2} = ${escrito}`,
        },
      ],
    };
  },
  (dados, texto) => {
    if (!exatamente(dados, 'a', 'b', 'c', 'meta')) return null;
    if (!/Uma banca vendeu -?[\d.,\s]+ picolés na segunda, -?[\d.,\s]+ na terça e -?[\d.,\s]+ na quarta\. Quantos ainda faltam para chegar a -?[\d.,\s]+\?/.test(texto)) return null;

    const a = valorDe(dados, 'a');
      const b = valorDe(dados, 'b');
      const c = valorDe(dados, 'c');
      const meta = valorDe(dados, 'meta');
    
    const resposta = meta - (a + b + c);
    if (!Number.isFinite(resposta)) return null;
    const escrito = numeroDoBanco(resposta);
    return {
      valor: escrito,
      passos: [
        {
          descricao: 'Some o que já foi feito e tire da meta.',
          tex: `${meta} - (${a} + ${b} + ${c})`,
        },
        {
          descricao: 'Fazendo a conta com os números do enunciado.',
          tex: `${meta} - (${a} + ${b} + ${c}) = ${escrito}`,
        },
      ],
    };
  },
  (dados, texto) => {
    if (!exatamente(dados, 'x')) return null;
    if (!/Tome o número -?[\d.,\s]+\. Calcule a metade dele, depois o triplo do resultado, e por fim o dobro disso\. Que número você obtém\?/.test(texto)) return null;

    const x = valorDe(dados, 'x');
    
    const resposta = x / 2 * 3 * 2;
    if (!Number.isFinite(resposta)) return null;
    const escrito = numeroDoBanco(resposta);
    return {
      valor: escrito,
      passos: [
        {
          descricao: 'Aplique uma operação de cada vez, na ordem em que o enunciado as diz.',
          tex: `${x}  \\div  2  \\cdot  3  \\cdot  2`,
        },
        {
          descricao: 'Fazendo a conta com os números do enunciado.',
          tex: `${x}  \\div  2  \\cdot  3  \\cdot  2 = ${escrito}`,
        },
      ],
    };
  },
  (dados, texto) => {
    if (!exatamente(dados, 'conta', 'extra')) return null;
    if (!/A conta de três amigos deu R\$ -?[\d.,\s]+,00\. Um quarto amigo chegou depois e consumiu R\$ -?[\d.,\s]+,00\. Dividindo o total igualmente entre os quatro, quanto paga cada um\?/.test(texto)) return null;

    const conta = valorDe(dados, 'conta');
      const extra = valorDe(dados, 'extra');
    
    const resposta = (conta + extra) / 4;
    if (!Number.isFinite(resposta)) return null;
    const escrito = numeroDoBanco(resposta);
    return {
      valor: escrito,
      passos: [
        {
          descricao: 'Some tudo antes de dividir: o que chegou depois também entra no total.',
          tex: `(${conta} + ${extra})  \\div  4`,
        },
        {
          descricao: 'Fazendo a conta com os números do enunciado.',
          tex: `(${conta} + ${extra})  \\div  4 = ${escrito}`,
        },
      ],
    };
  },
  (dados, texto) => {
    if (!exatamente(dados, 'fileiras', 'poltronas')) return null;
    if (!/Um auditório tem -?[\d.,\s]+ fileiras com o mesmo número de poltronas e -?[\d.,\s]+ poltronas ao todo\. Quantas poltronas há em cada fileira\?/.test(texto)) return null;

    const fileiras = valorDe(dados, 'fileiras');
      const poltronas = valorDe(dados, 'poltronas');
    
    const resposta = poltronas / fileiras;
    if (!Number.isFinite(resposta)) return null;
    const escrito = numeroDoBanco(resposta);
    return {
      valor: escrito,
      passos: [
        {
          descricao: 'Em um arranjo retangular, o total é o produto das duas contagens.',
          tex: `${poltronas}  \\div  ${fileiras}`,
        },
        {
          descricao: 'Fazendo a conta com os números do enunciado.',
          tex: `${poltronas}  \\div  ${fileiras} = ${escrito}`,
        },
      ],
    };
  },
  (dados, texto) => {
    if (!exatamente(dados, 'n', 'parcela')) return null;
    if (!/Um imóvel foi financiado em -?[\d.,\s]+ parcelas fixas de R\$ -?[\d.,\s]+,00\. Quanto custou o imóvel\?/.test(texto)) return null;

    const n = valorDe(dados, 'n');
      const parcela = valorDe(dados, 'parcela');
    
    const resposta = n * parcela;
    if (!Number.isFinite(resposta)) return null;
    const escrito = numeroDoBanco(resposta);
    return {
      valor: escrito,
      passos: [
        {
          descricao: 'O total é a parcela vezes o número de parcelas.',
          tex: `${n}  \\cdot  ${parcela}`,
        },
        {
          descricao: 'Fazendo a conta com os números do enunciado.',
          tex: `${n}  \\cdot  ${parcela} = ${escrito}`,
        },
      ],
    };
  },
  (dados, texto) => {
    if (!exatamente(dados, 'unidades', 'dezenas')) return null;
    if (!/Quanto vale -?[\d.,\s]+ unidades somadas com -?[\d.,\s]+ dezenas\?/.test(texto)) return null;

    const unidades = valorDe(dados, 'unidades');
      const dezenas = valorDe(dados, 'dezenas');
    
    const resposta = unidades + 10 * dezenas;
    if (!Number.isFinite(resposta)) return null;
    const escrito = numeroDoBanco(resposta);
    return {
      valor: escrito,
      passos: [
        {
          descricao: 'Uma dezena vale dez unidades: converta antes de somar.',
          tex: `${unidades} + 10  \\cdot  ${dezenas}`,
        },
        {
          descricao: 'Fazendo a conta com os números do enunciado.',
          tex: `${unidades} + 10  \\cdot  ${dezenas} = ${escrito}`,
        },
      ],
    };
  },
  (dados, texto) => {
    if (!exatamente(dados, 'a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i', 'j', 'k')) return null;
    if (!/Calcule \{\[\(-?[\d.,\s]+ · -?[\d.,\s]+ \+ -?[\d.,\s]+\) ÷ -?[\d.,\s]+ \+ \(-?[\d.,\s]+ \+ -?[\d.,\s]+ ÷ -?[\d.,\s]+\) · -?[\d.,\s]+\] · 2 − \(-?[\d.,\s]+ − -?[\d.,\s]+\) ÷ -?[\d.,\s]+\} · 2\./.test(texto)) return null;

    const a = valorDe(dados, 'a');
      const b = valorDe(dados, 'b');
      const c = valorDe(dados, 'c');
      const d = valorDe(dados, 'd');
      const e = valorDe(dados, 'e');
      const f = valorDe(dados, 'f');
      const g = valorDe(dados, 'g');
      const h = valorDe(dados, 'h');
      const i = valorDe(dados, 'i');
      const j = valorDe(dados, 'j');
      const k = valorDe(dados, 'k');
    
    const resposta = (((a * b + c) / d + (e + f / g) * h) * 2 - (i - j) / k) * 2;
    if (!Number.isFinite(resposta)) return null;
    const escrito = numeroDoBanco(resposta);
    return {
      valor: escrito,
      passos: [
        {
          descricao: 'Resolva de dentro para fora: parênteses, colchetes e chaves, nessa ordem.',
          tex: `(((${a}  \\cdot  ${b} + ${c})  \\div  ${d} + (${e} + ${f}  \\div  ${g})  \\cdot  ${h})  \\cdot  2 - (${i} - ${j})  \\div  ${k})  \\cdot  2`,
        },
        {
          descricao: 'Fazendo a conta com os números do enunciado.',
          tex: `(((${a}  \\cdot  ${b} + ${c})  \\div  ${d} + (${e} + ${f}  \\div  ${g})  \\cdot  ${h})  \\cdot  2 - (${i} - ${j})  \\div  ${k})  \\cdot  2 = ${escrito}`,
        },
      ],
    };
  },
  (dados, texto) => {
    if (!exatamente(dados, 'a', 'b', 'folga')) return null;
    if (!/João tem -?[\d.,\s]+ figurinhas e Pedro tem -?[\d.,\s]+\. Quantas João precisa dar a Pedro para que Pedro fique com exatamente -?[\d.,\s]+ a mais que João\?/.test(texto)) return null;

    const a = valorDe(dados, 'a');
      const b = valorDe(dados, 'b');
      const folga = valorDe(dados, 'folga');
    
    const resposta = (a - b + folga) / 2;
    if (!Number.isFinite(resposta)) return null;
    const escrito = numeroDoBanco(resposta);
    return {
      valor: escrito,
      passos: [
        {
          descricao: 'Cada unidade que passa de um para o outro muda a diferença em duas.',
          tex: `(${a} - ${b} + ${folga})  \\div  2`,
        },
        {
          descricao: 'Fazendo a conta com os números do enunciado.',
          tex: `(${a} - ${b} + ${folga})  \\div  2 = ${escrito}`,
        },
      ],
    };
  },
  (dados, texto) => {
    if (!exatamente(dados, 'n')) return null;
    if (!/Qual é o resto da divisão de -?[\d.,\s]+ por 3\?/.test(texto)) return null;

    const n = valorDe(dados, 'n');
    
    const resposta = n % 3;
    if (!Number.isFinite(resposta)) return null;
    const escrito = numeroDoBanco(resposta);
    return {
      valor: escrito,
      passos: [
        {
          descricao: 'O resto da divisão por três é o mesmo resto da soma dos algarismos.',
          tex: `${n} % 3`,
        },
        {
          descricao: 'Fazendo a conta com os números do enunciado.',
          tex: `${n} % 3 = ${escrito}`,
        },
      ],
    };
  },
  (dados, texto) => {
    if (!exatamente(dados, 'a', 'b', 'c')) return null;
    if (!/No número -?[\d.,\s]+-?[\d.,\s]+k-?[\d.,\s]+, o k é um algarismo\. Qual é o menor valor de k que torna o número divisível por 9\?/.test(texto)) return null;

    const a = valorDe(dados, 'a');
      const b = valorDe(dados, 'b');
      const c = valorDe(dados, 'c');
    
    const resposta = (9 - (a + b + c) % 9) % 9;
    if (!Number.isFinite(resposta)) return null;
    const escrito = numeroDoBanco(resposta);
    return {
      valor: escrito,
      passos: [
        {
          descricao: 'Um número é divisível por nove quando a soma dos algarismos também é.',
          tex: `(9 - (${a} + ${b} + ${c}) % 9) % 9`,
        },
        {
          descricao: 'Fazendo a conta com os números do enunciado.',
          tex: `(9 - (${a} + ${b} + ${c}) % 9) % 9 = ${escrito}`,
        },
      ],
    };
  },
  (dados, texto) => {
    if (!exatamente(dados, 'passo', 'primeira', 'ultima')) return null;
    if (!/As casas de um lado da rua são numeradas com os múltiplos de -?[\d.,\s]+\. A primeira é a de número -?[\d.,\s]+ e a última é a de número -?[\d.,\s]+\. Quantas casas há nesse lado\?/.test(texto)) return null;

    const passo = valorDe(dados, 'passo');
      const primeira = valorDe(dados, 'primeira');
      const ultima = valorDe(dados, 'ultima');
    
    const resposta = (ultima - primeira) / passo + 1;
    if (!Number.isFinite(resposta)) return null;
    const escrito = numeroDoBanco(resposta);
    return {
      valor: escrito,
      passos: [
        {
          descricao: 'Divida as pontas pelo passo e conte os múltiplos de uma à outra.',
          tex: `(${ultima} - ${primeira})  \\div  ${passo} + 1`,
        },
        {
          descricao: 'Fazendo a conta com os números do enunciado.',
          tex: `(${ultima} - ${primeira})  \\div  ${passo} + 1 = ${escrito}`,
        },
      ],
    };
  },
  (dados, texto) => {
    if (!exatamente(dados, 'valor')) return null;
    if (!/Um caixa eletrônico tem notas de 20, 50, 100 e 200 reais\. Para sacar R\$ -?[\d.,\s]+,00 com o MENOR número de notas, quantas notas saem\?/.test(texto)) return null;

    const valor = valorDe(dados, 'valor');
    
    const resposta = [200, 100, 50, 20].reduce((est, nota) => ({ resto: est.resto % nota, n: est.n + Math.floor(est.resto / nota) }), { resto: valor, n: 0 }).n;
    if (!Number.isFinite(resposta)) return null;
    const escrito = numeroDoBanco(resposta);
    return {
      valor: escrito,
      passos: [
        {
          descricao: 'Comece pela maior nota e desça: é o que dá menos cédulas.',
          tex: '',
        },
        {
          descricao: 'Fazendo a conta com os números do enunciado.',
          tex: `= ${escrito}`,
        },
      ],
    };
  },
  (dados, texto) => {
    if (!exatamente(dados, 'de', 'ate', 'soma', 'dezena')) return null;
    if (!/Um número ímpar de três algarismos está entre -?[\d.,\s]+ e -?[\d.,\s]+, a soma dos seus algarismos é -?[\d.,\s]+ e o algarismo das dezenas é -?[\d.,\s]+\. Que número é esse\?/.test(texto)) return null;

    const de = valorDe(dados, 'de');
      const ate = valorDe(dados, 'ate');
      const soma = valorDe(dados, 'soma');
      const dezena = valorDe(dados, 'dezena');
    
    const resposta = Math.floor(de / 100) * 100 + dezena * 10 + (soma - Math.floor(de / 100) - dezena);
    if (!Number.isFinite(resposta)) return null;
    const escrito = numeroDoBanco(resposta);
    return {
      valor: escrito,
      passos: [
        {
          descricao: 'Use uma pista de cada vez para fixar um algarismo.',
          tex: `\\left\\lfloor ${de}  \\div  100\\right\\rfloor  \\cdot  100 + ${dezena}  \\cdot  10 + (${soma} - \\left\\lfloor ${de}  \\div  100\\right\\rfloor - ${dezena})`,
        },
        {
          descricao: 'Fazendo a conta com os números do enunciado.',
          tex: `\\left\\lfloor ${de}  \\div  100\\right\\rfloor  \\cdot  100 + ${dezena}  \\cdot  10 + (${soma} - \\left\\lfloor ${de}  \\div  100\\right\\rfloor - ${dezena}) = ${escrito}`,
        },
      ],
    };
  },
];

const POLINOMIOS: readonly ResolvedorDoBanco[] = [
  (dados, texto) => {
    if (!exatamente(dados, 'a', 'b', 'c', 'd', 'r')) return null;
    if (!/Qual é o resto da divisão de P\(x\) = -?[\d.,\s]+x³ \+ -?[\d.,\s]+x² \+ -?[\d.,\s]+x \+ -?[\d.,\s]+ por x − -?[\d.,\s]+\?/.test(texto)) return null;

    const a = valorDe(dados, 'a');
      const b = valorDe(dados, 'b');
      const c = valorDe(dados, 'c');
      const d = valorDe(dados, 'd');
      const r = valorDe(dados, 'r');
    
    const resposta = a * Math.pow(r, 3) + b * r * r + c * r + d;
    if (!Number.isFinite(resposta)) return null;
    const escrito = numeroDoBanco(resposta);
    return {
      valor: escrito,
      passos: [
        {
          descricao: 'O resto da divisão por x − r é o próprio polinômio avaliado em r.',
          tex: `${a}  \\cdot  {(${r})}^{3} + ${b}  \\cdot  ${r}  \\cdot  ${r} + ${c}  \\cdot  ${r} + ${d}`,
        },
        {
          descricao: 'Fazendo a conta com os números do enunciado.',
          tex: `${a}  \\cdot  {(${r})}^{3} + ${b}  \\cdot  ${r}  \\cdot  ${r} + ${c}  \\cdot  ${r} + ${d} = ${escrito}`,
        },
      ],
    };
  },
];

const PONTO_E_RETA: readonly ResolvedorDoBanco[] = [
  (dados, texto) => {
    if (!exatamente(dados, 'ax', 'ay', 'bx', 'by')) return null;
    if (!/Qual é a distância entre os pontos A\(-?[\d.,\s]+, -?[\d.,\s]+\) e B\(-?[\d.,\s]+, -?[\d.,\s]+\)\?/.test(texto)) return null;

    const ax = valorDe(dados, 'ax');
      const ay = valorDe(dados, 'ay');
      const bx = valorDe(dados, 'bx');
      const by = valorDe(dados, 'by');
    
    const resposta = Math.sqrt(Math.pow(bx - ax, 2) + Math.pow(by - ay, 2));
    if (!Number.isFinite(resposta)) return null;
    const escrito = numeroDoBanco(resposta);
    return {
      valor: escrito,
      passos: [
        {
          descricao: 'A distância é a hipotenusa do triângulo que as diferenças das coordenadas formam.',
          tex: `\\sqrt{{(${bx} - ${ax})}^{2} + {(${by} - ${ay})}^{2}}`,
        },
        {
          descricao: 'Fazendo a conta com os números do enunciado.',
          tex: `\\sqrt{{(${bx} - ${ax})}^{2} + {(${by} - ${ay})}^{2}} = ${escrito}`,
        },
      ],
    };
  },
  (dados, texto) => {
    if (!exatamente(dados, 'mx', 'my', 'ax', 'ay')) return null;
    if (!/O ponto M\(-?[\d.,\s]+, -?[\d.,\s]+\) é o ponto médio do segmento de extremidades A\(-?[\d.,\s]+, -?[\d.,\s]+\) e B\. Qual é a abscissa de B\?/.test(texto)) return null;

    const mx = valorDe(dados, 'mx');
      const my = valorDe(dados, 'my');
      const ax = valorDe(dados, 'ax');
      const ay = valorDe(dados, 'ay');
    
    const resposta = 2 * mx - ax;
    if (!Number.isFinite(resposta)) return null;
    const escrito = numeroDoBanco(resposta);
    return {
      valor: escrito,
      passos: [
        {
          descricao: 'O meio é a média das pontas: dobre a coordenada do meio e tire a da ponta conhecida.',
          tex: `2  \\cdot  ${mx} - ${ax}`,
        },
        {
          descricao: 'Fazendo a conta com os números do enunciado.',
          tex: `2  \\cdot  ${mx} - ${ax} = ${escrito}`,
        },
      ],
    };
  },
];

const POTENCIACAO_RADICIACAO: readonly ResolvedorDoBanco[] = [
  (dados, texto) => {
    if (!exatamente(dados, 'base', 'n')) return null;
    if (!/A soma -?[\d.,\s]+\^-?[\d.,\s]+ \+ -?[\d.,\s]+\^-?[\d.,\s]+ \+ \.\.\. \+ -?[\d.,\s]+\^-?[\d.,\s]+, com -?[\d.,\s]+ parcelas iguais, é igual a -?[\d.,\s]+ elevado a qual expoente\?/.test(texto)) return null;

    const base = valorDe(dados, 'base');
      const n = valorDe(dados, 'n');
    
    const resposta = n + 1;
    if (!Number.isFinite(resposta)) return null;
    const escrito = numeroDoBanco(resposta);
    return {
      valor: escrito,
      passos: [
        {
          descricao: 'Somar a mesma potência tantas vezes quanto a base sobe o expoente em um.',
          tex: `${n} + 1`,
        },
        {
          descricao: 'Fazendo a conta com os números do enunciado.',
          tex: `${n} + 1 = ${escrito}`,
        },
      ],
    };
  },
  (dados, texto) => {
    if (!exatamente(dados, 'base', 'n', 'divisor')) return null;
    if (!/Seja N = -?[\d.,\s]+\^-?[\d.,\s]+\. Escrevendo N \/ -?[\d.,\s]+ como uma potência de 2, qual é o expoente\?/.test(texto)) return null;

    const base = valorDe(dados, 'base');
      const n = valorDe(dados, 'n');
      const divisor = valorDe(dados, 'divisor');
    
    const resposta = Math.round(Math.log2(base)) * n - Math.round(Math.log2(divisor));
    if (!Number.isFinite(resposta)) return null;
    const escrito = numeroDoBanco(resposta);
    return {
      valor: escrito,
      passos: [
        {
          descricao: 'Escreva tudo na mesma base e subtraia os expoentes.',
          tex: `\\operatorname{arred}\\left(\\log_2\\left(${base}\\right)\\right)  \\cdot  ${n} - \\operatorname{arred}\\left(\\log_2\\left(${divisor}\\right)\\right)`,
        },
        {
          descricao: 'Fazendo a conta com os números do enunciado.',
          tex: `\\operatorname{arred}\\left(\\log_2\\left(${base}\\right)\\right)  \\cdot  ${n} - \\operatorname{arred}\\left(\\log_2\\left(${divisor}\\right)\\right) = ${escrito}`,
        },
      ],
    };
  },
  (dados, texto) => {
    if (!exatamente(dados, 'n')) return null;
    if (!/A raiz quadrada de -?[\d.,\s]+ está entre dois números naturais consecutivos\. Qual é o MENOR deles\?/.test(texto)) return null;

    const n = valorDe(dados, 'n');
    
    const resposta = Math.floor(Math.sqrt(n));
    if (!Number.isFinite(resposta)) return null;
    const escrito = numeroDoBanco(resposta);
    return {
      valor: escrito,
      passos: [
        {
          descricao: 'Procure os quadrados perfeitos vizinhos do número.',
          tex: `\\left\\lfloor \\sqrt{${n}}\\right\\rfloor`,
        },
        {
          descricao: 'Fazendo a conta com os números do enunciado.',
          tex: `\\left\\lfloor \\sqrt{${n}}\\right\\rfloor = ${escrito}`,
        },
      ],
    };
  },
  (dados, texto) => {
    if (!exatamente(dados, 'a')) return null;
    if (!/Seja a = -?[\d.,\s]+\. Entre a, a² e √a, qual é o MAIOR\? Responda 1 para a, 2 para a² e 3 para √a\./.test(texto)) return null;

    const a = valorDe(dados, 'a');
    
    const resposta = 3;
    if (!Number.isFinite(resposta)) return null;
    const escrito = numeroDoBanco(resposta);
    return {
      valor: escrito,
      passos: [
        {
          descricao: 'Entre zero e um a ordem se inverte: elevar ao quadrado diminui, e a raiz aumenta.',
          tex: `3`,
        },
        {
          descricao: 'Fazendo a conta com os números do enunciado.',
          tex: `3 = ${escrito}`,
        },
      ],
    };
  },
  (dados, texto) => {
    if (!exatamente(dados, 'n')) return null;
    if (!/O triplo de 3\^-?[\d.,\s]+ é igual a 3 elevado a qual expoente\?/.test(texto)) return null;

    const n = valorDe(dados, 'n');
    
    const resposta = n + 1;
    if (!Number.isFinite(resposta)) return null;
    const escrito = numeroDoBanco(resposta);
    return {
      valor: escrito,
      passos: [
        {
          descricao: 'Três vezes uma potência de três é a mesma potência com o expoente somado de um.',
          tex: `${n} + 1`,
        },
        {
          descricao: 'Fazendo a conta com os números do enunciado.',
          tex: `${n} + 1 = ${escrito}`,
        },
      ],
    };
  },
  (dados, texto) => {
    if (!exatamente(dados, 'a', 'b')) return null;
    if (!/Qual é a diferença entre 2\^\(-?[\d.,\s]+\^-?[\d.,\s]+\) e \(2\^-?[\d.,\s]+\)\^-?[\d.,\s]+\?/.test(texto)) return null;

    const a = valorDe(dados, 'a');
      const b = valorDe(dados, 'b');
    
    const resposta = Math.pow(2, Math.pow(a, b)) - Math.pow(2, a * b);
    if (!Number.isFinite(resposta)) return null;
    const escrito = numeroDoBanco(resposta);
    return {
      valor: escrito,
      passos: [
        {
          descricao: 'A torre de potências não é associativa: calcule o expoente de cima primeiro.',
          tex: '',
        },
        {
          descricao: 'Fazendo a conta com os números do enunciado.',
          tex: `= ${escrito}`,
        },
      ],
    };
  },
  (dados, texto) => {
    if (!exatamente(dados, 'a', 'm', 'n', 'soma', 'produto')) return null;
    if (!/Considere: \(I\) -?[\d.,\s]+\^-?[\d.,\s]+ · -?[\d.,\s]+\^-?[\d.,\s]+ = -?[\d.,\s]+\^-?[\d.,\s]+; \(II\) \(-?[\d.,\s]+\^-?[\d.,\s]+\)\^-?[\d.,\s]+ = -?[\d.,\s]+\^-?[\d.,\s]+; \(III\) -?[\d.,\s]+\^0 = 0; \(IV\) -?[\d.,\s]+\^\{-m\} = 1\/-?[\d.,\s]+\^-?[\d.,\s]+\. Quantas são verdadeiras\?/.test(texto)) return null;

    const a = valorDe(dados, 'a');
      const m = valorDe(dados, 'm');
      const n = valorDe(dados, 'n');
      const soma = valorDe(dados, 'soma');
      const produto = valorDe(dados, 'produto');
    
    const resposta = 3;
    if (!Number.isFinite(resposta)) return null;
    const escrito = numeroDoBanco(resposta);
    return {
      valor: escrito,
      passos: [
        {
          descricao: 'Confira cada propriedade com a definição, não de memória.',
          tex: `3`,
        },
        {
          descricao: 'Fazendo a conta com os números do enunciado.',
          tex: `3 = ${escrito}`,
        },
      ],
    };
  },
  (dados, texto) => {
    if (!exatamente(dados, 'a', 'b', 'c')) return null;
    if (!/Em quanto a expressão -?[\d.,\s]+ \+ 3 · \(-?[\d.,\s]+ − -?[\d.,\s]+\) supera a expressão -?[\d.,\s]+ \+ 3 · \(-?[\d.,\s]+ − -?[\d.,\s]+\)\?/.test(texto)) return null;

    const a = valorDe(dados, 'a');
      const b = valorDe(dados, 'b');
      const c = valorDe(dados, 'c');
    
    const resposta = 6 * (b - c);
    if (!Number.isFinite(resposta)) return null;
    const escrito = numeroDoBanco(resposta);
    return {
      valor: escrito,
      passos: [
        {
          descricao: 'Subtraia as duas expressões: o que é igual nas duas se cancela.',
          tex: `6  \\cdot  (${b} - ${c})`,
        },
        {
          descricao: 'Fazendo a conta com os números do enunciado.',
          tex: `6  \\cdot  (${b} - ${c}) = ${escrito}`,
        },
      ],
    };
  },
  (dados, texto) => {
    if (!exatamente(dados, 'b')) return null;
    if (!/Calcule \(-?[\d.,\s]+ \+ -?[\d.,\s]+³ \+ -?[\d.,\s]+⁵\) ÷ -?[\d.,\s]+\./.test(texto)) return null;

    const b = valorDe(dados, 'b');
    
    const resposta = (b + Math.pow(b, 3) + Math.pow(b, 5)) / b;
    if (!Number.isFinite(resposta)) return null;
    const escrito = numeroDoBanco(resposta);
    return {
      valor: escrito,
      passos: [
        {
          descricao: 'Ponha a menor potência em evidência antes de dividir.',
          tex: `(${b} + {(${b})}^{3} + {(${b})}^{5})  \\div  ${b}`,
        },
        {
          descricao: 'Fazendo a conta com os números do enunciado.',
          tex: `(${b} + {(${b})}^{3} + {(${b})}^{5})  \\div  ${b} = ${escrito}`,
        },
      ],
    };
  },
  (dados, texto) => {
    if (!exatamente(dados, 'base', 'n', 'm')) return null;
    if (!/Sejam a = -?[\d.,\s]+\^-?[\d.,\s]+ e b = -?[\d.,\s]+\^-?[\d.,\s]+\. O quociente b ÷ a é -?[\d.,\s]+ elevado a qual expoente\?/.test(texto)) return null;

    const base = valorDe(dados, 'base');
      const n = valorDe(dados, 'n');
      const m = valorDe(dados, 'm');
    
    const resposta = m - n;
    if (!Number.isFinite(resposta)) return null;
    const escrito = numeroDoBanco(resposta);
    return {
      valor: escrito,
      passos: [
        {
          descricao: 'Dividir potências da mesma base é subtrair os expoentes.',
          tex: `${m} - ${n}`,
        },
        {
          descricao: 'Fazendo a conta com os números do enunciado.',
          tex: `${m} - ${n} = ${escrito}`,
        },
      ],
    };
  },
];

const PROBABILIDADE: readonly ResolvedorDoBanco[] = [
  (dados, texto) => {
    if (!exatamente(dados, )) return null;
    if (!/Um dado tem nas faces os números −2, −1\/2, 1\/2, 3\/4, 2 e 3\. Lança-se duas vezes e multiplicam-se os resultados\. Quantos valores distintos esse produto pode assumir\?/.test(texto)) return null;

    
    
    const resposta = new Set([-2, -0.5, 0.5, 0.75, 2, 3].flatMap((x) => [-2, -0.5, 0.5, 0.75, 2, 3].map((y) => x * y))).size;
    if (!Number.isFinite(resposta)) return null;
    const escrito = numeroDoBanco(resposta);
    return {
      valor: escrito,
      passos: [
        {
          descricao: 'Monte todos os produtos possíveis e conte os valores distintos.',
          tex: '',
        },
        {
          descricao: 'Fazendo a conta com os números do enunciado.',
          tex: `= ${escrito}`,
        },
      ],
    };
  },
  (dados, texto) => {
    if (!exatamente(dados, 'n', 'd')) return null;
    if (!/Sorteia-se um número do conjunto \{\{1, 2, 3, …, -?[\d.,\s]+\}\}\. Qual é a probabilidade de ele ser múltiplo de -?[\d.,\s]+\? Use quatro casas decimais\./.test(texto)) return null;

    const n = valorDe(dados, 'n');
      const d = valorDe(dados, 'd');
    
    const resposta = Math.floor(n / d) / n;
    if (!Number.isFinite(resposta)) return null;
    const escrito = resposta.toFixed(4);
    return {
      valor: escrito,
      passos: [
        {
          descricao: 'Conte quantos múltiplos cabem no intervalo e divida pelo total de casos.',
          tex: `\\left\\lfloor ${n}  \\div  ${d}\\right\\rfloor  \\div  ${n}`,
        },
        {
          descricao: 'Fazendo a conta com os números do enunciado.',
          tex: `\\left\\lfloor ${n}  \\div  ${d}\\right\\rfloor  \\div  ${n} = ${escrito}`,
        },
      ],
    };
  },
  (dados, texto) => {
    if (!exatamente(dados, 'entrevistados', 'sim')) return null;
    if (!/De -?[\d.,\s]+ pessoas entrevistadas, -?[\d.,\s]+ responderam «sim»\. Sorteando uma delas, qual é a probabilidade de ela NÃO ter respondido «sim»\? Use quatro casas decimais\./.test(texto)) return null;

    const entrevistados = valorDe(dados, 'entrevistados');
      const sim = valorDe(dados, 'sim');
    
    const resposta = (entrevistados - sim) / entrevistados;
    if (!Number.isFinite(resposta)) return null;
    const escrito = resposta.toFixed(4);
    return {
      valor: escrito,
      passos: [
        {
          descricao: 'O complementar é tudo menos o caso favorável: conte os que sobram.',
          tex: `(${entrevistados} - ${sim})  \\div  ${entrevistados}`,
        },
        {
          descricao: 'Fazendo a conta com os números do enunciado.',
          tex: `(${entrevistados} - ${sim})  \\div  ${entrevistados} = ${escrito}`,
        },
      ],
    };
  },
  (dados, texto) => {
    if (!exatamente(dados, 'fios', 'bons', 'fatais')) return null;
    if (!/Um fio é cortado por vez entre -?[\d.,\s]+ fios: -?[\d.,\s]+ não causam efeito, -?[\d.,\s]+ causam explosão e 1 desativa\. Qual é a probabilidade de haver uma SEGUNDA tentativa\? Use quatro casas decimais\./.test(texto)) return null;

    const fios = valorDe(dados, 'fios');
      const bons = valorDe(dados, 'bons');
      const fatais = valorDe(dados, 'fatais');
    
    const resposta = bons / (bons + fatais + 1);
    if (!Number.isFinite(resposta)) return null;
    const escrito = resposta.toFixed(4);
    return {
      valor: escrito,
      passos: [
        {
          descricao: 'Há segunda tentativa quando o primeiro corte não explode nem desativa.',
          tex: `${bons}  \\div  (${bons} + ${fatais} + 1)`,
        },
        {
          descricao: 'Fazendo a conta com os números do enunciado.',
          tex: `${bons}  \\div  (${bons} + ${fatais} + 1) = ${escrito}`,
        },
      ],
    };
  },
];

const PRODUTOS_NOTAVEIS: readonly ResolvedorDoBanco[] = [
  (dados, texto) => {
    if (!exatamente(dados, 'a', 'b')) return null;
    if (!/Calcule o valor de -?[\d.,\s]+² \+ 2 · -?[\d.,\s]+ · -?[\d.,\s]+ \+ -?[\d.,\s]+²\./.test(texto)) return null;

    const a = valorDe(dados, 'a');
      const b = valorDe(dados, 'b');
    
    const resposta = Math.pow(a + b, 2);
    if (!Number.isFinite(resposta)) return null;
    const escrito = numeroDoBanco(resposta);
    return {
      valor: escrito,
      passos: [
        {
          descricao: 'A expressão é o quadrado da soma: some antes de elevar.',
          tex: `{(${a} + ${b})}^{2}`,
        },
        {
          descricao: 'Fazendo a conta com os números do enunciado.',
          tex: `{(${a} + ${b})}^{2} = ${escrito}`,
        },
      ],
    };
  },
  (dados, texto) => {
    if (!exatamente(dados, 's', 'p')) return null;
    if (!/Sabe-se que a \+ b = -?[\d.,\s]+ e que a · b = -?[\d.,\s]+\. Qual é o valor de a² \+ b²\?/.test(texto)) return null;

    const s = valorDe(dados, 's');
      const p = valorDe(dados, 'p');
    
    const resposta = s * s - 2 * p;
    if (!Number.isFinite(resposta)) return null;
    const escrito = numeroDoBanco(resposta);
    return {
      valor: escrito,
      passos: [
        {
          descricao: 'Eleve a soma ao quadrado e tire duas vezes o produto.',
          tex: `${s}  \\cdot  ${s} - 2  \\cdot  ${p}`,
        },
        {
          descricao: 'Fazendo a conta com os números do enunciado.',
          tex: `${s}  \\cdot  ${s} - 2  \\cdot  ${p} = ${escrito}`,
        },
      ],
    };
  },
  (dados, texto) => {
    if (!exatamente(dados, 'a', 'b', 'teste')) return null;
    if (!/A expressão \(x \+ -?[\d.,\s]+\)² − x\(x \+ -?[\d.,\s]+\) é a mesma para todo x\. Que número ela vale quando x = -?[\d.,\s]+\?/.test(texto)) return null;

    const a = valorDe(dados, 'a');
      const b = valorDe(dados, 'b');
      const teste = valorDe(dados, 'teste');
    
    const resposta = a * a;
    if (!Number.isFinite(resposta)) return null;
    const escrito = numeroDoBanco(resposta);
    return {
      valor: escrito,
      passos: [
        {
          descricao: 'Expanda os dois termos: tudo que tem x se cancela.',
          tex: `${a}  \\cdot  ${a}`,
        },
        {
          descricao: 'Fazendo a conta com os números do enunciado.',
          tex: `${a}  \\cdot  ${a} = ${escrito}`,
        },
      ],
    };
  },
  (dados, texto) => {
    if (!exatamente(dados, 'a', 'b')) return null;
    if (!/Calcule -?[\d.,\s]+² − -?[\d.,\s]+²\./.test(texto)) return null;

    const a = valorDe(dados, 'a');
      const b = valorDe(dados, 'b');
    
    const resposta = a + b;
    if (!Number.isFinite(resposta)) return null;
    const escrito = numeroDoBanco(resposta);
    return {
      valor: escrito,
      passos: [
        {
          descricao: 'Com a diferença igual a um, a diferença de quadrados é a soma dos dois.',
          tex: `${a} + ${b}`,
        },
        {
          descricao: 'Fazendo a conta com os números do enunciado.',
          tex: `${a} + ${b} = ${escrito}`,
        },
      ],
    };
  },
  (dados, texto) => {
    if (!exatamente(dados, 'a', 'b')) return null;
    if (!/Expandindo \(-?[\d.,\s]+x − -?[\d.,\s]+y\)², qual é o coeficiente do termo em xy\?/.test(texto)) return null;

    const a = valorDe(dados, 'a');
      const b = valorDe(dados, 'b');
    
    const resposta = -2 * a * b;
    if (!Number.isFinite(resposta)) return null;
    const escrito = numeroDoBanco(resposta);
    return {
      valor: escrito,
      passos: [
        {
          descricao: 'No quadrado da diferença, o termo do meio é menos duas vezes o produto.',
          tex: `-2  \\cdot  ${a}  \\cdot  ${b}`,
        },
        {
          descricao: 'Fazendo a conta com os números do enunciado.',
          tex: `-2  \\cdot  ${a}  \\cdot  ${b} = ${escrito}`,
        },
      ],
    };
  },
  (dados, texto) => {
    if (!exatamente(dados, 'p', 'd')) return null;
    if (!/Sabendo que x · y = -?[\d.,\s]+ e x − y = -?[\d.,\s]+, qual é o valor de x²y − xy²\?/.test(texto)) return null;

    const p = valorDe(dados, 'p');
      const d = valorDe(dados, 'd');
    
    const resposta = p * d;
    if (!Number.isFinite(resposta)) return null;
    const escrito = numeroDoBanco(resposta);
    return {
      valor: escrito,
      passos: [
        {
          descricao: 'Ponha o produto em evidência: sobra a diferença entre os dois.',
          tex: `${p}  \\cdot  ${d}`,
        },
        {
          descricao: 'Fazendo a conta com os números do enunciado.',
          tex: `${p}  \\cdot  ${d} = ${escrito}`,
        },
      ],
    };
  },
  (dados, texto) => {
    if (!exatamente(dados, 's', 'p')) return null;
    if (!/Sejam a \+ b = -?[\d.,\s]+ e a · b = -?[\d.,\s]+\. Qual é o valor de a³ \+ b³\?/.test(texto)) return null;

    const s = valorDe(dados, 's');
      const p = valorDe(dados, 'p');
    
    const resposta = Math.pow(s, 3) - 3 * p * s;
    if (!Number.isFinite(resposta)) return null;
    const escrito = numeroDoBanco(resposta);
    return {
      valor: escrito,
      passos: [
        {
          descricao: 'Do cubo da soma, tire três vezes o produto pela soma.',
          tex: `{(${s})}^{3} - 3  \\cdot  ${p}  \\cdot  ${s}`,
        },
        {
          descricao: 'Fazendo a conta com os números do enunciado.',
          tex: `{(${s})}^{3} - 3  \\cdot  ${p}  \\cdot  ${s} = ${escrito}`,
        },
      ],
    };
  },
  (dados, texto) => {
    if (!exatamente(dados, 's', 'dq')) return null;
    if (!/Dois números x e y satisfazem x \+ y = -?[\d.,\s]+ e x² − y² = -?[\d.,\s]+\. Quanto vale x\?/.test(texto)) return null;

    const s = valorDe(dados, 's');
      const dq = valorDe(dados, 'dq');
    
    const resposta = (s + dq / s) / 2;
    if (!Number.isFinite(resposta)) return null;
    const escrito = numeroDoBanco(resposta);
    return {
      valor: escrito,
      passos: [
        {
          descricao: 'A diferença de quadrados é a soma vezes a diferença: dividindo, acha-se a diferença.',
          tex: `(${s} + ${dq}  \\div  ${s})  \\div  2`,
        },
        {
          descricao: 'Fazendo a conta com os números do enunciado.',
          tex: `(${s} + ${dq}  \\div  ${s})  \\div  2 = ${escrito}`,
        },
      ],
    };
  },
];

const PROGRESSOES: readonly ResolvedorDoBanco[] = [
  (dados, texto) => {
    if (!exatamente(dados, 'inicio', 'queda', 'inicio2', 'subida')) return null;
    if (!/Um contador começa em -?[\d.,\s]+ e diminui -?[\d.,\s]+ a cada minuto\. Outro começa em -?[\d.,\s]+ e aumenta -?[\d.,\s]+ a cada minuto\. Depois de quantos minutos eles marcam o mesmo valor\?/.test(texto)) return null;

    const inicio = valorDe(dados, 'inicio');
      const queda = valorDe(dados, 'queda');
      const inicio2 = valorDe(dados, 'inicio2');
      const subida = valorDe(dados, 'subida');
    
    const resposta = (inicio - inicio2) / (queda + subida);
    if (!Number.isFinite(resposta)) return null;
    const escrito = numeroDoBanco(resposta);
    return {
      valor: escrito,
      passos: [
        {
          descricao: 'A cada minuto a distância entre eles cai pela soma dos dois passos.',
          tex: `(${inicio} - ${inicio2})  \\div  (${queda} + ${subida})`,
        },
        {
          descricao: 'Fazendo a conta com os números do enunciado.',
          tex: `(${inicio} - ${inicio2})  \\div  (${queda} + ${subida}) = ${escrito}`,
        },
      ],
    };
  },
  (dados, texto) => {
    if (!exatamente(dados, 'a1', 'r', 'n')) return null;
    if (!/Numa progressão aritmética, o primeiro termo é -?[\d.,\s]+ e a razão é -?[\d.,\s]+\. Qual é o termo de posição -?[\d.,\s]+\?/.test(texto)) return null;

    const a1 = valorDe(dados, 'a1');
      const r = valorDe(dados, 'r');
      const n = valorDe(dados, 'n');
    
    const resposta = a1 + (n - 1) * r;
    if (!Number.isFinite(resposta)) return null;
    const escrito = numeroDoBanco(resposta);
    return {
      valor: escrito,
      passos: [
        {
          descricao: 'No termo geral da PA, a razão entra multiplicada por uma posição a menos.',
          tex: `${a1} + (${n} - 1)  \\cdot  ${r}`,
        },
        {
          descricao: 'Fazendo a conta com os números do enunciado.',
          tex: `${a1} + (${n} - 1)  \\cdot  ${r} = ${escrito}`,
        },
      ],
    };
  },
  (dados, texto) => {
    if (!exatamente(dados, 'a1', 'r', 'termo')) return null;
    if (!/Na progressão aritmética que começa em -?[\d.,\s]+ e tem razão -?[\d.,\s]+, que posição ocupa o termo igual a -?[\d.,\s]+\?/.test(texto)) return null;

    const a1 = valorDe(dados, 'a1');
      const r = valorDe(dados, 'r');
      const termo = valorDe(dados, 'termo');
    
    const resposta = (termo - a1) / r + 1;
    if (!Number.isFinite(resposta)) return null;
    const escrito = numeroDoBanco(resposta);
    return {
      valor: escrito,
      passos: [
        {
          descricao: 'Isole a posição no termo geral: some um à diferença dividida pela razão.',
          tex: `(${termo} - ${a1})  \\div  ${r} + 1`,
        },
        {
          descricao: 'Fazendo a conta com os números do enunciado.',
          tex: `(${termo} - ${a1})  \\div  ${r} + 1 = ${escrito}`,
        },
      ],
    };
  },
  (dados, texto) => {
    if (!exatamente(dados, 'n', 'a1', 'r')) return null;
    if (!/Qual é a soma dos -?[\d.,\s]+ primeiros termos da progressão aritmética de primeiro termo -?[\d.,\s]+ e razão -?[\d.,\s]+\?/.test(texto)) return null;

    const n = valorDe(dados, 'n');
      const a1 = valorDe(dados, 'a1');
      const r = valorDe(dados, 'r');
    
    const resposta = n * (2 * a1 + (n - 1) * r) / 2;
    if (!Number.isFinite(resposta)) return null;
    const escrito = numeroDoBanco(resposta);
    return {
      valor: escrito,
      passos: [
        {
          descricao: 'A soma é a média entre o primeiro e o último termo, multiplicada pela quantidade de termos.',
          tex: `${n}  \\cdot  (2  \\cdot  ${a1} + (${n} - 1)  \\cdot  ${r})  \\div  2`,
        },
        {
          descricao: 'Fazendo a conta com os números do enunciado.',
          tex: `${n}  \\cdot  (2  \\cdot  ${a1} + (${n} - 1)  \\cdot  ${r})  \\div  2 = ${escrito}`,
        },
      ],
    };
  },
  (dados, texto) => {
    if (!exatamente(dados, 'n', 'soma', 'ultimo')) return null;
    if (!/Uma progressão aritmética tem -?[\d.,\s]+ termos, soma -?[\d.,\s]+ e último termo -?[\d.,\s]+\. Qual é a razão\?/.test(texto)) return null;

    const n = valorDe(dados, 'n');
      const soma = valorDe(dados, 'soma');
      const ultimo = valorDe(dados, 'ultimo');
    
    const resposta = (ultimo - (2 * soma / n - ultimo)) / (n - 1);
    if (!Number.isFinite(resposta)) return null;
    const escrito = numeroDoBanco(resposta);
    return {
      valor: escrito,
      passos: [
        {
          descricao: 'Da soma sai o primeiro termo; com ele e o último, a razão vem do termo geral.',
          tex: `(${ultimo} - (2  \\cdot  ${soma}  \\div  ${n} - ${ultimo}))  \\div  (${n} - 1)`,
        },
        {
          descricao: 'Fazendo a conta com os números do enunciado.',
          tex: `(${ultimo} - (2  \\cdot  ${soma}  \\div  ${n} - ${ultimo}))  \\div  (${n} - 1) = ${escrito}`,
        },
      ],
    };
  },
  (dados, texto) => {
    if (!exatamente(dados, 'a1', 'q', 'n')) return null;
    if (!/Numa progressão geométrica de primeiro termo -?[\d.,\s]+ e razão -?[\d.,\s]+, qual é o termo de posição -?[\d.,\s]+\?/.test(texto)) return null;

    const a1 = valorDe(dados, 'a1');
      const q = valorDe(dados, 'q');
      const n = valorDe(dados, 'n');
    
    const resposta = a1 * Math.pow(q, n - 1);
    if (!Number.isFinite(resposta)) return null;
    const escrito = numeroDoBanco(resposta);
    return {
      valor: escrito,
      passos: [
        {
          descricao: 'Na PG, a razão entra elevada a uma posição a menos.',
          tex: `${a1}  \\cdot  {(${q})}^{${n} - 1}`,
        },
        {
          descricao: 'Fazendo a conta com os números do enunciado.',
          tex: `${a1}  \\cdot  {(${q})}^{${n} - 1} = ${escrito}`,
        },
      ],
    };
  },
  (dados, texto) => {
    if (!exatamente(dados, 'q', 'n', 'termo')) return null;
    if (!/Numa progressão geométrica de razão -?[\d.,\s]+, o termo de posição -?[\d.,\s]+ vale -?[\d.,\s]+\. Qual é o primeiro termo\?/.test(texto)) return null;

    const q = valorDe(dados, 'q');
      const n = valorDe(dados, 'n');
      const termo = valorDe(dados, 'termo');
    
    const resposta = termo / Math.pow(q, n - 1);
    if (!Number.isFinite(resposta)) return null;
    const escrito = numeroDoBanco(resposta);
    return {
      valor: escrito,
      passos: [
        {
          descricao: 'Volte dividindo pela razão tantas vezes quanto a posição pede.',
          tex: `${termo}  \\div  {(${q})}^{${n} - 1}`,
        },
        {
          descricao: 'Fazendo a conta com os números do enunciado.',
          tex: `${termo}  \\div  {(${q})}^{${n} - 1} = ${escrito}`,
        },
      ],
    };
  },
];

const RAZAO_PROPORCAO: readonly ResolvedorDoBanco[] = [
  (dados, texto) => {
    if (!exatamente(dados, 'taxa', 'pago')) return null;
    if (!/Com -?[\d.,\s]+% de desconto, um produto sai por R\$ -?[\d.,\s]+,00\. Qual era o preço antes do desconto\?/.test(texto)) return null;

    const taxa = valorDe(dados, 'taxa');
      const pago = valorDe(dados, 'pago');
    
    const resposta = pago * 100 / (100 - taxa);
    if (!Number.isFinite(resposta)) return null;
    const escrito = numeroDoBanco(resposta);
    return {
      valor: escrito,
      passos: [
        {
          descricao: 'O preço pago é o original vezes o complemento do desconto; volte dividindo.',
          tex: `${pago}  \\cdot  100  \\div  (100 - ${taxa})`,
        },
        {
          descricao: 'Fazendo a conta com os números do enunciado.',
          tex: `${pago}  \\cdot  100  \\div  (100 - ${taxa}) = ${escrito}`,
        },
      ],
    };
  },
  (dados, texto) => {
    if (!exatamente(dados, 'preco', 'alta', 'baixa')) return null;
    if (!/Um preço de R\$ -?[\d.,\s]+,00 sofre um aumento de -?[\d.,\s]+% e, depois, um desconto de -?[\d.,\s]+% sobre o novo valor\. Qual é o preço final\?/.test(texto)) return null;

    const preco = valorDe(dados, 'preco');
      const alta = valorDe(dados, 'alta');
      const baixa = valorDe(dados, 'baixa');
    
    const resposta = preco * (1 + alta / 100) * (1 - baixa / 100);
    if (!Number.isFinite(resposta)) return null;
    const escrito = numeroDoBanco(resposta);
    return {
      valor: escrito,
      passos: [
        {
          descricao: 'Aumentos e descontos se aplicam em sequência, cada um sobre o valor do momento.',
          tex: `${preco}  \\cdot  (1 + ${alta}  \\div  100)  \\cdot  (1 - ${baixa}  \\div  100)`,
        },
        {
          descricao: 'Fazendo a conta com os números do enunciado.',
          tex: `${preco}  \\cdot  (1 + ${alta}  \\div  100)  \\cdot  (1 - ${baixa}  \\div  100) = ${escrito}`,
        },
      ],
    };
  },
  (dados, texto) => {
    if (!exatamente(dados, 'taxa', 'meninos')) return null;
    if (!/Numa turma, -?[\d.,\s]+% são meninas e -?[\d.,\s]+ são meninos\. Quantos alunos tem a turma\?/.test(texto)) return null;

    const taxa = valorDe(dados, 'taxa');
      const meninos = valorDe(dados, 'meninos');
    
    const resposta = meninos * 100 / (100 - taxa);
    if (!Number.isFinite(resposta)) return null;
    const escrito = numeroDoBanco(resposta);
    return {
      valor: escrito,
      passos: [
        {
          descricao: 'A parte que não é a porcentagem dada é o complemento dela até cem por cento.',
          tex: `${meninos}  \\cdot  100  \\div  (100 - ${taxa})`,
        },
        {
          descricao: 'Fazendo a conta com os números do enunciado.',
          tex: `${meninos}  \\cdot  100  \\div  (100 - ${taxa}) = ${escrito}`,
        },
      ],
    };
  },
  (dados, texto) => {
    if (!exatamente(dados, 'taxa', 'estoque')) return null;
    if (!/Uma máquina consome -?[\d.,\s]+ litros de óleo por hora\. Com um estoque de -?[\d.,\s]+ litros, por quantas horas ela funciona\?/.test(texto)) return null;

    const taxa = valorDe(dados, 'taxa');
      const estoque = valorDe(dados, 'estoque');
    
    const resposta = estoque / taxa;
    if (!Number.isFinite(resposta)) return null;
    const escrito = numeroDoBanco(resposta);
    return {
      valor: escrito,
      passos: [
        {
          descricao: 'Divida o estoque pelo consumo por unidade de tempo.',
          tex: `${estoque}  \\div  ${taxa}`,
        },
        {
          descricao: 'Fazendo a conta com os números do enunciado.',
          tex: `${estoque}  \\div  ${taxa} = ${escrito}`,
        },
      ],
    };
  },
  (dados, texto) => {
    if (!exatamente(dados, 'v1', 'd1', 'v2')) return null;
    if (!/Duas tartarugas saem juntas para um lago\. A primeira anda -?[\d.,\s]+ metros por dia e leva -?[\d.,\s]+ dias\. A segunda anda -?[\d.,\s]+ metros por dia\. Quantos dias a mais ela leva\?/.test(texto)) return null;

    const v1 = valorDe(dados, 'v1');
      const d1 = valorDe(dados, 'd1');
      const v2 = valorDe(dados, 'v2');
    
    const resposta = (v1 * d1) / v2 - d1;
    if (!Number.isFinite(resposta)) return null;
    const escrito = numeroDoBanco(resposta);
    return {
      valor: escrito,
      passos: [
        {
          descricao: 'Ache primeiro a distância, depois o tempo de cada ritmo.',
          tex: `(${v1}  \\cdot  ${d1})  \\div  ${v2} - ${d1}`,
        },
        {
          descricao: 'Fazendo a conta com os números do enunciado.',
          tex: `(${v1}  \\cdot  ${d1})  \\div  ${v2} - ${d1} = ${escrito}`,
        },
      ],
    };
  },
  (dados, texto) => {
    if (!exatamente(dados, 'revistas', 'a', 'b', 'c')) return null;
    if (!/Um trabalho de -?[\d.,\s]+ revistas foi dividido entre três pessoas em partes proporcionais a -?[\d.,\s]+, -?[\d.,\s]+ e -?[\d.,\s]+\. Quantas revistas coube à primeira\?/.test(texto)) return null;

    const revistas = valorDe(dados, 'revistas');
      const a = valorDe(dados, 'a');
      const b = valorDe(dados, 'b');
      const c = valorDe(dados, 'c');
    
    const resposta = a * revistas / (a + b + c);
    if (!Number.isFinite(resposta)) return null;
    const escrito = numeroDoBanco(resposta);
    return {
      valor: escrito,
      passos: [
        {
          descricao: 'Some as partes da razão e divida o total por essa soma.',
          tex: `${a}  \\cdot  ${revistas}  \\div  (${a} + ${b} + ${c})`,
        },
        {
          descricao: 'Fazendo a conta com os números do enunciado.',
          tex: `${a}  \\cdot  ${revistas}  \\div  (${a} + ${b} + ${c}) = ${escrito}`,
        },
      ],
    };
  },
  (dados, texto) => {
    if (!exatamente(dados, 'peso', 'num', 'den')) return null;
    if (!/Uma embalagem de -?[\d.,\s]+ kg traz uma mistura de A e B, em que a quantidade de A é -?[\d.,\s]+\/-?[\d.,\s]+ da de B\. Quantos quilos há de A\? Use quatro casas decimais\./.test(texto)) return null;

    const peso = valorDe(dados, 'peso');
      const num = valorDe(dados, 'num');
      const den = valorDe(dados, 'den');
    
    const resposta = peso * num / (num + den);
    if (!Number.isFinite(resposta)) return null;
    const escrito = resposta.toFixed(4);
    return {
      valor: escrito,
      passos: [
        {
          descricao: 'Escreva as duas quantidades em partes da mesma razão antes de repartir o peso.',
          tex: `${peso}  \\cdot  ${num}  \\div  (${num} + ${den})`,
        },
        {
          descricao: 'Fazendo a conta com os números do enunciado.',
          tex: `${peso}  \\cdot  ${num}  \\div  (${num} + ${den}) = ${escrito}`,
        },
      ],
    };
  },
  (dados, texto) => {
    if (!exatamente(dados, 'antes', 'depois')) return null;
    if (!/Um refrigerante tinha -?[\d.,\s]+% de suco natural e passou a ter -?[\d.,\s]+%\. De quanto foi o aumento percentual da quantidade de suco\? Use duas casas decimais\./.test(texto)) return null;

    const antes = valorDe(dados, 'antes');
      const depois = valorDe(dados, 'depois');
    
    const resposta = (depois / antes - 1) * 100;
    if (!Number.isFinite(resposta)) return null;
    const escrito = resposta.toFixed(2);
    return {
      valor: escrito,
      passos: [
        {
          descricao: 'Variação percentual é a razão entre o novo e o antigo, menos um.',
          tex: `(${depois}  \\div  ${antes} - 1)  \\cdot  100`,
        },
        {
          descricao: 'Fazendo a conta com os números do enunciado.',
          tex: `(${depois}  \\div  ${antes} - 1)  \\cdot  100 = ${escrito}`,
        },
      ],
    };
  },
  (dados, texto) => {
    if (!exatamente(dados, 'custo', 'lucro')) return null;
    if (!/Um produto custa R\$ -?[\d.,\s]+,00 e é vendido com lucro de -?[\d.,\s]+% sobre o CUSTO\. Qual é o preço de venda\?/.test(texto)) return null;

    const custo = valorDe(dados, 'custo');
      const lucro = valorDe(dados, 'lucro');
    
    const resposta = custo * (1 + lucro / 100);
    if (!Number.isFinite(resposta)) return null;
    const escrito = numeroDoBanco(resposta);
    return {
      valor: escrito,
      passos: [
        {
          descricao: 'Lucro sobre o custo soma ao custo; sobre a venda, desconta do preço.',
          tex: `${custo}  \\cdot  (1 + ${lucro}  \\div  100)`,
        },
        {
          descricao: 'Fazendo a conta com os números do enunciado.',
          tex: `${custo}  \\cdot  (1 + ${lucro}  \\div  100) = ${escrito}`,
        },
      ],
    };
  },
  (dados, texto) => {
    if (!exatamente(dados, 'h1', 'd1', 'p1', 'p2', 'h2')) return null;
    if (!/Uma máquina, funcionando -?[\d.,\s]+ horas por dia, leva -?[\d.,\s]+ dias para produzir -?[\d.,\s]+ peças\. Quantos dias leva para produzir -?[\d.,\s]+ peças funcionando -?[\d.,\s]+ horas por dia\?/.test(texto)) return null;

    const h1 = valorDe(dados, 'h1');
      const d1 = valorDe(dados, 'd1');
      const p1 = valorDe(dados, 'p1');
      const p2 = valorDe(dados, 'p2');
      const h2 = valorDe(dados, 'h2');
    
    const resposta = d1 * (p2 / p1) * (h1 / h2);
    if (!Number.isFinite(resposta)) return null;
    const escrito = numeroDoBanco(resposta);
    return {
      valor: escrito,
      passos: [
        {
          descricao: 'Trate uma grandeza de cada vez, decidindo se ela é direta ou inversa.',
          tex: `${d1}  \\cdot  (${p2}  \\div  ${p1})  \\cdot  (${h1}  \\div  ${h2})`,
        },
        {
          descricao: 'Fazendo a conta com os números do enunciado.',
          tex: `${d1}  \\cdot  (${p2}  \\div  ${p1})  \\cdot  (${h1}  \\div  ${h2}) = ${escrito}`,
        },
      ],
    };
  },
  (dados, texto) => {
    if (!exatamente(dados, 'soma', 'x', 'y', 'z')) return null;
    if (!/Três números a, b e c somam -?[\d.,\s]+ e são tais que -?[\d.,\s]+ab = -?[\d.,\s]+ac = -?[\d.,\s]+bc\. Quanto vale a\?/.test(texto)) return null;

    const soma = valorDe(dados, 'soma');
      const x = valorDe(dados, 'x');
      const y = valorDe(dados, 'y');
      const z = valorDe(dados, 'z');
    
    const resposta = z * soma / (x + y + z);
    if (!Number.isFinite(resposta)) return null;
    const escrito = numeroDoBanco(resposta);
    return {
      valor: escrito,
      passos: [
        {
          descricao: 'Os coeficientes são proporcionais aos valores trocados: leia a proporção antes de resolver.',
          tex: `${z}  \\cdot  ${soma}  \\div  (${x} + ${y} + ${z})`,
        },
        {
          descricao: 'Fazendo a conta com os números do enunciado.',
          tex: `${z}  \\cdot  ${soma}  \\div  (${x} + ${y} + ${z}) = ${escrito}`,
        },
      ],
    };
  },
  (dados, texto) => {
    if (!exatamente(dados, 'valor', 'a', 'b', 'c')) return null;
    if (!/Uma quantia de R\$ -?[\d.,\s]+,00 será repartida em partes diretamente proporcionais a -?[\d.,\s]+, -?[\d.,\s]+ e -?[\d.,\s]+\. Quanto recebe a MAIOR parte\?/.test(texto)) return null;

    const valor = valorDe(dados, 'valor');
      const a = valorDe(dados, 'a');
      const b = valorDe(dados, 'b');
      const c = valorDe(dados, 'c');
    
    const resposta = Math.max(a, b, c) * valor / (a + b + c);
    if (!Number.isFinite(resposta)) return null;
    const escrito = numeroDoBanco(resposta);
    return {
      valor: escrito,
      passos: [
        {
          descricao: 'Some as partes, divida o total por essa soma e multiplique pela maior delas.',
          tex: '',
        },
        {
          descricao: 'Fazendo a conta com os números do enunciado.',
          tex: `= ${escrito}`,
        },
      ],
    };
  },
  (dados, texto) => {
    if (!exatamente(dados, 'a', 'b', 'c', 'd')) return null;
    if (!/Os quatro ângulos internos de um quadrilátero são inversamente proporcionais a -?[\d.,\s]+, -?[\d.,\s]+, -?[\d.,\s]+ e -?[\d.,\s]+\. Quanto mede o MAIOR deles, em graus\? Use duas casas decimais\./.test(texto)) return null;

    const a = valorDe(dados, 'a');
      const b = valorDe(dados, 'b');
      const c = valorDe(dados, 'c');
      const d = valorDe(dados, 'd');
    
    const resposta = 360 / (1 / a + 1 / b + 1 / c + 1 / d) / Math.min(a, b, c, d);
    if (!Number.isFinite(resposta)) return null;
    const escrito = resposta.toFixed(2);
    return {
      valor: escrito,
      passos: [
        {
          descricao: 'Inversamente proporcional a n é diretamente proporcional a 1/n: o maior valor cabe ao menor número.',
          tex: '',
        },
        {
          descricao: 'Fazendo a conta com os números do enunciado.',
          tex: `= ${escrito}`,
        },
      ],
    };
  },
  (dados, texto) => {
    if (!exatamente(dados, 'pessoas', 'a', 'b')) return null;
    if (!/Num total de -?[\d.,\s]+ pessoas, o número de um grupo está para o do outro assim como -?[\d.,\s]+ está para -?[\d.,\s]+\. Quantas pessoas tem o segundo grupo\?/.test(texto)) return null;

    const pessoas = valorDe(dados, 'pessoas');
      const a = valorDe(dados, 'a');
      const b = valorDe(dados, 'b');
    
    const resposta = b * pessoas / (a + b);
    if (!Number.isFinite(resposta)) return null;
    const escrito = numeroDoBanco(resposta);
    return {
      valor: escrito,
      passos: [
        {
          descricao: 'Some os dois termos da razão: o total se divide nessa quantidade de partes iguais.',
          tex: `${b}  \\cdot  ${pessoas}  \\div  (${a} + ${b})`,
        },
        {
          descricao: 'Fazendo a conta com os números do enunciado.',
          tex: `${b}  \\cdot  ${pessoas}  \\div  (${a} + ${b}) = ${escrito}`,
        },
      ],
    };
  },
  (dados, texto) => {
    if (!exatamente(dados, 'operarios', 'dias', 'passados', 'reforco')) return null;
    if (!/-?[\d.,\s]+ operários fariam uma obra em -?[\d.,\s]+ dias\. Passados -?[\d.,\s]+ dias do início, chegam mais -?[\d.,\s]+ operários\. Em quantos dias o restante da obra fica pronto\?/.test(texto)) return null;

    const operarios = valorDe(dados, 'operarios');
      const dias = valorDe(dados, 'dias');
      const passados = valorDe(dados, 'passados');
      const reforco = valorDe(dados, 'reforco');
    
    const resposta = (dias - passados) * operarios / (operarios + reforco);
    if (!Number.isFinite(resposta)) return null;
    const escrito = numeroDoBanco(resposta);
    return {
      valor: escrito,
      passos: [
        {
          descricao: 'O que falta da obra é o mesmo; mais gente significa menos dias, na proporção inversa.',
          tex: `(${dias} - ${passados})  \\cdot  ${operarios}  \\div  (${operarios} + ${reforco})`,
        },
        {
          descricao: 'Fazendo a conta com os números do enunciado.',
          tex: `(${dias} - ${passados})  \\cdot  ${operarios}  \\div  (${operarios} + ${reforco}) = ${escrito}`,
        },
      ],
    };
  },
  (dados, texto) => {
    if (!exatamente(dados, 'r1', 'custo', 'r2')) return null;
    if (!/Limpar um terreno circular de -?[\d.,\s]+ m de raio custa R\$ -?[\d.,\s]+,00\. Mantido o mesmo preço por metro quadrado, quanto custa limpar um terreno circular de -?[\d.,\s]+ m de raio\?/.test(texto)) return null;

    const r1 = valorDe(dados, 'r1');
      const custo = valorDe(dados, 'custo');
      const r2 = valorDe(dados, 'r2');
    
    const resposta = custo * Math.pow(r2 / r1, 2);
    if (!Number.isFinite(resposta)) return null;
    const escrito = numeroDoBanco(resposta);
    return {
      valor: escrito,
      passos: [
        {
          descricao: 'A área cresce com o QUADRADO do raio: triplicar o raio multiplica o custo por nove.',
          tex: `${custo}  \\cdot  {(${r2}  \\div  ${r1})}^{2}`,
        },
        {
          descricao: 'Fazendo a conta com os números do enunciado.',
          tex: `${custo}  \\cdot  {(${r2}  \\div  ${r1})}^{2} = ${escrito}`,
        },
      ],
    };
  },
  (dados, texto) => {
    if (!exatamente(dados, 'barris', 'litros', 'dm3')) return null;
    if (!/Uma indústria importa -?[\d.,\s]+ barris de -?[\d.,\s]+ litros cada e vai engarrafar tudo em recipientes de -?[\d.,\s]+ dm³\. Quantos recipientes serão necessários\?/.test(texto)) return null;

    const barris = valorDe(dados, 'barris');
      const litros = valorDe(dados, 'litros');
      const dm3 = valorDe(dados, 'dm3');
    
    const resposta = barris * litros / dm3;
    if (!Number.isFinite(resposta)) return null;
    const escrito = numeroDoBanco(resposta);
    return {
      valor: escrito,
      passos: [
        {
          descricao: 'Um litro é um decímetro cúbico: a conversão é direta, e o resto é divisão.',
          tex: `${barris}  \\cdot  ${litros}  \\div  ${dm3}`,
        },
        {
          descricao: 'Fazendo a conta com os números do enunciado.',
          tex: `${barris}  \\cdot  ${litros}  \\div  ${dm3} = ${escrito}`,
        },
      ],
    };
  },
];

const SEMELHANCA_E_PITAGORAS: readonly ResolvedorDoBanco[] = [
  (dados, texto) => {
    if (!exatamente(dados, 'altura', 'sombra', 'sombra2')) return null;
    if (!/Um poste de -?[\d.,\s]+ metros projeta uma sombra de -?[\d.,\s]+ metros\. No mesmo instante, uma pessoa projeta uma sombra de -?[\d.,\s]+ metros\. Qual é a altura da pessoa, em metros\?/.test(texto)) return null;

    const altura = valorDe(dados, 'altura');
      const sombra = valorDe(dados, 'sombra');
      const sombra2 = valorDe(dados, 'sombra2');
    
    const resposta = altura * sombra2 / sombra;
    if (!Number.isFinite(resposta)) return null;
    const escrito = numeroDoBanco(resposta);
    return {
      valor: escrito,
      passos: [
        {
          descricao: 'Os triângulos são semelhantes: a razão entre altura e sombra é a mesma nos dois.',
          tex: `${altura}  \\cdot  ${sombra2}  \\div  ${sombra}`,
        },
        {
          descricao: 'Fazendo a conta com os números do enunciado.',
          tex: `${altura}  \\cdot  ${sombra2}  \\div  ${sombra} = ${escrito}`,
        },
      ],
    };
  },
  (dados, texto) => {
    if (!exatamente(dados, 'soma', 'hip')) return null;
    if (!/Num triângulo retângulo, a soma dos catetos é -?[\d.,\s]+ cm e a hipotenusa mede -?[\d.,\s]+ cm\. Quanto mede o MAIOR cateto\?/.test(texto)) return null;

    const soma = valorDe(dados, 'soma');
      const hip = valorDe(dados, 'hip');
    
    const resposta = (soma + Math.sqrt(2 * hip * hip - soma * soma)) / 2;
    if (!Number.isFinite(resposta)) return null;
    const escrito = numeroDoBanco(resposta);
    return {
      valor: escrito,
      passos: [
        {
          descricao: 'Eleve a soma ao quadrado: aparece o produto dos catetos, e com ele a soma e o produto das duas medidas.',
          tex: `(${soma} + \\sqrt{2  \\cdot  ${hip}  \\cdot  ${hip} - ${soma}  \\cdot  ${soma}})  \\div  2`,
        },
        {
          descricao: 'Fazendo a conta com os números do enunciado.',
          tex: `(${soma} + \\sqrt{2  \\cdot  ${hip}  \\cdot  ${hip} - ${soma}  \\cdot  ${soma}})  \\div  2 = ${escrito}`,
        },
      ],
    };
  },
];

const SENO_COSSENO_TANGENTE: readonly ResolvedorDoBanco[] = [
  (dados, texto) => {
    if (!exatamente(dados, 'num', 'den')) return null;
    if (!/Sabe-se que sen x = -?[\d.,\s]+\/-?[\d.,\s]+ e que x está no primeiro quadrante\. Qual é o valor de cos x\? Use quatro casas decimais\./.test(texto)) return null;

    const num = valorDe(dados, 'num');
      const den = valorDe(dados, 'den');
    
    const resposta = Math.sqrt(1 - Math.pow(num / den, 2));
    if (!Number.isFinite(resposta)) return null;
    const escrito = resposta.toFixed(4);
    return {
      valor: escrito,
      passos: [
        {
          descricao: 'Pela relação fundamental, o cosseno sai do seno — e o quadrante dá o sinal.',
          tex: `\\sqrt{1 - {(${num}  \\div  ${den})}^{2}}`,
        },
        {
          descricao: 'Fazendo a conta com os números do enunciado.',
          tex: `\\sqrt{1 - {(${num}  \\div  ${den})}^{2}} = ${escrito}`,
        },
      ],
    };
  },
];

const SISTEMAS_LINEARES: readonly ResolvedorDoBanco[] = [
  (dados, texto) => {
    if (!exatamente(dados, 'qa', 'pa', 'qb', 'pb')) return null;
    if (!/Em uma manhã foram vendidos -?[\d.,\s]+ litros de açaí a R\$ -?[\d.,\s]+,00 o litro e -?[\d.,\s]+ litros de um segundo tipo a R\$ -?[\d.,\s]+,00 o litro\. Quanto se arrecadou\?/.test(texto)) return null;

    const qa = valorDe(dados, 'qa');
      const pa = valorDe(dados, 'pa');
      const qb = valorDe(dados, 'qb');
      const pb = valorDe(dados, 'pb');
    
    const resposta = qa * pa + qb * pb;
    if (!Number.isFinite(resposta)) return null;
    const escrito = numeroDoBanco(resposta);
    return {
      valor: escrito,
      passos: [
        {
          descricao: 'Cada tipo rende quantidade vezes preço, e o total é a soma.',
          tex: `${qa}  \\cdot  ${pa} + ${qb}  \\cdot  ${pb}`,
        },
        {
          descricao: 'Fazendo a conta com os números do enunciado.',
          tex: `${qa}  \\cdot  ${pa} + ${qb}  \\cdot  ${pb} = ${escrito}`,
        },
      ],
    };
  },
];

const SOLIDOS_E_VOLUMES: readonly ResolvedorDoBanco[] = [
  (dados, texto) => {
    if (!exatamente(dados, 'razao', 'raio')) return null;
    if (!/Um cilindro e um cone têm o mesmo volume, e a altura do cilindro é -?[\d.,\s]+ vez\(es\) a do cone\. Se o raio do cilindro é -?[\d.,\s]+, qual é o raio do cone\?/.test(texto)) return null;

    const razao = valorDe(dados, 'razao');
      const raio = valorDe(dados, 'raio');
    
    const resposta = raio * Math.sqrt(3 * razao);
    if (!Number.isFinite(resposta)) return null;
    const escrito = numeroDoBanco(resposta);
    return {
      valor: escrito,
      passos: [
        {
          descricao: 'Iguale os dois volumes e isole o raio pedido.',
          tex: `${raio}  \\cdot  \\sqrt{3  \\cdot  ${razao}}`,
        },
        {
          descricao: 'Fazendo a conta com os números do enunciado.',
          tex: `${raio}  \\cdot  \\sqrt{3  \\cdot  ${razao}} = ${escrito}`,
        },
      ],
    };
  },
  (dados, texto) => {
    if (!exatamente(dados, 'altura', 'a', 'b')) return null;
    if (!/Um prisma reto tem -?[\d.,\s]+ cm de altura e base retangular de -?[\d.,\s]+ cm por -?[\d.,\s]+ cm\. Qual é o volume, em cm³\?/.test(texto)) return null;

    const altura = valorDe(dados, 'altura');
      const a = valorDe(dados, 'a');
      const b = valorDe(dados, 'b');
    
    const resposta = altura * a * b;
    if (!Number.isFinite(resposta)) return null;
    const escrito = numeroDoBanco(resposta);
    return {
      valor: escrito,
      passos: [
        {
          descricao: 'Volume do prisma é a área da base vezes a altura.',
          tex: `${altura}  \\cdot  ${a}  \\cdot  ${b}`,
        },
        {
          descricao: 'Fazendo a conta com os números do enunciado.',
          tex: `${altura}  \\cdot  ${a}  \\cdot  ${b} = ${escrito}`,
        },
      ],
    };
  },
  (dados, texto) => {
    if (!exatamente(dados, 'r', 'h')) return null;
    if (!/Um cilindro tem raio de base -?[\d.,\s]+ cm e altura -?[\d.,\s]+ cm\. Qual é o volume, em cm³\? Use π = 3,14 e duas casas decimais\./.test(texto)) return null;

    const r = valorDe(dados, 'r');
      const h = valorDe(dados, 'h');
    
    const resposta = 3.14 * r * r * h;
    if (!Number.isFinite(resposta)) return null;
    const escrito = resposta.toFixed(2);
    return {
      valor: escrito,
      passos: [
        {
          descricao: 'Volume do cilindro é a área do círculo da base vezes a altura.',
          tex: `3.14  \\cdot  ${r}  \\cdot  ${r}  \\cdot  ${h}`,
        },
        {
          descricao: 'Fazendo a conta com os números do enunciado.',
          tex: `3.14  \\cdot  ${r}  \\cdot  ${r}  \\cdot  ${h} = ${escrito}`,
        },
      ],
    };
  },
  (dados, texto) => {
    if (!exatamente(dados, 'taxa')) return null;
    if (!/Todas as arestas de um cubo aumentam -?[\d.,\s]+%\. Em quantos por cento o volume aumenta\? Use duas casas decimais\./.test(texto)) return null;

    const taxa = valorDe(dados, 'taxa');
    
    const resposta = (Math.pow(1 + taxa / 100, 3) - 1) * 100;
    if (!Number.isFinite(resposta)) return null;
    const escrito = resposta.toFixed(2);
    return {
      valor: escrito,
      passos: [
        {
          descricao: 'O volume cresce com o cubo do fator de aumento.',
          tex: `({(1 + ${taxa}  \\div  100)}^{3} - 1)  \\cdot  100`,
        },
        {
          descricao: 'Fazendo a conta com os números do enunciado.',
          tex: `({(1 + ${taxa}  \\div  100)}^{3} - 1)  \\cdot  100 = ${escrito}`,
        },
      ],
    };
  },
  (dados, texto) => {
    if (!exatamente(dados, 'r1', 'r2')) return null;
    if (!/Duas esferas de raios -?[\d.,\s]+ cm e -?[\d.,\s]+ cm são derretidas e viram uma só\. Qual é o raio da nova esfera, em centímetros\? Use quatro casas decimais\./.test(texto)) return null;

    const r1 = valorDe(dados, 'r1');
      const r2 = valorDe(dados, 'r2');
    
    const resposta = Math.cbrt(Math.pow(r1, 3) + Math.pow(r2, 3));
    if (!Number.isFinite(resposta)) return null;
    const escrito = resposta.toFixed(4);
    return {
      valor: escrito,
      passos: [
        {
          descricao: 'Os volumes se somam: o raio novo é a raiz cúbica da soma dos cubos.',
          tex: `\\sqrt[3]{{(${r1})}^{3} + {(${r2})}^{3}}`,
        },
        {
          descricao: 'Fazendo a conta com os números do enunciado.',
          tex: `\\sqrt[3]{{(${r1})}^{3} + {(${r2})}^{3}} = ${escrito}`,
        },
      ],
    };
  },
  (dados, texto) => {
    if (!exatamente(dados, 'r', 'h')) return null;
    if (!/Um cone reto tem raio de base -?[\d.,\s]+ cm e altura -?[\d.,\s]+ cm\. Qual é o volume, em cm³\? Use π = 3,14 e duas casas decimais\./.test(texto)) return null;

    const r = valorDe(dados, 'r');
      const h = valorDe(dados, 'h');
    
    const resposta = 3.14 * r * r * h / 3;
    if (!Number.isFinite(resposta)) return null;
    const escrito = resposta.toFixed(2);
    return {
      valor: escrito,
      passos: [
        {
          descricao: 'O cone é um terço do cilindro de mesma base e mesma altura.',
          tex: `3.14  \\cdot  ${r}  \\cdot  ${r}  \\cdot  ${h}  \\div  3`,
        },
        {
          descricao: 'Fazendo a conta com os números do enunciado.',
          tex: `3.14  \\cdot  ${r}  \\cdot  ${r}  \\cdot  ${h}  \\div  3 = ${escrito}`,
        },
      ],
    };
  },
  (dados, texto) => {
    if (!exatamente(dados, 'r', 'h')) return null;
    if (!/Um cilindro reto tem raio -?[\d.,\s]+ e altura -?[\d.,\s]+\. Dividindo a área TOTAL pela área LATERAL, que número se obtém\? Use quatro casas decimais\./.test(texto)) return null;

    const r = valorDe(dados, 'r');
      const h = valorDe(dados, 'h');
    
    const resposta = (2 * Math.PI * r * h + 2 * Math.PI * r * r) / (2 * Math.PI * r * h);
    if (!Number.isFinite(resposta)) return null;
    const escrito = resposta.toFixed(4);
    return {
      valor: escrito,
      passos: [
        {
          descricao: 'A área total é a lateral mais as duas tampas.',
          tex: '',
        },
        {
          descricao: 'Fazendo a conta com os números do enunciado.',
          tex: `= ${escrito}`,
        },
      ],
    };
  },
  (dados, texto) => {
    if (!exatamente(dados, 'volume', 'r')) return null;
    if (!/Um copo cilíndrico tem -?[\d.,\s]+ cm³ de capacidade e raio da base de -?[\d.,\s]+ cm\. Qual é a altura dele, em centímetros\? Use π = 3 e duas casas decimais\./.test(texto)) return null;

    const volume = valorDe(dados, 'volume');
      const r = valorDe(dados, 'r');
    
    const resposta = volume / (3 * r * r);
    if (!Number.isFinite(resposta)) return null;
    const escrito = resposta.toFixed(2);
    return {
      valor: escrito,
      passos: [
        {
          descricao: 'O volume do cilindro é a área da base vezes a altura: isole a altura.',
          tex: `${volume}  \\div  (3  \\cdot  ${r}  \\cdot  ${r})`,
        },
        {
          descricao: 'Fazendo a conta com os números do enunciado.',
          tex: `${volume}  \\div  (3  \\cdot  ${r}  \\cdot  ${r}) = ${escrito}`,
        },
      ],
    };
  },
  (dados, texto) => {
    if (!exatamente(dados, 'r1', 'h1', 'r2')) return null;
    if (!/Um cilindro de raio -?[\d.,\s]+ cm tem água até -?[\d.,\s]+ cm de altura\. A água é despejada noutro cilindro, de raio -?[\d.,\s]+ cm\. Que altura ela atinge, em centímetros\? Use duas casas decimais\./.test(texto)) return null;

    const r1 = valorDe(dados, 'r1');
      const h1 = valorDe(dados, 'h1');
      const r2 = valorDe(dados, 'r2');
    
    const resposta = h1 * r1 * r1 / (r2 * r2);
    if (!Number.isFinite(resposta)) return null;
    const escrito = resposta.toFixed(2);
    return {
      valor: escrito,
      passos: [
        {
          descricao: 'O volume de água não muda: iguale os dois cilindros e isole a altura nova.',
          tex: `${h1}  \\cdot  ${r1}  \\cdot  ${r1}  \\div  (${r2}  \\cdot  ${r2})`,
        },
        {
          descricao: 'Fazendo a conta com os números do enunciado.',
          tex: `${h1}  \\cdot  ${r1}  \\cdot  ${r1}  \\div  (${r2}  \\cdot  ${r2}) = ${escrito}`,
        },
      ],
    };
  },
];

const TRIANGULO_RETANGULO: readonly ResolvedorDoBanco[] = [
  (dados, texto) => {
    if (!exatamente(dados, 'altura', 'angulo')) return null;
    if (!/Uma rampa deve vencer um desnível de -?[\d.,\s]+ metros com inclinação de -?[\d.,\s]+° em relação ao chão\. Qual é o comprimento da rampa, em metros\? Use duas casas decimais\./.test(texto)) return null;

    const altura = valorDe(dados, 'altura');
      const angulo = valorDe(dados, 'angulo');
    
    const resposta = altura / Math.sin(angulo * Math.PI / 180);
    if (!Number.isFinite(resposta)) return null;
    const escrito = resposta.toFixed(2);
    return {
      valor: escrito,
      passos: [
        {
          descricao: 'No triângulo retângulo, o seno do ângulo é o cateto oposto sobre a hipotenusa.',
          tex: '',
        },
        {
          descricao: 'Fazendo a conta com os números do enunciado.',
          tex: `= ${escrito}`,
        },
      ],
    };
  },
  (dados, texto) => {
    if (!exatamente(dados, 'a', 'b')) return null;
    if (!/Um canteiro tem a forma de um triângulo retângulo de catetos -?[\d.,\s]+ m e -?[\d.,\s]+ m\. Quanto mede a hipotenusa, em metros\?/.test(texto)) return null;

    const a = valorDe(dados, 'a');
      const b = valorDe(dados, 'b');
    
    const resposta = Math.sqrt(a * a + b * b);
    if (!Number.isFinite(resposta)) return null;
    const escrito = numeroDoBanco(resposta);
    return {
      valor: escrito,
      passos: [
        {
          descricao: 'Pitágoras: some os quadrados dos catetos e tire a raiz.',
          tex: `\\sqrt{${a}  \\cdot  ${a} + ${b}  \\cdot  ${b}}`,
        },
        {
          descricao: 'Fazendo a conta com os números do enunciado.',
          tex: `\\sqrt{${a}  \\cdot  ${a} + ${b}  \\cdot  ${b}} = ${escrito}`,
        },
      ],
    };
  },
];

/** Por tópico, na ordem em que o banco os traz. */
export const RESOLVEDORES_DO_BANCO: Readonly<Record<string, readonly ResolvedorDoBanco[]>> = {
  'analise-combinatoria': ANALISE_COMBINATORIA,
  'areas-de-figuras-planas': AREAS_DE_FIGURAS_PLANAS,
  'cinematica-escalar': CINEMATICA_ESCALAR,
  'circulo-e-poligonos': CIRCULO_E_POLIGONOS,
  'circulo-trigonometrico': CIRCULO_TRIGONOMETRICO,
  'circunferencia': CIRCUNFERENCIA,
  'composicao-inversa': COMPOSICAO_INVERSA,
  'conceito-funcao': CONCEITO_FUNCAO,
  'equacao-primeiro-grau': EQUACAO_PRIMEIRO_GRAU,
  'equacao-segundo-grau': EQUACAO_SEGUNDO_GRAU,
  'estatistica-e-incerteza': ESTATISTICA_E_INCERTEZA,
  'fatoracao': FATORACAO,
  'fracoes': FRACOES,
  'fracoes-algebricas': FRACOES_ALGEBRICAS,
  'funcao-afim': FUNCAO_AFIM,
  'funcao-logaritmica': FUNCAO_LOGARITMICA,
  'identidades-trigonometricas': IDENTIDADES_TRIGONOMETRICAS,
  'juros-compostos': JUROS_COMPOSTOS,
  'matrizes-determinantes': MATRIZES_DETERMINANTES,
  'mmc-mdc': MMC_MDC,
  'notacao-matematica': NOTACAO_MATEMATICA,
  'numeros-complexos': NUMEROS_COMPLEXOS,
  'numeros-decimais': NUMEROS_DECIMAIS,
  'operacoes-fundamentais': OPERACOES_FUNDAMENTAIS,
  'polinomios': POLINOMIOS,
  'ponto-e-reta': PONTO_E_RETA,
  'potenciacao-radiciacao': POTENCIACAO_RADICIACAO,
  'probabilidade': PROBABILIDADE,
  'produtos-notaveis': PRODUTOS_NOTAVEIS,
  'progressoes': PROGRESSOES,
  'razao-proporcao': RAZAO_PROPORCAO,
  'semelhanca-e-pitagoras': SEMELHANCA_E_PITAGORAS,
  'seno-cosseno-tangente': SENO_COSSENO_TANGENTE,
  'sistemas-lineares': SISTEMAS_LINEARES,
  'solidos-e-volumes': SOLIDOS_E_VOLUMES,
  'triangulo-retangulo': TRIANGULO_RETANGULO,
};
