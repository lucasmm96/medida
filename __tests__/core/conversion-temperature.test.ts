/**
 * Conversões de temperatura — TESTING.md §3.2.
 *
 * Os pontos canônicos são exatos no modelo afim do catálogo e usam `toBe`.
 * Valores não canônicos usam a tolerância de temperatura de `./tolerance`.
 */

import { convert, toBase } from '../../src/core/conversion/convert';
import { getCategory, getUnit } from '../../src/core/units/catalog';
import { expectTemperature } from './tolerance';

describe('conversões de temperatura', () => {
  it('reproduz os pontos canônicos exatamente', () => {
    // Celsius ↔ Fahrenheit
    expect(convert(0, 'celsius', 'fahrenheit')).toBe(32);
    expect(convert(100, 'celsius', 'fahrenheit')).toBe(212);
    expect(convert(-40, 'celsius', 'fahrenheit')).toBe(-40);
    expect(convert(37, 'celsius', 'fahrenheit')).toBe(98.6);
    expect(convert(32, 'fahrenheit', 'celsius')).toBe(0);
    expect(convert(212, 'fahrenheit', 'celsius')).toBe(100);
    expect(convert(98.6, 'fahrenheit', 'celsius')).toBe(37);

    // Celsius ↔ Kelvin
    expect(convert(0, 'celsius', 'kelvin')).toBe(273.15);
    expect(convert(100, 'celsius', 'kelvin')).toBe(373.15);
    expect(convert(-273.15, 'celsius', 'kelvin')).toBe(0);
    expect(convert(0, 'kelvin', 'celsius')).toBe(-273.15);
    expect(convert(273.15, 'kelvin', 'celsius')).toBe(0);
    expect(convert(373.15, 'kelvin', 'celsius')).toBe(100);

    // Fahrenheit ↔ Kelvin
    expect(convert(32, 'fahrenheit', 'kelvin')).toBe(273.15);
    expect(convert(212, 'fahrenheit', 'kelvin')).toBe(373.15);
    expect(convert(-459.67, 'fahrenheit', 'kelvin')).toBe(0);
    expect(convert(273.15, 'kelvin', 'fahrenheit')).toBe(32);
    expect(convert(373.15, 'kelvin', 'fahrenheit')).toBe(212);
  });

  it('trata o zero absoluto como o mesmo ponto físico nas três unidades', () => {
    expect(toBase(getUnit('celsius'), -273.15)).toBe(0);
    expect(toBase(getUnit('fahrenheit'), -459.67)).toBe(0);
    expect(toBase(getUnit('kelvin'), 0)).toBe(0);

    expectTemperature(convert(0, 'kelvin', 'fahrenheit'), -459.67, '0 K em °F');
    expectTemperature(convert(0, 'kelvin', 'celsius'), -273.15, '0 K em °C');
    expectTemperature(convert(-459.67, 'fahrenheit', 'celsius'), -273.15, '-459,67 °F em °C');
  });

  it('cobre todos os 9 pares de temperatura', () => {
    const units = getCategory('temperature').units.map((unit) => unit.id);
    expect(units).toEqual(['celsius', 'fahrenheit', 'kelvin']);

    for (const from of units) {
      for (const to of units) {
        const result = convert(20, from, to);
        expect({ pair: `${from}→${to}`, finite: Number.isFinite(result) }).toEqual({
          pair: `${from}→${to}`,
          finite: true,
        });
      }
    }
  });

  it('mantém ida e volta dentro da tolerância de temperatura', () => {
    const units = getCategory('temperature').units.map((unit) => unit.id);
    const values = [0, 1, -40, 20, 37, 98.6, 100, 273.15, -273.15, 1e6];

    for (const from of units) {
      for (const to of units) {
        for (const value of values) {
          const back = convert(convert(value, from, to), to, from);
          expectTemperature(back, value, `${from}→${to}→${from} com ${value}`);
        }
      }
    }
  });

  it('preserva o valor quando a unidade não muda', () => {
    const inexact = 0.1 + 0.2;
    for (const unit of getCategory('temperature').units) {
      expect(convert(inexact, unit.id, unit.id)).toBe(inexact);
    }
  });

  it('não arredonda valores intermediários: 36,6 °C não vira 97,88 exato', () => {
    // O valor exato de 36,6 °C em °F é 97,88, mas a aritmética binária produz
    // 97,88000000000004. O motor deve devolver o valor de precisão plena e
    // deixar o arredondamento para a apresentação (PRODUCT.md §6).
    const result = convert(36.6, 'celsius', 'fahrenheit');
    expect(result).not.toBe(97.88);
    expectTemperature(result, 97.88, '36,6 °C em °F');
  });
});
