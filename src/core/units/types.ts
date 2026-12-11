/**
 * Tipos do domínio de unidades.
 *
 * Módulo puro: não importa React, React Native, Expo nem nenhuma API de UI.
 */

import type { LocaleId } from '../locale';

/** Identificadores de categoria aprovados (PRODUCT.md §3, D-007). */
export type CategoryId = 'length' | 'mass' | 'temperature' | 'volume' | 'speed' | 'area';

/** Nome completo da unidade em cada idioma (P-007, aprovada em 2026-12-11). */
export type LocalizedNames = Readonly<Record<LocaleId, string>>;

interface UnitBase {
  /** Identificador estável, independente de idioma e de exibição. */
  readonly id: string;
  /** Símbolo conforme PRODUCT.md §3. */
  readonly symbol: string;
  readonly names: LocalizedNames;
}

/**
 * Unidade linear: o valor na unidade-base é `value × factorToBase`.
 */
export interface LinearUnit extends UnitBase {
  readonly kind: 'linear';
  readonly factorToBase: number;
}

/**
 * Unidade afim — usada apenas por temperatura, cuja unidade-base é o kelvin.
 *
 * O modelo usa um ponto de referência e uma inclinação **racional** para
 * preservar a ordem exata das operações das fórmulas aprovadas
 * (TECHNICAL.md §5):
 *
 *   base  = ((value − referenceValue) × scaleNumerator) / scaleDenominator + referenceBase
 *   value = ((base − referenceBase) × scaleDenominator) / scaleNumerator + referenceValue
 *
 * A inclinação é um par racional, e não um `scale` já dividido, porque a
 * ordem das operações altera o resultado. Medido contra aritmética racional
 * exata, `((v − 32) × 5) / 9` é exato em 969 de 2001 entradas decimais de
 * −460 °F a 940 °F e fica mais próximo do valor exato em 242 casos; a
 * variante `(v − 32) × (5 / 9)`, com a divisão feita antes, acerta 943 e é
 * melhor em apenas 97. Em K → °F a diferença é maior: 866 contra 621.
 */
export interface AffineUnit extends UnitBase {
  readonly kind: 'affine';
  /** Valor nesta unidade que corresponde a `referenceBase`. */
  readonly referenceValue: number;
  /** Valor na unidade-base correspondente a `referenceValue`. */
  readonly referenceBase: number;
  readonly scaleNumerator: number;
  readonly scaleDenominator: number;
}

export type Unit = LinearUnit | AffineUnit;

/** Categoria: lista ordenada de unidades e par padrão (D-009). */
export interface Category {
  readonly id: CategoryId;
  readonly units: readonly Unit[];
  readonly defaultFrom: string;
  readonly defaultTo: string;
}

/** Par origem/destino padrão de uma categoria. */
export interface UnitPair {
  readonly from: string;
  readonly to: string;
}
