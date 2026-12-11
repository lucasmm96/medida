/**
 * Catálogo aprovado das 33 unidades (PRODUCT.md §3, D-008) e os pares padrão
 * de cada categoria (PRODUCT.md §4, D-009).
 *
 * Módulo puro: não importa React, React Native, Expo nem nenhuma API de UI.
 *
 * **Critério dos fatores.** Cada fator é declarado como o literal decimal
 * exato da definição quando esta é um decimal finito, e como divisão de
 * inteiros exatos quando a definição é uma dízima (km/h e nó). Derivar um
 * fator por multiplicação introduz erro: `12 * 0.0254` resulta em
 * 0,30479999999999996, enquanto a definição exata de 1 ft é 0,3048; do mesmo
 * modo `3 * 0.3048` resulta em 0,9144000000000001 em vez de 0,9144.
 *
 * Unidades-base (TECHNICAL.md §5): metro, quilograma, kelvin, litro,
 * metro por segundo e metro quadrado.
 */

import type { AffineUnit, Category, LinearUnit, Unit } from './types';

/** Comprimento — unidade-base: metro. */
const LENGTH_UNITS = [
  {
    kind: 'linear',
    id: 'millimeter',
    symbol: 'mm',
    names: { 'pt-BR': 'milímetro', en: 'millimeter' },
    factorToBase: 0.001, // 1 mm = 0,001 m exato
  },
  {
    kind: 'linear',
    id: 'centimeter',
    symbol: 'cm',
    names: { 'pt-BR': 'centímetro', en: 'centimeter' },
    factorToBase: 0.01, // 1 cm = 0,01 m exato
  },
  {
    kind: 'linear',
    id: 'meter',
    symbol: 'm',
    names: { 'pt-BR': 'metro', en: 'meter' },
    factorToBase: 1,
  },
  {
    kind: 'linear',
    id: 'kilometer',
    symbol: 'km',
    names: { 'pt-BR': 'quilômetro', en: 'kilometer' },
    factorToBase: 1000, // 1 km = 1000 m exato
  },
  {
    kind: 'linear',
    id: 'inch',
    symbol: 'in',
    names: { 'pt-BR': 'polegada', en: 'inch' },
    factorToBase: 0.0254, // 1 in = 0,0254 m exato (definição internacional)
  },
  {
    kind: 'linear',
    id: 'foot',
    symbol: 'ft',
    names: { 'pt-BR': 'pé', en: 'foot' },
    factorToBase: 0.3048, // 1 ft = 0,3048 m exato
  },
  {
    kind: 'linear',
    id: 'yard',
    symbol: 'yd',
    names: { 'pt-BR': 'jarda', en: 'yard' },
    factorToBase: 0.9144, // 1 yd = 0,9144 m exato
  },
  {
    kind: 'linear',
    id: 'mile',
    symbol: 'mi',
    names: { 'pt-BR': 'milha', en: 'mile' },
    factorToBase: 1609.344, // 1 mi = 1.609,344 m exato
  },
] as const satisfies readonly LinearUnit[];

/** Massa — unidade-base: quilograma. */
const MASS_UNITS = [
  {
    kind: 'linear',
    id: 'milligram',
    symbol: 'mg',
    names: { 'pt-BR': 'miligrama', en: 'milligram' },
    factorToBase: 1e-6, // 1 mg = 0,000001 kg exato
  },
  {
    kind: 'linear',
    id: 'gram',
    symbol: 'g',
    names: { 'pt-BR': 'grama', en: 'gram' },
    factorToBase: 0.001, // 1 g = 0,001 kg exato
  },
  {
    kind: 'linear',
    id: 'kilogram',
    symbol: 'kg',
    names: { 'pt-BR': 'quilograma', en: 'kilogram' },
    factorToBase: 1,
  },
  {
    kind: 'linear',
    id: 'tonne',
    symbol: 't',
    names: { 'pt-BR': 'tonelada métrica', en: 'metric ton' },
    factorToBase: 1000, // 1 t = 1000 kg exato
  },
  {
    kind: 'linear',
    id: 'ounce',
    symbol: 'oz',
    names: { 'pt-BR': 'onça', en: 'ounce' },
    factorToBase: 0.028349523125, // 1 oz = 1/16 lb = 0,028349523125 kg exato
  },
  {
    kind: 'linear',
    id: 'pound',
    symbol: 'lb',
    names: { 'pt-BR': 'libra', en: 'pound' },
    factorToBase: 0.45359237, // 1 lb = 0,45359237 kg exato
  },
] as const satisfies readonly LinearUnit[];

/**
 * Temperatura — unidade-base: kelvin.
 *
 * Referências exatas: 0 °C = 273,15 K; 32 °F = 273,15 K; 0 K = 0 K.
 * Ver `AffineUnit` em `./types` para a justificativa do par racional.
 */
