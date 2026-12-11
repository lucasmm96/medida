/**
 * Orquestração pura do fluxo de conversão: texto digitado → resultado.
 *
 * Módulo puro: não importa React, React Native, Expo nem nenhuma API de UI.
 *
 * Reúne parsing, validação física, conversão e formatação em uma única
 * chamada, para que a interface (Fase 2) apenas apresente o resultado sem
 * reimplementar regra nenhuma. Nenhum estado é guardado aqui.
 */

import type { LocaleId } from '../locale';
import { formatNumber } from '../number-format/format';
import { parseNumber } from '../number-format/parse';
import { isPresentable, validateSourceValue, type ValidationIssue } from '../validation/validation';
import { convert } from './convert';

export type ConversionStatus = 'empty' | 'incomplete' | 'invalid' | 'out-of-range' | 'ok';

/** Motivo da recusa, para a mensagem discreta da interface (D-030). */
export type ConversionIssue = ValidationIssue | 'result-out-of-range';

export type ConversionResult =
  | { readonly status: 'empty' }
  | { readonly status: 'incomplete' }
  | { readonly status: 'invalid' }
  | { readonly status: 'out-of-range'; readonly reason: ConversionIssue }
  | {
      readonly status: 'ok';
      /** Valor de precisão plena, sem arredondamento de apresentação. */
      readonly value: number;
      /** Texto formatado para exibição, na localidade ativa. */
      readonly display: string;
    };

/**
 * Converte o texto do campo de origem.
 *
 * - `empty`: campo vazio — não mostra zero artificial nem resultado.
 * - `incomplete`: aguardando continuação — não mostra resultado nem erro.
 * - `invalid`: texto inválido — erro discreto, sem modal (D-030).
 * - `out-of-range`: recusado por regra física ou por resultado não finito.
 * - `ok`: `value` tem precisão plena; `display` está formatado.
 *
 * @throws Error se alguma unidade não existir no catálogo ou se as unidades
 *   pertencerem a categorias diferentes.
 */
export function convertInput(
  text: string,
  fromUnitId: string,
  toUnitId: string,
  locale: LocaleId,
): ConversionResult {
  const parsed = parseNumber(text, locale);

  if (parsed.status === 'empty') {
    return { status: 'empty' };
  }
  if (parsed.status === 'incomplete') {
    return { status: 'incomplete' };
  }
  if (parsed.status === 'invalid') {
    return { status: 'invalid' };
  }

  const sourceIssue = validateSourceValue(parsed.value, fromUnitId);
  if (sourceIssue !== null) {
    return { status: 'out-of-range', reason: sourceIssue };
  }

  const value = convert(parsed.value, fromUnitId, toUnitId);
  if (!isPresentable(value)) {
    return { status: 'out-of-range', reason: 'result-out-of-range' };
  }

  return { status: 'ok', value, display: formatNumber(value, locale) };
}
