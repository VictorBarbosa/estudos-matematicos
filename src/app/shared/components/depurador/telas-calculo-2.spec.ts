import { AplicacoesDaIntegral } from '@features/calculo-2/aplicacoes-da-integral/aplicacoes-da-integral';
import { FisicaComCalculo } from '@features/calculo-2/fisica-com-calculo/fisica-com-calculo';
import { IntegraisImproprias } from '@features/calculo-2/integrais-improprias/integrais-improprias';
import { IntegralDefinida } from '@features/calculo-2/integral-definida/integral-definida';
import { IntegralIndefinida } from '@features/calculo-2/integral-indefinida/integral-indefinida';
import { SequenciasESeries } from '@features/calculo-2/sequencias-e-series/sequencias-e-series';
import { SeriesDeTaylor } from '@features/calculo-2/series-de-taylor/series-de-taylor';
import { SomaDeRiemann } from '@features/calculo-2/soma-de-riemann/soma-de-riemann';
import { TecnicasDeIntegracao } from '@features/calculo-2/tecnicas-de-integracao/tecnicas-de-integracao';
import { TeoremaFundamental } from '@features/calculo-2/teorema-fundamental/teorema-fundamental';
import {
  Tela,
  conferirTela,
  porPartes,
} from '@shared/components/depurador/telas.catalogo/telas.catalogo';

const TELAS: readonly Tela[] = [
  ['soma-de-riemann', SomaDeRiemann],
  ['integral-definida', IntegralDefinida],
  ['teorema-fundamental', TeoremaFundamental],
  ['integral-indefinida', IntegralIndefinida],
  ['aplicacoes-da-integral', AplicacoesDaIntegral],
  ['integrais-improprias', IntegraisImproprias],
  ['fisica-com-calculo', FisicaComCalculo],
  ['sequencias-e-series', SequenciasESeries],
  ['series-de-taylor', SeriesDeTaylor],
  ['tecnicas-de-integracao', TecnicasDeIntegracao, porPartes],
];

describe('o depurador nas telas de cálculo 2', () => {
  for (const tela of TELAS) {
    conferirTela(tela);
  }
});
