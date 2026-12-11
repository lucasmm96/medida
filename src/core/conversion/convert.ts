/**
 * Conversão matemática pura entre unidades da mesma categoria.
 *
 * Módulo puro: não importa React, React Native, Expo nem nenhuma API de UI.
 *
 * **Precisão.** O cálculo percorre a unidade-base, em `double` IEEE-754 de
 * precisão plena, e **não arredonda valores intermediários** (PRODUCT.md §6).
 * Uma conversão linear arredonda no máximo duas vezes — uma ao entrar na
 * unidade-base e outra ao sair. Temperatura usa a fórmula afim exata do
 * catálogo. O arredondamento para apresentação pertence a `number-format`.
 */

import { getCategoryOfUnit, getUnit } from '../units/catalog';
import type { Unit } from '../units/types';

/**
 * Converte um valor desta unidade para a unidade-base da categoria.
 *
 * Não valida limites físicos nem finitude: essas regras pertencem a
 * `core/validation`.
 */
export function toBase(unit: Unit, value: number): number {
  if (unit.kind === 'linear') {
    return value * unit.factorToBase;
  }
  return (
    ((value - unit.referenceValue) * unit.scaleNumerator) / unit.scaleDenominator +
    unit.referenceBase
  );
}

/**
 * Converte um valor da unidade-base da categoria para esta unidade.
 *
 * É a operação inversa de `toBase`.
 */
export function fromBase(unit: Unit, base: number): number {
  if (unit.kind === 'linear') {
    return base / unit.factorToBase;
  }
  return (
    ((base - unit.referenceBase) * unit.scaleDenominator) / unit.scaleNumerator +
    unit.referenceValue
  );
}

/**
 * Converte `value` da unidade `fromUnitId` para a unidade `toUnitId`.
 *
 * A conversão de uma unidade para ela mesma devolve o valor **inalterado**,
 * sem passar pela unidade-base (PRODUCT.md §5.2).
 *
 * @throws RangeError se `value` não for finito.
 * @throws Error se alguma unidade não existir no catálogo ou se as unidades
 *   pertencerem a categorias diferentes — conversão entre categorias está
 *   fora do escopo aprovado (PRODUCT.md §12).
 */
export function convert(value: number, fromUnitId: string, toUnitId: string): number {
  if (!Number.isFinite(value)) {
    throw new RangeError(`Valor de entrada não finito: ${String(value)}`);
  }

  const from = getUnit(fromUnitId);
  const to = getUnit(toUnitId);

  const fromCategory = getCategoryOfUnit(from.id);
  const toCategory = getCategoryOfUnit(to.id);
  if (fromCategory.id !== toCategory.id) {
    throw new Error(
      `Conversão entre categorias não é suportada: ${fromCategory.id} → ${toCategory.id}`,
    );
  }

  if (from.id === to.id) {
    return value;
  }

  return fromBase(to, toBase(from, value));
}
