/**
 * Limites e validação física — TESTING.md §3.3.
 */

import { CATEGORIES, getCategory } from '../../src/core/units/catalog';
import {
  ABSOLUTE_ZERO_KELVIN,
  isPresentable,
  validateSourceValue,
} from '../../src/core/validation/validation';

const NON_TEMPERATURE_UNITS = CATEGORIES.filter(
  (category) => category.id !== 'temperature',
).flatMap((category) => category.units);

describe('validação de entrada', () => {
  it('rejeita negativos em todas as categorias exceto temperatura (D-016)', () => {
    expect(NON_TEMPERATURE_UNITS.length).toBe(30);

    for (const unit of NON_TEMPERATURE_UNITS) {
      expect({ unit: unit.id, issue: validateSourceValue(-1, unit.id) }).toEqual({
        unit: unit.id,
        issue: 'negative-not-allowed',
      });
      expect(validateSourceValue(0, unit.id)).toBeNull();
      expect(validateSourceValue(1, unit.id)).toBeNull();
    }
  });

  it('aceita negativos em temperatura (D-016), respeitando o zero absoluto', () => {
    expect(validateSourceValue(-1, 'celsius')).toBeNull();
    expect(validateSourceValue(-40, 'celsius')).toBeNull();
    expect(validateSourceValue(-1, 'fahrenheit')).toBeNull();
    expect(validateSourceValue(-40, 'fahrenheit')).toBeNull();

    // Em kelvin o zero absoluto coincide com o zero, então nenhum negativo
    // é fisicamente válido: a regra de sinal é irrelevante nessa unidade.
    expect(validateSourceValue(-1, 'kelvin')).toBe('below-absolute-zero');
  });

  it('rejeita temperatura abaixo do zero absoluto', () => {
    expect(validateSourceValue(-273.15, 'celsius')).toBeNull();
    expect(validateSourceValue(-273.1500000001, 'celsius')).toBe('below-absolute-zero');
    expect(validateSourceValue(-274, 'celsius')).toBe('below-absolute-zero');

    expect(validateSourceValue(-459.67, 'fahrenheit')).toBeNull();
    expect(validateSourceValue(-459.68, 'fahrenheit')).toBe('below-absolute-zero');

    expect(validateSourceValue(0, 'kelvin')).toBeNull();
    expect(validateSourceValue(-0.0001, 'kelvin')).toBe('below-absolute-zero');
    expect(validateSourceValue(-273.15, 'kelvin')).toBe('below-absolute-zero');
  });

  it('não trata o zero negativo como negativo', () => {
    expect(validateSourceValue(-0, 'meter')).toBeNull();
    expect(validateSourceValue(-0, 'kelvin')).toBeNull();
    expect(Object.is(-0, 0)).toBe(false);
  });

  it('rejeita valores não finitos em qualquer unidade', () => {
    const notFinite = [Number.NaN, Number.POSITIVE_INFINITY, Number.NEGATIVE_INFINITY];

    for (const category of CATEGORIES) {
      for (const unit of category.units) {
        for (const value of notFinite) {
          expect({ unit: unit.id, issue: validateSourceValue(value, unit.id) }).toEqual({
            unit: unit.id,
            issue: 'not-finite',
          });
        }
      }
    }
  });

  it('rejeita unidades desconhecidas', () => {
    expect(() => validateSourceValue(1, 'parsec')).toThrow('Unidade desconhecida: parsec');
  });

  it('define o zero absoluto na unidade-base de temperatura', () => {
    expect(ABSOLUTE_ZERO_KELVIN).toBe(0);
  });
});

describe('apresentabilidade do resultado', () => {
  it('aceita apenas valores finitos (PRODUCT.md §6)', () => {
    expect(isPresentable(0)).toBe(true);
    expect(isPresentable(-273.15)).toBe(true);
    expect(isPresentable(1e308)).toBe(true);
    expect(isPresentable(Number.NaN)).toBe(false);
    expect(isPresentable(Number.POSITIVE_INFINITY)).toBe(false);
    expect(isPresentable(Number.NEGATIVE_INFINITY)).toBe(false);
  });
});
