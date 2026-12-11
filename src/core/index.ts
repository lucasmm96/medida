/**
 * API pública do motor de conversão.
 *
 * Tudo aqui é puro: nenhum módulo de `src/core` importa React, React Native,
 * Expo ou componente de UI — restrição verificada pelo lint
 * (`no-restricted-imports` em `eslint.config.js`).
 */

export { getLocaleSeparators, LOCALE_SEPARATORS, SUPPORTED_LOCALES } from './locale';
export type { LocaleId, LocaleSeparators } from './locale';

export { ALL_UNITS, CATEGORIES, getCategory, getCategoryOfUnit, getDefaultPair, getUnit } from './units/catalog';
export type { UnitId } from './units/catalog';
export type {
  AffineUnit,
  Category,
  CategoryId,
  LinearUnit,
  LocalizedNames,
  Unit,
  UnitPair,
} from './units/types';

export { convert, fromBase, toBase } from './conversion/convert';
export { convertInput } from './conversion/convert-input';
export type { ConversionIssue, ConversionResult, ConversionStatus } from './conversion/convert-input';

export { ABSOLUTE_ZERO_KELVIN, isPresentable, validateSourceValue } from './validation/validation';
export type { ValidationIssue } from './validation/validation';

export { normalizeInputText, parseNumber } from './number-format/parse';
export type { ParseResult, ParseStatus } from './number-format/parse';

export { retranslateNumber } from './number-format/retranslate';

export {
  formatNumber,
  formatPlainNumber,
  formatValueWithUnit,
  roundForDisplay,
  SCIENTIFIC_LOWER_THRESHOLD,
  SCIENTIFIC_UPPER_THRESHOLD,
  SIGNIFICANT_DIGITS,
  usesScientificNotation,
} from './number-format/format';
