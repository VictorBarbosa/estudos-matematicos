import { AplicacoesDaDerivada } from '@features/calculo-1/aplicacoes-da-derivada/aplicacoes-da-derivada';
import { Continuidade } from '@features/calculo-1/continuidade/continuidade';
import { DefinicaoDeDerivada } from '@features/calculo-1/definicao-de-derivada/definicao-de-derivada';
import { DerivacaoImplicita } from '@features/calculo-1/derivacao-implicita/derivacao-implicita';
import { DerivadasExponencialLogaritmo } from '@features/calculo-1/derivadas-exponencial-logaritmo/derivadas-exponencial-logaritmo';
import { DerivadasTrigonometricas } from '@features/calculo-1/derivadas-trigonometricas/derivadas-trigonometricas';
import { Limites } from '@features/calculo-1/limites/limites';
import { LimitesLaterais } from '@features/calculo-1/limites-laterais/limites-laterais';
import { RegraDaCadeia } from '@features/calculo-1/regra-da-cadeia/regra-da-cadeia';
import { RegrasDeDerivacao } from '@features/calculo-1/regras-de-derivacao/regras-de-derivacao';
import { TaxaDeVariacao } from '@features/calculo-1/taxa-de-variacao/taxa-de-variacao';
import { Tela, conferirTela } from '@shared/components/depurador/telas.catalogo/telas.catalogo';

const TELAS: readonly Tela[] = [
  ['definicao-de-derivada', DefinicaoDeDerivada],
  ['regras-de-derivacao', RegrasDeDerivacao],
  ['aplicacoes-da-derivada', AplicacoesDaDerivada],
  ['taxa-de-variacao', TaxaDeVariacao],
  ['regra-da-cadeia', RegraDaCadeia],
  ['derivacao-implicita', DerivacaoImplicita],
  ['derivadas-trigonometricas', DerivadasTrigonometricas],
  ['derivadas-exponencial-logaritmo', DerivadasExponencialLogaritmo],
  ['limites', Limites],
  ['limites-laterais', LimitesLaterais],
  ['continuidade', Continuidade],
];

describe('o depurador nas telas de cálculo 1', () => {
  for (const tela of TELAS) {
    conferirTela(tela);
  }
});
