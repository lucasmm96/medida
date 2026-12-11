/**
 * Ligação entre o estado da conversão e o React.
 *
 * Sem biblioteca de estado externa (TECHNICAL.md §11): `useReducer` e estado
 * local, como proposto em §7. O resultado é derivado com `useMemo`, para não
 * recalcular a cada render sem que texto, unidades ou idioma mudem.
 */

import { useMemo, useReducer } from 'react';

import type { ConversionResult, LocaleId } from '../../core';
import {
  createConversionReducer,
  createInitialState,
  selectInput,
  selectResult,
  type ConversionAction,
  type ConversionState,
} from './state';

export interface ConversionController {
  readonly state: ConversionState;
  readonly dispatch: (action: ConversionAction) => void;
  /**
   * Texto do campo de origem na gramática do idioma ativo.
   *
   * É o que a interface exibe e o que o motor lê. Depois de uma troca de
   * idioma, difere de `state.input`, que continua no idioma em que foi
   * digitado (D-024).
   */
  readonly input: string;
  readonly result: ConversionResult;
}

/**
 * Estado temporário da conversão da tela principal.
 *
 * `locale` é parâmetro: quando ele muda, o reducer é recriado e o estado é
 * preservado, que é o comportamento exigido por D-024 (trocar idioma mantém
 * valor e unidades, alterando apenas formatação e textos).
 */
export function useConversion(locale: LocaleId): ConversionController {
  const reducer = useMemo(() => createConversionReducer(locale), [locale]);
  const [state, dispatch] = useReducer(reducer, locale, createInitialState);
  const input = useMemo(() => selectInput(state, locale), [state, locale]);
  const result = useMemo(() => selectResult(state, locale), [state, locale]);

  return { state, dispatch, input, result };
}
