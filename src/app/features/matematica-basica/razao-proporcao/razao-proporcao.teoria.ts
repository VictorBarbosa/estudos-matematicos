import { divisaoProporcionalComPassos, porcentagemComPassos, razaoComPassos, regraDeTresComPassos } from '@core/math';
import { Teoria } from '@core/teoria/models/teoria.model';

export const TEORIA_PROPORCAO: readonly Teoria[] = [
  {
    id: 'proporcao.razao',
    titulo: 'Razão',
    resumo: 'A comparação entre duas grandezas por divisão.',
    definicao:
      'A razão entre a e b é o quociente a/b. Ela responde "quantas vezes a cabe em b" e, por ' +
      'ser um quociente, não tem unidade quando as grandezas são do mesmo tipo — é isso que ' +
      'permite comparar coisas de tamanhos muito diferentes.',
    formulas: [
      { tex: 'a : b = \\frac{a}{b}', legenda: 'Lê-se "a está para b".' },
      {
        tex: '\\frac{a}{b} = \\frac{a \\div d}{b \\div d}',
        legenda: 'Simplificar não muda a razão.',
      },
    ],
    demonstracao: [
      {
        descricao: 'Numa turma de 12 meninas e 18 meninos, a razão é 12 para 18.',
        tex: '\\frac{12}{18}',
      },
      {
        descricao: 'Simplificando, a proporção fica evidente.',
        tex: '\\frac{12}{18} = \\frac{2}{3}',
        nota: 'Para cada 2 meninas há 3 meninos — a informação essencial, sem os números grandes.',
      },
    ],
    exemplo: {
      enunciado: 'Qual a razão entre 45 e 60?',
      passos: razaoComPassos(45, 60).passos,
    },
    vejaTambem: ['proporcao.proporcao', 'proporcao.regra-de-tres'],
  },
  {
    id: 'proporcao.proporcao',
    titulo: 'Proporção',
    resumo: 'Igualdade entre duas razões — e o produto cruzado que a caracteriza.',
    definicao:
      'Uma proporção é a afirmação de que duas razões são iguais. Dela decorre a propriedade ' +
      'fundamental: o produto dos meios é igual ao produto dos extremos, que é o que torna ' +
      'possível descobrir um termo desconhecido.',
    formulas: [{ tex: '\\frac{a}{b} = \\frac{c}{d} \\iff a \\cdot d = b \\cdot c' }],
    demonstracao: [
      {
        descricao: 'Partimos da igualdade entre as duas razões.',
        tex: '\\frac{a}{b} = \\frac{c}{d}',
      },
      {
        descricao: 'Multiplicamos os dois lados por b·d, que elimina os denominadores.',
        tex: '\\frac{a}{b} \\cdot bd = \\frac{c}{d} \\cdot bd',
      },
      {
        descricao: 'Cancelando, sobra o produto cruzado.',
        tex: 'a \\cdot d = c \\cdot b',
        nota: 'Não é um truque: é só a eliminação de denominadores, feita de uma vez.',
      },
    ],
    exemplo: {
      enunciado: '3 está para 4 assim como 9 está para quanto?',
      passos: regraDeTresComPassos(3, 4, 9).passos,
    },
    vejaTambem: ['proporcao.regra-de-tres', 'proporcao.razao'],
  },
  {
    id: 'proporcao.regra-de-tres',
    titulo: 'Regra de três: direta e inversa',
    resumo: 'Antes de montar a conta, decida se as grandezas crescem juntas.',
    definicao:
      'Na regra de três direta, as grandezas crescem juntas e o que se conserva é a razão. Na ' +
      'inversa, uma cresce enquanto a outra diminui e o que se conserva é o produto. Escolher ' +
      'errado entre as duas é o erro mais comum do tema — e nenhuma conta corrige isso depois.',
    formulas: [
      {
        tex: '\\frac{a}{b} = \\frac{c}{x} \\;\\Rightarrow\\; x = \\frac{b \\cdot c}{a}',
        legenda: 'Diretamente proporcionais.',
      },
      {
        tex: 'a \\cdot b = c \\cdot x \\;\\Rightarrow\\; x = \\frac{a \\cdot b}{c}',
        legenda: 'Inversamente proporcionais.',
      },
    ],
    demonstracao: [
      {
        descricao:
          'Direta: o dobro de quilos custa o dobro de reais, então a razão preço/peso é fixa.',
        tex: '\\frac{R\\$}{\\text{kg}} = \\text{constante}',
      },
      {
        descricao: 'Inversa: o dobro de operários leva metade do tempo, então o produto é fixo.',
        tex: '\\text{operários} \\times \\text{tempo} = \\text{constante}',
        nota: 'O trabalho total não muda; apenas é repartido de outro jeito.',
      },
      {
        descricao: 'O teste decisivo: se uma grandeza dobra, a outra dobra ou cai pela metade?',
        tex: '\\text{dobra} \\to \\text{direta} \\qquad \\text{cai pela metade} \\to \\text{inversa}',
      },
    ],
    exemplo: {
      enunciado: 'Se 4 operários levam 12 dias, quantos dias levam 6 operários?',
      passos: regraDeTresComPassos(4, 12, 6, true).passos,
    },
    vejaTambem: ['proporcao.regra-de-tres-composta', 'proporcao.divisao'],
  },
  {
    id: 'proporcao.regra-de-tres-composta',
    titulo: 'Regra de três composta',
    resumo: 'Quando duas grandezas mudam ao mesmo tempo, resolva uma de cada vez.',
    definicao:
      'Na regra de três composta há mais de duas grandezas ligadas ao mesmo resultado. Não ' +
      'existe uma fórmula única: o que existe é uma ordem. Segure todas as grandezas menos uma ' +
      'e aplique a regra de três simples a essa; repita para a seguinte, usando o resultado ' +
      'anterior no lugar do valor conhecido. Ao fim, cada grandeza entrou como um fator — ' +
      'direto ou inverso — e o produto deles dá a resposta.',
    formulas: [
      {
        tex: 'x = y_0 \\cdot \\prod_i \\left(\\frac{v_i}{v_{i,0}}\\right)^{\\pm 1}',
        legenda: 'Cada grandeza entra como fator: direto no numerador, inverso no denominador.',
      },
    ],
    demonstracao: [
      {
        descricao:
          'Numa proporcionalidade direta, dobrar a grandeza dobra o resultado: o fator é a razão ' +
          'entre o valor novo e o antigo.',
        tex: 'v \\to 2v \\;\\Rightarrow\\; x \\to 2x',
      },
      {
        descricao:
          'Numa inversa, dobrar a grandeza corta o resultado pela metade: o fator é a razão ' +
          'invertida.',
        tex: 'v \\to 2v \\;\\Rightarrow\\; x \\to \\frac{x}{2}',
      },
      {
        descricao:
          'Como os fatores se multiplicam e a ordem não altera o produto, cada grandeza pode ' +
          'ser tratada isoladamente.',
        tex: 'x = y_0 \\cdot \\frac{v_1}{v_{1,0}} \\cdot \\frac{v_{2,0}}{v_2}',
        nota: 'Se errar a direção de uma delas, o erro aparece como um fator trocado — nunca some.',
      },
    ],
    exemplo: {
      enunciado:
        '4 operários, trabalhando 6 horas por dia, terminam a obra em 12 dias. Em quantos dias ' +
        '8 operários, trabalhando 8 horas por dia, terminam a mesma obra?',
      passos: [
        {
          descricao:
            'Primeiro só os operários: o dobro de operários leva metade do tempo, então a ' +
            'proporção é inversa.',
          tex: '4 \\cdot 12 = 8 \\cdot x_1 \\;\\Rightarrow\\; x_1 = 6\\ \\text{dias}',
        },
        {
          descricao:
            'Agora só as horas por dia, partindo dos 6 dias: mais horas por dia, menos dias.',
          tex: '6 \\cdot 6 = 8 \\cdot x \\;\\Rightarrow\\; x = 4{,}5\\ \\text{dias}',
        },
        {
          descricao:
            'Nos dois sentidos os fatores eram inversos, então os dois dividem o tempo inicial.',
          tex: 'x = 12 \\cdot \\frac{4}{8} \\cdot \\frac{6}{8} = 4{,}5',
        },
      ],
    },
    vejaTambem: ['proporcao.regra-de-tres', 'proporcao.divisao'],
  },
  {
    id: 'proporcao.porcentagem',
    titulo: 'Por cento é a cada cem',
    resumo: 'A taxa não é um número solto: é uma fração de denominador 100.',
    definicao:
      'Por cento quer dizer «a cada cem». Então 20% não é 20: é 20/100, ou seja, 0,2 — e tomar ' +
      '20% de um valor é multiplicar por essa fração. É a mesma regra de três de sempre, com o ' +
      'primeiro termo já escolhido: 100 está para o todo assim como a taxa está para a parte. ' +
      'Quem guarda isso não divide por 100 porque mandaram, e não confunde 20% de 50 com 1000 ' +
      'nem com 2,5. O caminho de volta — «quanto por cento é isto daquilo» — é a parte dividida ' +
      'pelo todo, vezes 100, e ali o erro é trocar quem vai embaixo: o todo é sempre o inteiro ' +
      'de referência.',
    formulas: [
      { tex: 'p\\% = \\frac{p}{100}' },
      { tex: '\\text{parte} = \\text{todo} \\cdot \\frac{p}{100}' },
      { tex: 'p = \\frac{\\text{parte}}{\\text{todo}} \\cdot 100' },
    ],
    demonstracao: [
      {
        descricao: 'Por cento quer dizer «a cada cem»: a taxa é uma fração de denominador 100.',
        tex: '20\\% = \\frac{20}{100} = 0{,}2',
      },
      {
        descricao: 'Tomar essa fração do valor é multiplicar por ela.',
        tex: '50 \\cdot \\frac{20}{100} = 10',
        nota: 'É a regra de três com o primeiro termo igual a 100.',
      },
      {
        descricao: 'A porcentagem é a parte dividida pelo todo.',
        tex: '\\frac{10}{50} = 0{,}2 \\;\\Rightarrow\\; 20\\%',
        nota: 'O todo é o inteiro de referência, e vai embaixo.',
      },
    ],
    exemplo: {
      enunciado: 'Um desconto de 15% numa peça de R$ 240.',
      passos: porcentagemComPassos(240, 15).passos,
    },
    vejaTambem: ['proporcao.regra-de-tres', 'proporcao.razao'],
  },
  {
    id: 'proporcao.divisao',
    titulo: 'Divisão proporcional',
    resumo: 'Repartir um total em partes que guardam uma razão dada.',
    definicao:
      'Dividir um total em partes proporcionais a certos pesos é escrever cada parte como o ' +
      'peso vezes uma constante comum. A soma das partes determina essa constante, e com ela ' +
      'todas as partes ficam definidas de uma vez.',
    formulas: [
      {
        tex: 'x_i = p_i \\cdot k \\quad \\text{com} \\quad k = \\frac{T}{\\sum p_i}',
        legenda: 'T é o total e pᵢ são os pesos.',
      },
    ],
    demonstracao: [
      {
        descricao:
          'Partes proporcionais aos pesos significam que todas compartilham o mesmo fator k.',
        tex: 'x_1 = p_1 k \\qquad x_2 = p_2 k',
      },
      {
        descricao: 'A soma tem de reconstituir o total.',
        tex: 'p_1 k + p_2 k = T \\;\\Rightarrow\\; k(p_1 + p_2) = T',
      },
      {
        descricao: 'Isolando k, o problema fica resolvido.',
        tex: 'k = \\frac{T}{p_1 + p_2}',
      },
    ],
    exemplo: {
      enunciado: 'Dividir $ 500,00 entre dois sócios, na razão 2 para 3.',
      passos: divisaoProporcionalComPassos(500, [2, 3]).passos,
    },
    vejaTambem: ['proporcao.regra-de-tres'],
  },
];
