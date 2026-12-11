/**
 * Matriz completa de conversões intra-categoria — TESTING.md §2 e CORE-011.
 *
 * Percorre as 199 combinações origem × destino das seis categorias, incluindo
 * unidade para ela mesma.
 */

import { convert } from '../../src/core/conversion/convert';
import { CATEGORIES } from '../../src/core/units/catalog';
import type { CategoryId } from '../../src/core/units/types';
import { expectLinear, expectTemperature } from './tolerance';

/**
 * Valores representativos por categoria. Em temperatura todos são válidos nas
 * três unidades (≥ zero absoluto em qualquer uma delas).
 */
const REPRESENTATIVE_VALUES: Readonly<Record<CategoryId, readonly number[]>> = {
  length: [0, 1, 0.5, 123.456, 1e-3, 1e6, 9.99e9],
  mass: [0, 1, 0.5, 123.456, 1e-6, 1e6, 9.99e9],
  temperature: [0, 1, 100, 273.15, 1e6],
  volume: [0, 1, 0.5, 123.456, 1e-3, 1e6, 9.99e9],
  speed: [0, 1, 0.5, 123.456, 1e-3, 1e6, 9.99e9],
  area: [0, 1, 0.5, 123.456, 1e-3, 1e6, 9.99e9],
};

const PAIRS = CATEGORIES.flatMap((category) =>
  category.units.flatMap((from) =>
    category.units.map((to) => ({ categoryId: category.id, from, to })),
  ),
);

describe('matriz de conversões intra-categoria', () => {
  it('enumera as 199 combinações origem × destino', () => {
    expect(PAIRS.length).toBe(199);
    expect(
      CATEGORIES.map((category) => ({
        id: category.id,
        pairs: PAIRS.filter((pair) => pair.categoryId === category.id).length,
      })),
    ).toEqual([
      { id: 'length', pairs: 64 },
      { id: 'mass', pairs: 36 },
      { id: 'temperature', pairs: 9 },
      { id: 'volume', pairs: 25 },
      { id: 'speed', pairs: 16 },
      { id: 'area', pairs: 49 },
    ]);
  });

  it('produz resultado finito para todos os 199 pares e valores representativos', () => {
    let checked = 0;

    for (const { categoryId, from, to } of PAIRS) {
      for (const value of REPRESENTATIVE_VALUES[categoryId]) {
        const result = convert(value, from.id, to.id);
        checked += 1;
        expect({
          pair: `${from.id}→${to.id}`,
          value,
          finite: Number.isFinite(result),
        }).toEqual({ pair: `${from.id}→${to.id}`, value, finite: true });
        expect(Number.isNaN(result)).toBe(false);
      }
    }

    // 190 pares lineares com 7 valores cada, mais 9 pares de temperatura com 5.
    expect(checked).toBe(190 * 7 + 9 * 5);
    expect(checked).toBe(1375);
  });

  it('mantém ida e volta dentro da tolerância da categoria nos 199 pares', () => {
    for (const { categoryId, from, to } of PAIRS) {
      for (const value of REPRESENTATIVE_VALUES[categoryId]) {
        const back = convert(convert(value, from.id, to.id), to.id, from.id);
        const label = `${from.id}→${to.id}→${from.id} com ${value}`;

        if (categoryId === 'temperature') {
          expectTemperature(back, value, label);
        } else {
          expectLinear(back, value, label);
        }
      }
    }
  });

  it('devolve o valor inalterado quando origem e destino são a mesma unidade', () => {
    for (const { from, to } of PAIRS) {
      if (from.id !== to.id) {
        continue;
      }
      expect(convert(0.1 + 0.2, from.id, to.id)).toBe(0.1 + 0.2);
      expect(convert(-273.15, from.id, to.id)).toBe(-273.15);
    }
  });

  it('nunca converte entre categorias diferentes', () => {
    const categoryOf = new Map<string, string>();
    for (const category of CATEGORIES) {
      for (const unit of category.units) {
        categoryOf.set(unit.id, category.id);
      }
    }

    for (const { from, to } of PAIRS) {
      expect(categoryOf.get(from.id)).toBe(categoryOf.get(to.id));
    }
  });
});