const TEMPERATURE_UNITS = [
  {
    kind: 'affine',
    id: 'celsius',
    symbol: '°C',
    names: { 'pt-BR': 'Celsius', en: 'Celsius' },
    referenceValue: 0,
    referenceBase: 273.15,
    scaleNumerator: 1,
    scaleDenominator: 1,
    // K = C + 273,15
  },
  {
    kind: 'affine',
    id: 'fahrenheit',
    symbol: '°F',
    names: { 'pt-BR': 'Fahrenheit', en: 'Fahrenheit' },
    referenceValue: 32,
    referenceBase: 273.15,
    scaleNumerator: 5,
    scaleDenominator: 9,
    // K = ((F − 32) × 5) / 9 + 273,15
  },
  {
    kind: 'affine',
    id: 'kelvin',
    symbol: 'K',
    names: { 'pt-BR': 'Kelvin', en: 'Kelvin' },
    referenceValue: 0,
    referenceBase: 0,
    scaleNumerator: 1,
    scaleDenominator: 1,
    // K = K
  },
] as const satisfies readonly AffineUnit[];

/** Volume — unidade-base: litro. */
const VOLUME_UNITS = [
  {
    kind: 'linear',
    id: 'milliliter',
    symbol: 'ml',
    names: { 'pt-BR': 'mililitro', en: 'milliliter' },
    factorToBase: 0.001, // 1 ml = 0,001 L exato
  },
  {
    kind: 'linear',
    id: 'liter',
    symbol: 'L',
    names: { 'pt-BR': 'litro', en: 'liter' },
    factorToBase: 1,
  },
  {
    kind: 'linear',
    id: 'cubic-meter',
    symbol: 'm³',
    names: { 'pt-BR': 'metro cúbico', en: 'cubic meter' },
    factorToBase: 1000, // 1 m³ = 1000 L exato
  },
  {
    kind: 'linear',
    id: 'us-gallon',
    symbol: 'gal',
    names: { 'pt-BR': 'galão americano', en: 'US gallon' },
    factorToBase: 3.785411784, // 1 gal US = 3,785411784 L exato
  },
  {
    kind: 'linear',
    id: 'us-fluid-ounce',
    symbol: 'fl oz',
    names: { 'pt-BR': 'onça fluida americana', en: 'US fluid ounce' },
    factorToBase: 0.0295735295625, // 1 fl oz US = 1/128 gal = 0,0295735295625 L exato
  },
] as const satisfies readonly LinearUnit[];

/** Velocidade — unidade-base: metro por segundo. */
const SPEED_UNITS = [
  {
    kind: 'linear',
    id: 'meter-per-second',
    symbol: 'm/s',
    names: { 'pt-BR': 'metro por segundo', en: 'meter per second' },
    factorToBase: 1,
  },
  {
    kind: 'linear',
    id: 'kilometer-per-hour',
    symbol: 'km/h',
    names: { 'pt-BR': 'quilômetro por hora', en: 'kilometer per hour' },
    // 1 km/h = 1000/3600 m/s = 5/18 m/s. Divisão de inteiros exatos,
    // corretamente arredondada — verificada idêntica a 5/18.
    factorToBase: 1000 / 3600,
  },
  {
    kind: 'linear',
    id: 'mile-per-hour',
    symbol: 'mph',
    names: { 'pt-BR': 'milha por hora', en: 'mile per hour' },
    factorToBase: 0.44704, // 1 mph = 1609,344/3600 = 0,44704 m/s exato
  },
  {
    kind: 'linear',
    id: 'knot',
    symbol: 'kn',
    names: { 'pt-BR': 'nó', en: 'knot' },
    // 1 kn = 1 milha náutica por hora = 1852/3600 m/s. Divisão de inteiros
    // exatos, corretamente arredondada — verificada idêntica a 463/900.
    factorToBase: 1852 / 3600,
  },
] as const satisfies readonly LinearUnit[];

