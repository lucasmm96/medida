/**
 * Formatação de números para apresentação (PRODUCT.md §6).
 *
 * Módulo puro: não importa React, React Native, Expo nem nenhuma API de UI.
 *
 * **Arredondamento.** A apresentação usa até 8 algarismos significativos,
 * obtidos por `toExponential(7)`, que arredonda a expansão decimal **exata**
 * do `double` em uma única operação — sem arredondamento duplo. Empates vão
 * para longe do zero (meio para cima), aprovado em 2026-12-11 (P-005).
 * Nenhum valor intermediário da conversão é arredondado.
 *
 * **Notação científica.** A decisão é tomada sobre o valor **já arredondado**,
 * e não sobre o valor original. É o que faz `999999999999,9` — que com 8
 * algarismos significativos vale exatamente 10¹² — ser apresentado como
 * `1 × 10¹²` em vez de uma forma decimal.
 *
 * **Forma escolhida** (2026-12-11): `1,2345679 × 10⁻⁷`, com `×` e expoente em
 * sobrescrito. A cobertura desses glifos pela fonte do Android **não foi
 * verificada**: não há arquivos de fonte, emulador ou dispositivo no ambiente
 * atual. Precisa de conferência em dispositivo antes da publicação.
 */

import { getLocaleSeparators, type LocaleId } from '../locale';
import { getUnit } from '../units/catalog';

/** Algarismos significativos apresentados (D-014). */
export const SIGNIFICANT_DIGITS = 8;

/** Abaixo deste módulo, e diferente de zero, usa-se notação científica (D-015). */
export const SCIENTIFIC_LOWER_THRESHOLD = 1e-6;

/** A partir deste módulo usa-se notação científica (D-015). */
export const SCIENTIFIC_UPPER_THRESHOLD = 1e12;

const MULTIPLICATION_SIGN = '×';
const SUPERSCRIPT_MINUS = '⁻';
const SUPERSCRIPT_DIGITS = ['⁰', '¹', '²', '³', '⁴', '⁵', '⁶', '⁷', '⁸', '⁹'];

interface DecimalParts {
  readonly sign: '' | '-';
  /** Algarismos significativos, sem zeros à direita e sem separador. */
  readonly digits: string;
  /** Expoente da forma `d,ddddddd × 10^expoente`. */
  readonly exponent: number;
}

/**
 * Arredonda para apresentação, mantendo `SIGNIFICANT_DIGITS` algarismos.
 *
 * É o valor que PRODUCT.md §5.5 determina usar como nova origem na inversão
 * (D-017): "o número apresentado/arredondado, não o valor interno de maior
 * precisão".
 *
 * @throws RangeError se `value` não for finito — o motor nunca apresenta
 *   `NaN` nem infinito (PRODUCT.md §6).
 */
export function roundForDisplay(value: number): number {
  if (!Number.isFinite(value)) {
    throw new RangeError(`Não é possível apresentar um valor não finito: ${String(value)}`);
  }
  if (value === 0) {
    return 0; // normaliza o zero negativo
  }
  return Number(value.toExponential(SIGNIFICANT_DIGITS - 1));
}

/** Indica se o valor já arredondado deve ser apresentado em notação científica. */
export function usesScientificNotation(roundedValue: number): boolean {
  if (roundedValue === 0) {
    return false;
  }
  const magnitude = Math.abs(roundedValue);
  return magnitude < SCIENTIFIC_LOWER_THRESHOLD || magnitude >= SCIENTIFIC_UPPER_THRESHOLD;
}

function decompose(roundedValue: number): DecimalParts {
  const exponential = roundedValue.toExponential(SIGNIFICANT_DIGITS - 1);
  const [mantissa = '', exponentText = '0'] = exponential.split('e');
  const sign: '' | '-' = mantissa.startsWith('-') ? '-' : '';
  const trimmedDigits = mantissa.replace('-', '').replace('.', '').replace(/0+$/, '');

  return {
    sign,
    digits: trimmedDigits === '' ? '0' : trimmedDigits,
    exponent: Number(exponentText),
  };
}

