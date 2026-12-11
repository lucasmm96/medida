/**
 * Auditoria dos fatores contra as definições exatas de referência (Fase 4).
 *
 * Complementa `catalog-consistency.test.ts`, que confere **relações** entre
 * unidades (12 polegadas por pé, 5.280 pés por milha, 128 onças fluidas por
 * galão…). Relações pegam erro relativo, mas não pegam um conjunto inteiro de
 * fatores deslocado de forma consistente. Aqui cada fator é conferido contra a
 * **definição exata** que ele representa, escrita como fração de inteiros
 * (BigInt) a partir das referências internacionais:
 *
 * - polegada = 25,4 mm exatos; pé = 0,3048 m; jarda = 0,9144 m; milha = 1.609,344 m;
 * - libra = 0,45359237 kg; onça = libra/16;
 * - galão americano = 3,785411784 L; onça fluida americana = galão/128;
 * - acre = 4.046,8564224 m²; pé quadrado = (0,3048 m)²;
 * - nó = 1.852 m por hora; milha por hora = 1.609,344 m por hora.
 *
 * A comparação é feita contra `Number(num) / Number(den)`, que é a divisão
 * IEEE-754 corretamente arredondada do racional exato — os numeradores e
 * denominadores são menores que 2⁵³, portanto exatos em `double`. Igualdade
 * exata aqui significa que o catálogo guarda o `double` correto da definição,
 * sem erro de arredondamento.
 */

import { ALL_UNITS, getUnit } from '../../src/core';

/** Definição exata de cada unidade linear, como fração da unidade-base. */
const EXACT_FACTORS: Readonly<Record<string, readonly [bigint, bigint]>> = {
  // Comprimento — base: metro
  millimeter: [1n, 1000n],
  centimeter: [1n, 100n],
  meter: [1n, 1n],
  kilometer: [1000n, 1n],
  inch: [254n, 10000n],
  foot: [3048n, 10000n],
  yard: [9144n, 10000n],
  mile: [1609344n, 1000n],
  // Massa — base: quilograma
  milligram: [1n, 1000000n],
  gram: [1n, 1000n],
  kilogram: [1n, 1n],
  tonne: [1000n, 1n],
  ounce: [45359237n, 1600000000n],
  pound: [45359237n, 100000000n],
  // Volume — base: litro
  milliliter: [1n, 1000n],
  liter: [1n, 1n],
  'cubic-meter': [1000n, 1n],
  'us-gallon': [3785411784n, 1000000000n],
  'us-fluid-ounce': [3785411784n, 128000000000n],
  // Velocidade — base: metro por segundo
  'meter-per-second': [1n, 1n],
  'kilometer-per-hour': [1000n, 3600n],
  'mile-per-hour': [1609344n, 3600000n],
  knot: [1852n, 3600n],
  // Área — base: metro quadrado
  'square-millimeter': [1n, 1000000n],
  'square-centimeter': [1n, 10000n],
  'square-meter': [1n, 1n],
  'square-kilometer': [1000000n, 1n],
  hectare: [10000n, 1n],
  acre: [40468564224n, 10000000n],
  'square-foot': [9290304n, 100000000n],
};

const LINEAR_UNITS = ALL_UNITS.filter((unit) => unit.kind === 'linear');

describe('fatores do catálogo contra as definições exatas', () => {
  it('cobre todas as unidades lineares do catálogo', () => {
    expect(LINEAR_UNITS).toHaveLength(Object.keys(EXACT_FACTORS).length);
    for (const unit of LINEAR_UNITS) {
      expect(Object.keys(EXACT_FACTORS)).toContain(unit.id);
    }
  });

  it('cada fator é o double corretamente arredondado da definição', () => {
    for (const unit of LINEAR_UNITS) {
      const exact = EXACT_FACTORS[unit.id];
      if (exact === undefined || unit.kind !== 'linear') {
        throw new Error(`sem definição de referência para ${unit.id}`);
      }

      const [numerator, denominator] = exact;
      const expected = Number(numerator) / Number(denominator);

      expect({ unit: unit.id, factor: unit.factorToBase }).toEqual({
        unit: unit.id,
        factor: expected,
      });
    }
  });
});

describe('parâmetros afins da temperatura', () => {
  it('Celsius: K = C + 273,15', () => {
    const celsius = getUnit('celsius');

    expect(celsius).toMatchObject({
      kind: 'affine',
      referenceValue: 0,
      referenceBase: 273.15,
      scaleNumerator: 1,
      scaleDenominator: 1,
    });
  });

  it('Fahrenheit: K = ((F − 32) × 5) / 9 + 273,15', () => {
    const fahrenheit = getUnit('fahrenheit');

    expect(fahrenheit).toMatchObject({
      kind: 'affine',
      referenceValue: 32,
      referenceBase: 273.15,
      scaleNumerator: 5,
      scaleDenominator: 9,
    });
  });

  it('Kelvin é a própria unidade-base', () => {
    const kelvin = getUnit('kelvin');

    expect(kelvin).toMatchObject({
      kind: 'affine',
      referenceValue: 0,
      referenceBase: 0,
      scaleNumerator: 1,
      scaleDenominator: 1,
    });
  });
});
