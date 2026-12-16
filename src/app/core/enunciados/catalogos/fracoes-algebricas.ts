/**
 * Os enunciados de fracoes-algebricas, para o catálogo juntar.
 *
 * ARQUIVO GERADO por `npm run enunciados:catalogo`. Não edite à mão: o que
 * se edita são os arquivos de `enunciados/fracoes-algebricas/<nível>/` e de
 * `enunciados/fracoes-algebricas/moldes/`, e este índice se refaz a partir deles.
 */

import efracoesAlgebricasMoldesOperacao from '@core/enunciados/enunciados/fracoes-algebricas/moldes/operacao.json';
import efracoesAlgebricasMoldesRestricao from '@core/enunciados/enunciados/fracoes-algebricas/moldes/restricao.json';
import efracoesAlgebricasMoldesSimplificar from '@core/enunciados/enunciados/fracoes-algebricas/moldes/simplificar.json';
import { EntradaDeEnunciado } from '@core/enunciados/models/entrada-de-enunciado';

export const ENTRADAS_DE_FRACOES_ALGEBRICAS: readonly EntradaDeEnunciado[] = [
  { topico: 'fracoes-algebricas', forma: 'operacao', conteudo: efracoesAlgebricasMoldesOperacao },
  { topico: 'fracoes-algebricas', forma: 'restricao', conteudo: efracoesAlgebricasMoldesRestricao },
  { topico: 'fracoes-algebricas', forma: 'simplificar', conteudo: efracoesAlgebricasMoldesSimplificar },
];
