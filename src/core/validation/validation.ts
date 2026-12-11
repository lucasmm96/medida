/**
 * Validação física e numérica da entrada.
 *
 * Módulo puro: não importa React, React Native, Expo nem nenhuma API de UI.
 *
 * Regras aprovadas:
 * - D-016: valores negativos são permitidos somente em temperatura.
 * - PRODUCT.md §5.2: temperatura não pode ficar abaixo do zero absoluto.
 * - PRODUCT.md §5.2 e §6: resultados não finitos nunca são apresentados.
 */

import { toBase } from '../conversion/convert';
import { getCategoryOfUnit, getUnit } from '../units/catalog';

/** Zero absoluto na unidade-base de temperatura (kelvin). */
export const ABSOLUTE_ZERO_KELVIN = 0;

export type ValidationIssue = 'not-finite' | 'negative-not-allowed' | 'below-absolute-zero';

/**
 * Indica se o valor pode ser apresentado (PRODUCT.md §6).
 *
 * `NaN` e infinito nunca são exibidos; o chamador deve tratar o resultado
 * não finito como fora dos limites suportados.
 */
export function isPresentable(value: number): boolean {
  return Number.isFinite(value);
}

/**
 * Valida o valor digitado na unidade de origem.
 *
 * Devolve `null` quando o valor é aceitável, ou o motivo da rejeição.
 *
 * O zero absoluto é comparado sem tolerância: a definição é exata
 * (0 K = −273,15 °C = −459,67 °F) e o modelo afim do catálogo devolve
 * exatamente 0 K nesses três valores. O zero negativo (`-0`) não é tratado
 * como negativo, pois `-0` e `0` são o mesmo número.
 *
 * @throws Error se `unitId` não existir no catálogo.
 */
export function validateSourceValue(value: number, unitId: string): ValidationIssue | null {
  if (!Number.isFinite(value)) {
    return 'not-finite';
  }

  const unit = getUnit(unitId);
  const category = getCategoryOfUnit(unit.id);

  if (category.id !== 'temperature') {
    return value < 0 ? 'negative-not-allowed' : null;
  }

  return toBase(unit, value) < ABSOLUTE_ZERO_KELVIN ? 'below-absolute-zero' : null;
}
