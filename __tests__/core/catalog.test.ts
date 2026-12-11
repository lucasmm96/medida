/**
 * Catálogo de categorias e unidades — TESTING.md §3.1.
 *
 * A tabela esperada é transcrita literalmente de PRODUCT.md §3 e §4 para que
 * qualquer divergência de identificador, símbolo, nome ou par padrão falhe.
 */

import {
  ALL_UNITS,
  CATEGORIES,
  getCategory,
  getCategoryOfUnit,
  getDefaultPair,
  getUnit,
} from '../../src/core/units/catalog';

/** [id, símbolo, nome pt-BR, nome en] — PRODUCT.md §3. */
const EXPECTED_CATALOG: readonly {
  readonly id: string;
  readonly defaultFrom: string;
  readonly defaultTo: string;
  readonly units: readonly (readonly [string, string, string, string])[];
}[] = [
  {
    id: 'length',
    defaultFrom: 'meter',
    defaultTo: 'foot',
    units: [
      ['millimeter', 'mm', 'milímetro', 'millimeter'],
      ['centimeter', 'cm', 'centímetro', 'centimeter'],
      ['meter', 'm', 'metro', 'meter'],
      ['kilometer', 'km', 'quilômetro', 'kilometer'],
      ['inch', 'in', 'polegada', 'inch'],
      ['foot', 'ft', 'pé', 'foot'],
      ['yard', 'yd', 'jarda', 'yard'],
      ['mile', 'mi', 'milha', 'mile'],
    ],
  },
  {
    id: 'mass',
    defaultFrom: 'kilogram',
    defaultTo: 'pound',
    units: [
      ['milligram', 'mg', 'miligrama', 'milligram'],
      ['gram', 'g', 'grama', 'gram'],
      ['kilogram', 'kg', 'quilograma', 'kilogram'],
      ['tonne', 't', 'tonelada métrica', 'metric ton'],
      ['ounce', 'oz', 'onça', 'ounce'],
      ['pound', 'lb', 'libra', 'pound'],
    ],
  },
  {
    id: 'temperature',
    defaultFrom: 'celsius',
    defaultTo: 'fahrenheit',
    units: [
      ['celsius', '°C', 'Celsius', 'Celsius'],
      ['fahrenheit', '°F', 'Fahrenheit', 'Fahrenheit'],
      ['kelvin', 'K', 'Kelvin', 'Kelvin'],
    ],
  },
  {
    id: 'volume',
    defaultFrom: 'liter',
    defaultTo: 'us-gallon',
    units: [
      ['milliliter', 'ml', 'mililitro', 'milliliter'],
      ['liter', 'L', 'litro', 'liter'],
      ['cubic-meter', 'm³', 'metro cúbico', 'cubic meter'],
      ['us-gallon', 'gal', 'galão americano', 'US gallon'],
      ['us-fluid-ounce', 'fl oz', 'onça fluida americana', 'US fluid ounce'],
    ],
  },
  {
    id: 'speed',
    defaultFrom: 'kilometer-per-hour',
    defaultTo: 'mile-per-hour',
    units: [
      ['meter-per-second', 'm/s', 'metro por segundo', 'meter per second'],
      ['kilometer-per-hour', 'km/h', 'quilômetro por hora', 'kilometer per hour'],
      ['mile-per-hour', 'mph', 'milha por hora', 'mile per hour'],
      ['knot', 'kn', 'nó', 'knot'],
    ],
  },
  {
    id: 'area',
    defaultFrom: 'square-meter',
    defaultTo: 'square-foot',
    units: [
      ['square-millimeter', 'mm²', 'milímetro quadrado', 'square millimeter'],
      ['square-centimeter', 'cm²', 'centímetro quadrado', 'square centimeter'],
      ['square-meter', 'm²', 'metro quadrado', 'square meter'],
      ['square-kilometer', 'km²', 'quilômetro quadrado', 'square kilometer'],
      ['hectare', 'ha', 'hectare', 'hectare'],
      ['acre', 'acre', 'acre', 'acre'],
      ['square-foot', 'ft²', 'pé quadrado', 'square foot'],
    ],
  },
];