/** Área — unidade-base: metro quadrado. */
const AREA_UNITS = [
  {
    kind: 'linear',
    id: 'square-millimeter',
    symbol: 'mm²',
    names: { 'pt-BR': 'milímetro quadrado', en: 'square millimeter' },
    factorToBase: 1e-6, // 1 mm² = (0,001 m)² = 0,000001 m² exato
  },
  {
    kind: 'linear',
    id: 'square-centimeter',
    symbol: 'cm²',
    names: { 'pt-BR': 'centímetro quadrado', en: 'square centimeter' },
    factorToBase: 0.0001, // 1 cm² = (0,01 m)² = 0,0001 m² exato
  },
  {
    kind: 'linear',
    id: 'square-meter',
    symbol: 'm²',
    names: { 'pt-BR': 'metro quadrado', en: 'square meter' },
    factorToBase: 1,
  },
  {
    kind: 'linear',
    id: 'square-kilometer',
    symbol: 'km²',
    names: { 'pt-BR': 'quilômetro quadrado', en: 'square kilometer' },
    factorToBase: 1e6, // 1 km² = (1000 m)² = 1.000.000 m² exato
  },
  {
    kind: 'linear',
    id: 'hectare',
    symbol: 'ha',
    names: { 'pt-BR': 'hectare', en: 'hectare' },
    factorToBase: 10000, // 1 ha = 10.000 m² exato
  },
  {
    kind: 'linear',
    id: 'acre',
    symbol: 'acre',
    names: { 'pt-BR': 'acre', en: 'acre' },
    factorToBase: 4046.8564224, // 1 acre = 43.560 ft² = 4.046,8564224 m² exato
  },
  {
    kind: 'linear',
    id: 'square-foot',
    symbol: 'ft²',
    names: { 'pt-BR': 'pé quadrado', en: 'square foot' },
    factorToBase: 0.09290304, // 1 ft² = (0,3048 m)² = 0,09290304 m² exato
  },
] as const satisfies readonly LinearUnit[];

/** As 33 unidades aprovadas, na ordem de PRODUCT.md §3. */
export const ALL_UNITS = [
  ...LENGTH_UNITS,
  ...MASS_UNITS,
  ...TEMPERATURE_UNITS,
  ...VOLUME_UNITS,
  ...SPEED_UNITS,
  ...AREA_UNITS,
] as const;

/** Identificador de unidade, derivado do catálogo. */
export type UnitId = (typeof ALL_UNITS)[number]['id'];

/** Categorias na ordem de PRODUCT.md §3, com o par padrão de §4. */
export const CATEGORIES: readonly Category[] = [
  { id: 'length', units: LENGTH_UNITS, defaultFrom: 'meter', defaultTo: 'foot' },
  { id: 'mass', units: MASS_UNITS, defaultFrom: 'kilogram', defaultTo: 'pound' },
  {
    id: 'temperature',
    units: TEMPERATURE_UNITS,
    defaultFrom: 'celsius',
    defaultTo: 'fahrenheit',
  },
  { id: 'volume', units: VOLUME_UNITS, defaultFrom: 'liter', defaultTo: 'us-gallon' },
  {
    id: 'speed',
    units: SPEED_UNITS,
    defaultFrom: 'kilometer-per-hour',
    defaultTo: 'mile-per-hour',
  },
  { id: 'area', units: AREA_UNITS, defaultFrom: 'square-meter', defaultTo: 'square-foot' },
];

const UNIT_BY_ID = new Map<string, Unit>(ALL_UNITS.map((unit): [string, Unit] => [unit.id, unit]));

const CATEGORY_BY_ID = new Map<string, Category>(
  CATEGORIES.map((category): [string, Category] => [category.id, category]),
);

const CATEGORY_OF_UNIT = new Map<string, Category>();
for (const category of CATEGORIES) {
  for (const unit of category.units) {
    CATEGORY_OF_UNIT.set(unit.id, category);
  }
}

/**
 * Busca uma unidade pelo identificador.
 *
 * Aceita `string` — e não apenas `UnitId` — para validar em runtime valores
 * que chegam sem garantia de tipo (parâmetros de rota, texto persistido).
 * Prefira `UnitId` nas chamadas internas.
 *
 * @throws Error se o identificador não existir no catálogo.
 */
export function getUnit(id: string): Unit {
  const unit = UNIT_BY_ID.get(id);
  if (unit === undefined) {
    throw new Error(`Unidade desconhecida: ${id}`);
  }
  return unit;
}

/**
 * Busca uma categoria pelo identificador.
 *
 * @throws Error se o identificador não existir no catálogo.
 */
export function getCategory(id: string): Category {
  const category = CATEGORY_BY_ID.get(id);
  if (category === undefined) {
    throw new Error(`Categoria desconhecida: ${id}`);
  }
  return category;
}

/**
 * Categoria à qual a unidade pertence.
 *
 * @throws Error se o identificador não existir no catálogo.
 */
export function getCategoryOfUnit(id: string): Category {
  const category = CATEGORY_OF_UNIT.get(id);
  if (category === undefined) {
    throw new Error(`Unidade desconhecida: ${id}`);
  }
  return category;
}

/**
 * Par origem/destino padrão de uma categoria (PRODUCT.md §4).
 *
 * @throws Error se o identificador não existir no catálogo.
 */
export function getDefaultPair(categoryId: string): { from: string; to: string } {
  const category = getCategory(categoryId);
  return { from: category.defaultFrom, to: category.defaultTo };
}