function groupThousands(digits: string, groupSeparator: string): string {
  if (digits.length <= 3) {
    return digits;
  }

  let grouped = '';
  for (let index = 0; index < digits.length; index += 1) {
    const digitsToTheRight = digits.length - index;
    if (index > 0 && digitsToTheRight % 3 === 0) {
      grouped += groupSeparator;
    }
    grouped += digits.charAt(index);
  }
  return grouped;
}

function formatPlain(parts: DecimalParts, decimalSeparator: string, groupSeparator: string): string {
  const pointPosition = parts.exponent + 1;

  let integerDigits: string;
  let fractionDigits: string;

  if (pointPosition <= 0) {
    integerDigits = '0';
    fractionDigits = '0'.repeat(-pointPosition) + parts.digits;
  } else if (pointPosition >= parts.digits.length) {
    integerDigits = parts.digits + '0'.repeat(pointPosition - parts.digits.length);
    fractionDigits = '';
  } else {
    integerDigits = parts.digits.slice(0, pointPosition);
    fractionDigits = parts.digits.slice(pointPosition);
  }

  const grouped = groupThousands(integerDigits, groupSeparator);
  const fraction = fractionDigits === '' ? '' : `${decimalSeparator}${fractionDigits}`;
  return `${parts.sign}${grouped}${fraction}`;
}

function formatSuperscriptExponent(exponent: number): string {
  const digits = String(Math.abs(exponent))
    .split('')
    .map((digit) => SUPERSCRIPT_DIGITS[Number(digit)] ?? '')
    .join('');

  return exponent < 0 ? `${SUPERSCRIPT_MINUS}${digits}` : digits;
}

function formatScientific(parts: DecimalParts, decimalSeparator: string): string {
  const integerDigit = parts.digits.slice(0, 1);
  const fractionDigits = parts.digits.slice(1);
  const mantissa =
    fractionDigits === '' ? integerDigit : `${integerDigit}${decimalSeparator}${fractionDigits}`;

  return `${parts.sign}${mantissa} ${MULTIPLICATION_SIGN} 10${formatSuperscriptExponent(parts.exponent)}`;
}

/**
 * Formata um valor para apresentação, aplicando a regra de notação científica
 * de PRODUCT.md §6.
 *
 * @throws RangeError se `value` não for finito.
 */
export function formatNumber(value: number, locale: LocaleId): string {
  const roundedValue = roundForDisplay(value);
  const { decimalSeparator, groupSeparator } = getLocaleSeparators(locale);
  const parts = decompose(roundedValue);

  if (usesScientificNotation(roundedValue)) {
    return formatScientific(parts, decimalSeparator);
  }
  return formatPlain(parts, decimalSeparator, groupSeparator);
}

/**
 * Formata um valor sempre em forma decimal, sem notação científica.
 *
 * Existe para a inversão (D-017): a nova origem precisa ser um texto que o
 * parser aceite de volta, e a notação científica é recusada na entrada. O
 * valor apresentado é o mesmo de `formatNumber` — só a notação muda.
 *
 * @throws RangeError se `value` não for finito.
 */
export function formatPlainNumber(value: number, locale: LocaleId): string {
  const roundedValue = roundForDisplay(value);
  const { decimalSeparator, groupSeparator } = getLocaleSeparators(locale);
  return formatPlain(decompose(roundedValue), decimalSeparator, groupSeparator);
}

/**
 * Formata número e símbolo da unidade, como na cópia de PRODUCT.md §5.6:
 * `328,084 ft`.
 *
 * @throws Error se `unitId` não existir no catálogo.
 * @throws RangeError se `value` não for finito.
 */
export function formatValueWithUnit(value: number, unitId: string, locale: LocaleId): string {
  return `${formatNumber(value, locale)} ${getUnit(unitId).symbol}`;
}
