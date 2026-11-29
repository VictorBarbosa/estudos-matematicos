import { CoordenadasNoEspaco } from '@features/calculo-3/coordenadas-no-espaco/coordenadas-no-espaco';
import { DerivadasParciais } from '@features/calculo-3/derivadas-parciais/derivadas-parciais';
import { FuncoesDeVariasVariaveis } from '@features/calculo-3/funcoes-de-varias-variaveis/funcoes-de-varias-variaveis';
import { GradienteEDirecional } from '@features/calculo-3/gradiente-e-direcional/gradiente-e-direcional';
import { IntegraisDeLinha } from '@features/calculo-3/integrais-de-linha/integrais-de-linha';
import { IntegraisMultiplas } from '@features/calculo-3/integrais-multiplas/integrais-multiplas';
import { TeoremasIntegrais } from '@features/calculo-3/teoremas-integrais/teoremas-integrais';
import { AplicacoesDeEdo } from '@features/calculo-4/aplicacoes-de-edo/aplicacoes-de-edo';
import { EdoPrimeiraOrdem } from '@features/calculo-4/edo-primeira-ordem/edo-primeira-ordem';
import { EdoSegundaOrdem } from '@features/calculo-4/edo-segunda-ordem/edo-segunda-ordem';
import { MetodosNumericos } from '@features/calculo-4/metodos-numericos/metodos-numericos';
import { Tela, conferirTela } from '@shared/components/depurador/telas.catalogo/telas.catalogo';

const TELAS: readonly Tela[] = [
  ['derivadas-parciais', DerivadasParciais],
  ['gradiente-e-direcional', GradienteEDirecional],
  ['integrais-multiplas', IntegraisMultiplas],
  ['integrais-de-linha', IntegraisDeLinha],
  ['funcoes-de-varias-variaveis', FuncoesDeVariasVariaveis],
  ['coordenadas-no-espaco', CoordenadasNoEspaco],
  ['teoremas-integrais', TeoremasIntegrais],
  ['metodos-numericos', MetodosNumericos],
  ['edo-primeira-ordem', EdoPrimeiraOrdem],
  ['edo-segunda-ordem', EdoSegundaOrdem],
  ['aplicacoes-de-edo', AplicacoesDeEdo],
];

describe('o depurador nas telas de cálculo 3 e 4', () => {
  for (const tela of TELAS) {
    conferirTela(tela);
  }
});
