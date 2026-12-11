/**
 * Conversões lineares — TESTING.md §3.2.
 *
 * Os fatores de referência vêm de TECHNICAL.md §5 e das definições exatas das
 * unidades. Onde a definição é um decimal finito, a conversão de 1 unidade
 * para a unidade-base é uma única operação e o resultado é exato — por isso
 * esses casos usam `toBe` e não tolerância.
 */

import { convert } from '../../src/core/conversion/convert';
import { CATEGORIES } from '../../src/core/units/catalog';
import { expectLinear } from './tolerance';

/** [unidade, unidade-base da categoria, fator exato para a unidade-base] */
const DEFINITIONS: readonly (readonly [string, string, number])[] = [
  ['millimeter', 'meter', 0.001],
  ['centimeter', 'meter', 0.01],
  ['kilometer', 'meter', 1000],
  ['inch', 'meter', 0.0254],
  ['foot', 'meter', 0.3048],
  ['yard', 'meter', 0.9144],
  ['mile', 'meter', 1609.344],
  ['milligram', 'kilogram', 1e-6],
  ['gram', 'kilogram', 0.001],
  ['tonne', 'kilogram', 1000],
  ['ounce', 'kilogram', 0.028349523125],
  ['pound', 'kilogram', 0.45359237],
  ['milliliter', 'liter', 0.001],
  ['cubic-meter', 'liter', 1000],
  ['us-gallon', 'liter', 3.785411784],
  ['us-fluid-ounce', 'liter', 0.0295735295625],
  ['kilometer-per-hour', 'meter-per-second', 1000 / 3600],
  ['mile-per-hour', 'meter-per-second', 0.44704],
  ['knot', 'meter-per-second', 1852 / 3600],
  ['square-millimeter', 'square-meter', 1e-6],
  ['square-centimeter', 'square-meter', 0.0001],
  ['square-kilometer', 'square-meter', 1e6],
  ['hectare', 'square-meter', 10000],
  ['acre', 'square-meter', 4046.8564224],
  ['square-foot', 'square-meter', 0.09290304],
];

const LINEAR_CATEGORIES = CATEGORIES.filter((category) => category.id !== 'temperature');

describe('conversões lineares', () => {
  it('declara um fator exato para cada unidade não-base das categorias lineares', () => {
    const declared = DEFINITIONS.map(([unit]) => unit).sort();
    const expected = LINEAR_CATEGORIES.flatMap((category) =>
      category.units
        .filter((unit) => unit.kind === 'linear' && unit.factorToBase !== 1)
        .map((unit) => unit.id),
    ).sort();

    expect(declared).toEqual(expected);
  });

  it('converte cada unidade para a base pelo fator exato da definição', () => {
    for (const [unitId, baseId, factor] of DEFINITIONS) {
      expect(convert(1, unitId, baseId)).toBe(factor);
      expect(convert(2.5, unitId, baseId)).toBe(2.5 * factor);
    }
  });

  it('inverte os fatores definidos', () => {
    for (const [unitId, baseId, factor] of DEFINITIONS) {
      expect(convert(factor, baseId, unitId)).toBe(1);
      expectLinear(convert(1, baseId, unitId), 1 / factor, `${baseId} → ${unitId} com 1`);
    }
  });

  it('reproduz as referências de TECHNICAL.md §5', () => {
    expect(convert(1, 'inch', 'meter')).toBe(0.0254);
    expect(convert(1, 'mile', 'meter')).toBe(1609.344);
    expect(convert(1, 'pound', 'kilogram')).toBe(0.45359237);
    expect(convert(1, 'us-gallon', 'liter')).toBe(3.785411784);
    expect(convert(1, 'acre', 'square-meter')).toBe(4046.8564224);
    expectLinear(convert(1, 'knot', 'kilometer-per-hour'), 1.852, '1 kn em km/h');
    expectLinear(convert(1, 'mile', 'kilometer'), 1.609344, '1 mi em km');
    expectLinear(convert(60, 'mile-per-hour', 'kilometer-per-hour'), 96.56064, '60 mph em km/h');
    expectLinear(convert(1, 'mile-per-hour', 'kilometer-per-hour'), 1.609344, '1 mph em km/h');
  });

  it('preserva o zero', () => {
    for (const category of LINEAR_CATEGORIES) {
      for (const from of category.units) {
        for (const to of category.units) {
          expect(convert(0, from.id, to.id)).toBe(0);
        }
      }
    }
  });

  it('preserva o sinal', () => {
    for (const category of LINEAR_CATEGORIES) {
      for (const from of category.units) {
        for (const to of category.units) {
          const negative = convert(-5, from.id, to.id);
          const positive = convert(5, from.id, to.id);
          expect({ pair: `${from.id}→${to.id}`, symmetric: negative === -positive }).toEqual({
            pair: `${from.id}→${to.id}`,
            symmetric: true,
          });
        }
      }
    }
  });

  it('converte uma unidade para ela mesma sem alterar o valor', () => {
    const inexact = 0.1 + 0.2; // 0.30000000000000004
    for (const category of CATEGORIES) {
      for (const unit of category.units) {
        expect(convert(inexact, unit.id, unit.id)).toBe(inexact);
        expect(convert(1e-300, unit.id, unit.id)).toBe(1e-300);
      }
    }
  });

  it('rejeita conversão entre categorias diferentes', () => {
    expect(() => convert(1, 'meter', 'kilogram')).toThrow(
      'Conversão entre categorias não é suportada: length → mass',
    );
    expect(() => convert(1, 'celsius', 'liter')).toThrow(
      'Conversão entre categorias não é suportada: temperature → volume',
    );
  });

  it('rejeita unidades desconhecidas', () => {
    expect(() => convert(1, 'parsec', 'meter')).toThrow('Unidade desconhecida: parsec');
    expect(() => convert(1, 'meter', 'parsec')).toThrow('Unidade desconhecida: parsec');
  });

  it('rejeita valores não finitos na entrada', () => {
    expect(() => convert(Number.NaN, 'meter', 'foot')).toThrow(RangeError);
    expect(() => convert(Number.POSITIVE_INFINITY, 'meter', 'foot')).toThrow(RangeError);
    expect(() => convert(Number.NEGATIVE_INFINITY, 'meter', 'foot')).toThrow(RangeError);
  });

  it('sinaliza estouro como resultado não finito, sem mascará-lo', () => {
    expect(convert(1e308, 'meter', 'millimeter')).toBe(Number.POSITIVE_INFINITY);
  });
});