describe('catálogo de unidades', () => {
  it('declara as seis categorias aprovadas, na ordem de PRODUCT.md §3', () => {
    expect(CATEGORIES.map((category) => category.id)).toEqual([
      'length',
      'mass',
      'temperature',
      'volume',
      'speed',
      'area',
    ]);
  });

  it('declara exatamente as 33 unidades aprovadas, com identificador, símbolo e nomes', () => {
    const actual = CATEGORIES.map((category) => ({
      id: category.id,
      defaultFrom: category.defaultFrom,
      defaultTo: category.defaultTo,
      units: category.units.map(
        (unit) => [unit.id, unit.symbol, unit.names['pt-BR'], unit.names.en] as const,
      ),
    }));

    expect(actual).toEqual(EXPECTED_CATALOG);
  });

  it('não repete identificadores de unidade entre categorias', () => {
    const ids = ALL_UNITS.map((unit) => unit.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(ids.length).toBe(33);
  });

  it('associa cada unidade à sua categoria', () => {
    for (const category of CATEGORIES) {
      for (const unit of category.units) {
        expect(getCategoryOfUnit(unit.id).id).toBe(category.id);
      }
    }
  });

  it('define o par padrão de cada categoria dentro da própria categoria (PRODUCT.md §4)', () => {
    const expectedPairs: Record<string, { from: string; to: string }> = {
      length: { from: 'meter', to: 'foot' },
      mass: { from: 'kilogram', to: 'pound' },
      temperature: { from: 'celsius', to: 'fahrenheit' },
      volume: { from: 'liter', to: 'us-gallon' },
      speed: { from: 'kilometer-per-hour', to: 'mile-per-hour' },
      area: { from: 'square-meter', to: 'square-foot' },
    };

    for (const category of CATEGORIES) {
      const pair = getDefaultPair(category.id);
      expect(pair).toEqual(expectedPairs[category.id]);
      expect(getCategoryOfUnit(pair.from).id).toBe(category.id);
      expect(getCategoryOfUnit(pair.to).id).toBe(category.id);
    }
  });

  it('soma 199 combinações origem × destino, incluindo unidade para ela mesma', () => {
    const perCategory = CATEGORIES.map((category) => ({
      id: category.id,
      units: category.units.length,
      combinations: category.units.length ** 2,
    }));

    expect(perCategory).toEqual([
      { id: 'length', units: 8, combinations: 64 },
      { id: 'mass', units: 6, combinations: 36 },
      { id: 'temperature', units: 3, combinations: 9 },
      { id: 'volume', units: 5, combinations: 25 },
      { id: 'speed', units: 4, combinations: 16 },
      { id: 'area', units: 7, combinations: 49 },
    ]);

    expect(perCategory.reduce((total, item) => total + item.combinations, 0)).toBe(199);
  });

  it('usa modelo afim apenas em temperatura', () => {
    const affineCategories = CATEGORIES.filter((category) =>
      category.units.some((unit) => unit.kind === 'affine'),
    ).map((category) => category.id);

    expect(affineCategories).toEqual(['temperature']);
    for (const unit of getCategory('temperature').units) {
      expect(unit.kind).toBe('affine');
    }
  });

  it('declara fatores lineares positivos e finitos', () => {
    for (const category of CATEGORIES) {
      for (const unit of category.units) {
        if (unit.kind !== 'linear') {
          continue;
        }
        expect({ id: unit.id, positive: unit.factorToBase > 0 }).toEqual({
          id: unit.id,
          positive: true,
        });
        expect(Number.isFinite(unit.factorToBase)).toBe(true);
      }
    }
  });

  it('rejeita identificadores desconhecidos', () => {
    expect(() => getUnit('parsec')).toThrow('Unidade desconhecida: parsec');
    expect(() => getCategory('time')).toThrow('Categoria desconhecida: time');
    expect(() => getCategoryOfUnit('parsec')).toThrow('Unidade desconhecida: parsec');
  });
});
