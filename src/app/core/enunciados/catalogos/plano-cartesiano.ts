/**
 * Os enunciados de plano-cartesiano, para o catálogo juntar.
 *
 * ARQUIVO GERADO por `npm run enunciados:catalogo`. Não edite à mão: o que
 * se edita são os arquivos de `enunciados/plano-cartesiano/<nível>/` e de
 * `enunciados/plano-cartesiano/moldes/`, e este índice se refaz a partir deles.
 */

import eplanoCartesianoMoldesDistancia from '@core/enunciados/enunciados/plano-cartesiano/moldes/distancia.json';
import eplanoCartesianoMoldesPontoMedio from '@core/enunciados/enunciados/plano-cartesiano/moldes/ponto-medio.json';
import eplanoCartesianoMoldesQuadrante from '@core/enunciados/enunciados/plano-cartesiano/moldes/quadrante.json';
import eplanoCartesianoMoldesReflexao from '@core/enunciados/enunciados/plano-cartesiano/moldes/reflexao.json';
import { EntradaDeEnunciado } from '@core/enunciados/models/entrada-de-enunciado';

export const ENTRADAS_DE_PLANO_CARTESIANO: readonly EntradaDeEnunciado[] = [
  { topico: 'plano-cartesiano', forma: 'distancia', conteudo: eplanoCartesianoMoldesDistancia },
  { topico: 'plano-cartesiano', forma: 'ponto-medio', conteudo: eplanoCartesianoMoldesPontoMedio },
  { topico: 'plano-cartesiano', forma: 'quadrante', conteudo: eplanoCartesianoMoldesQuadrante },
  { topico: 'plano-cartesiano', forma: 'reflexao', conteudo: eplanoCartesianoMoldesReflexao },
];
