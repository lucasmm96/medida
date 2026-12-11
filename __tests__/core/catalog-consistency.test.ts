/**
 * Consistência interna do catálogo — CORE-003.
 *
 * Verifica os fatores pelas **relações entre unidades**, não apenas contra os
 * literais declarados: se um fator estiver errado, uma destas relações falha.
 * São referências independentes (12 polegadas por pé, 5.280 pés por milha,
 * 128 onças fluidas por galão, 43.560 pés quadrados por acre), não repetição
 * dos valores do catálogo.
 *
 * Três relações não são exatas em `double` — `ft → in`, `g → mg` e
 * `mph → km/h` — porque a conversão passa pela unidade-base e arredonda duas
 * vezes. O desvio é de 1 a 2 ulp e some na apresentação com 8 algarismos
 * significativos, que é justamente o que a segunda asserção comprova.
 */

import { convert } from '../../src/core/conversion/convert';
import { formatNumber } from '../../src/core/number-format/format';
import { expectLinear } from './tolerance';

/** [descrição, origem, destino, valor exato esperado, apresentação em pt-BR] */
const RELATIONSHIPS: readonly (readonly [string, string, string, number, string])[] = [
  ['1 ft = 12 in', 'foot', 'inch', 12, '12'],
  ['1 yd = 3 ft', 'yard', 'foot', 3, '3'],
  ['1 mi = 5.280 ft', 'mile', 'foot', 5280, '5.280'],
  ['1 mi = 1.760 yd', 'mile', 'yard', 1760, '1.760'],
  ['1 in = 2,54 cm', 'inch', 'centimeter', 2.54, '2,54'],
  ['1 km = 1000 m', 'kilometer', 'meter', 1000, '1.000'],
  ['1 m = 100 cm', 'meter', 'centimeter', 100, '100'],
  ['1 m = 1000 mm', 'meter', 'millimeter', 1000, '1.000'],
  ['1 kg = 1000 g', 'kilogram', 'gram', 1000, '1.000'],
  ['1 g = 1000 mg', 'gram', 'milligram', 1000, '1.000'],
  ['1 t = 1000 kg', 'tonne', 'kilogram', 1000, '1.000'],
  ['1 lb = 16 oz', 'pound', 'ounce', 16, '16'],
  ['1 L = 1000 ml', 'liter', 'milliliter', 1000, '1.000'],
  ['1 m³ = 1000 L', 'cubic-meter', 'liter', 1000, '1.000'],
  ['1 gal US = 128 fl oz US', 'us-gallon', 'us-fluid-ounce', 128, '128'],
  ['1 m² = 10.000 cm²', 'square-meter', 'square-centimeter', 10000, '10.000'],
  ['1 m² = 1.000.000 mm²', 'square-meter', 'square-millimeter', 1000000, '1.000.000'],
  ['1 km² = 100 ha', 'square-kilometer', 'hectare', 100, '100'],
  ['1 ha = 10.000 m²', 'hectare', 'square-meter', 10000, '10.000'],
  ['1 acre = 43.560 ft²', 'acre', 'square-foot', 43560, '43.560'],
  ['1 ft² = 929,0304 cm²', 'square-foot', 'square-centimeter', 929.0304, '929,0304'],
  ['1 kn = 1,852 km/h', 'knot', 'kilometer-per-hour', 1.852, '1,852'],
  ['1 mph = 1,609344 km/h', 'mile-per-hour', 'kilometer-per-hour', 1.609344, '1,609344'],
  ['1 kg = 35,27396195 oz', 'kilogram', 'ounce', 35.27396194958041, '35,273962'],
  ['1 ha = 2,4710538 acre', 'hectare', 'acre', 2.471053814671653, '2,4710538'],
];

describe('consistência dos fatores do catálogo', () => {
  it('satisfaz as relações de referência dentro da tolerância linear', () => {
    for (const [label, from, to, expected] of RELATIONSHIPS) {
      expectLinear(convert(1, from, to), expected, label);
    }
  });

  it('apresenta exatamente o valor de referência, apesar do ruído de 1 ulp', () => {
    for (const [label, from, to, , expectedDisplay] of RELATIONSHIPS) {
      expect({ label, display: formatNumber(convert(1, from, to), 'pt-BR') }).toEqual({
        label,
        display: expectedDisplay,
      });
    }
  });

  it('mantém ida e volta entre as relações', () => {
    for (const [label, from, to, expected] of RELATIONSHIPS) {
      expectLinear(convert(expected, to, from), 1, `${label} (volta)`);
    }
  });
});
