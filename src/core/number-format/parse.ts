/**
 * Parsing de números localizados e estados transitórios de edição.
 *
 * Módulo puro: não importa React, React Native, Expo nem nenhuma API de UI.
 *
 * Regra aprovada em 2026-12-11 (P-003): parsing **estrito**. O separador de
 * milhar só é aceito em posição válida de agrupamento e a localidade ativa
 * nunca é inferida a partir do texto (D-031). Assim, `1.234` vale 1234 em
 * pt-BR e 1,234 em en — o mesmo texto, significados diferentes, decididos
 * apenas pela localidade ativa.
 *
 * Não é aceita notação científica na entrada (decidido em 2026-12-11): nem
 * `e` nem `×` são dígitos ou separadores da localidade.
 */

import { getLocaleSeparators, type LocaleId } from '../locale';

export type ParseStatus = 'empty' | 'incomplete' | 'invalid' | 'valid';

export type ParseResult =
  | { readonly status: 'empty' }
  | { readonly status: 'incomplete' }
  | { readonly status: 'invalid' }
  | { readonly status: 'valid'; readonly value: number };

/** Hífen ASCII, produzido pelo teclado numérico. */
const HYPHEN_MINUS = '-';

/**
 * Sinal de menos tipográfico (U+2212). Aceito porque o controle `+/−` de
 * temperatura (PRODUCT.md §5.2) pode inseri-lo no campo.
 */
const TYPOGRAPHIC_MINUS = '−';

function isMinusSign(character: string): boolean {
  return character === HYPHEN_MINUS || character === TYPOGRAPHIC_MINUS;
}

function isDigit(character: string): boolean {
  return character >= '0' && character <= '9';
}

/**
 * Interpreta o texto digitado na localidade ativa.
 *
 * - `empty`: campo vazio.
 * - `incomplete`: entrada que aguarda continuação — `-` isolado ou separador
 *   decimal sem dígitos depois. Não gera resultado nem erro (PRODUCT.md §5.2).
 * - `invalid`: texto que não é um número na localidade ativa.
 * - `valid`: número completo.
 *
 * O zero negativo é normalizado para zero: `-0` e `0` são o mesmo número.
 */
export function parseNumber(text: string, locale: LocaleId): ParseResult {
  const { decimalSeparator, groupSeparator } = getLocaleSeparators(locale);
  const trimmed = text.trim();

  if (trimmed === '') {
    return { status: 'empty' };
  }

  let body = trimmed;
  let negative = false;
  const firstCharacter = body.charAt(0);
  if (isMinusSign(firstCharacter)) {
    negative = true;
    body = body.slice(1);
  }

  if (body === '') {
    return { status: 'incomplete' };
  }

  for (const character of body) {
    const allowed =
      isDigit(character) || character === decimalSeparator || character === groupSeparator;
    if (!allowed) {
      return { status: 'invalid' };
    }
  }

  const decimalIndex = body.indexOf(decimalSeparator);
  if (decimalIndex !== body.lastIndexOf(decimalSeparator)) {
    return { status: 'invalid' };
  }

  const integerPart = decimalIndex >= 0 ? body.slice(0, decimalIndex) : body;
  const fractionPart = decimalIndex >= 0 ? body.slice(decimalIndex + 1) : null;

  if (fractionPart !== null && fractionPart === '') {
    return { status: 'incomplete' };
  }

  // A parte fracionária admite apenas dígitos: um separador de milhar depois
  // do separador decimal invalida a entrada (`1.234,5.6` não é número).
  if (fractionPart !== null && !/^\d+$/.test(fractionPart)) {
    return { status: 'invalid' };
  }

  if (integerPart.includes(groupSeparator)) {
    const groups = integerPart.split(groupSeparator);
    const firstGroup = groups[0] ?? '';
    const remainingGroups = groups.slice(1);
    const validFirstGroup = firstGroup.length >= 1 && firstGroup.length <= 3;
    const validRemainingGroups = remainingGroups.every((group) => group.length === 3);
    if (!validFirstGroup || !validRemainingGroups) {
      return { status: 'invalid' };
    }
  }

  const integerDigits = integerPart.split(groupSeparator).join('');
  const fractionDigits = fractionPart ?? '';
  const value = Number(`${negative ? '-' : ''}${integerDigits}.${fractionDigits}`);

  if (!Number.isFinite(value)) {
    return { status: 'invalid' };
  }

  return { status: 'valid', value: value === 0 ? 0 : value };
}

/**
 * Normaliza o texto ao perder o foco (D-032).
 *
 * Remove zeros à esquerda da parte inteira, preservando sinal, separador
 * decimal e todos os dígitos fracionários exatamente como digitados — não há
 * arredondamento nem reagrupamento.
 *
 * Dois casos ficam **inalterados**, por estarem fora do que D-032 autoriza:
 * texto que não é um número válido, e texto cuja parte inteira está vazia
 * (`,5`) ou já usa separador de milhar (`0.001`), onde remover zeros
 * quebraria o agrupamento. `-0` normaliza para `0`.
 */
export function normalizeInputText(text: string, locale: LocaleId): string {
  const { decimalSeparator, groupSeparator } = getLocaleSeparators(locale);
  const trimmed = text.trim();

  const parsed = parseNumber(trimmed, locale);
  if (parsed.status !== 'valid') {
    return trimmed;
  }

  const hasSign = isMinusSign(trimmed.charAt(0));
  const body = hasSign ? trimmed.slice(1) : trimmed;
  const decimalIndex = body.indexOf(decimalSeparator);
  const integerPart = decimalIndex >= 0 ? body.slice(0, decimalIndex) : body;
  const tail = decimalIndex >= 0 ? body.slice(decimalIndex) : '';

  if (integerPart === '' || integerPart.includes(groupSeparator)) {
    return trimmed;
  }

  const withoutLeadingZeros = integerPart.replace(/^0+(?=\d)/, '');
  const normalizedInteger = withoutLeadingZeros === '' ? '0' : withoutLeadingZeros;
  // D-032 autoriza remover zeros à esquerda, não reescrever o sinal: o
  // caractere digitado é preservado. `-0` perde o sinal, pois é o número zero.
  const normalizedSign = parsed.value === 0 ? '' : hasSign ? trimmed.charAt(0) : '';

  return `${normalizedSign}${normalizedInteger}${tail}`;
}
