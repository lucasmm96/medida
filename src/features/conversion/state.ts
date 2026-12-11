/**
 * Estado temporário da conversão (TECHNICAL.md §7).
 *
 * Toda a matemática vem de `src/core`: este módulo decide **o que** guardar e
 * **quando** trocar de unidade ou categoria, nunca como converter ou formatar.
 *
 * **Estado guardado.** Categoria, unidades e o texto digitado — nada mais. O
 * resultado é **derivado** do texto por `convertInput` (ver `selectResult`), e
 * não guardado: guardá-lo criaria uma segunda fonte de verdade que poderia
 * divergir do texto depois de uma troca de unidade ou de categoria.
 *
 * Nada aqui é persistido (PRODUCT.md §7.3 e §12): o estado vive apenas enquanto
 * a tela existe.
 */

import {
  convertInput,
  formatPlainNumber,
  getCategoryOfUnit,
  getDefaultPair,
  normalizeInputText,
  retranslateNumber,
  roundForDisplay,
  type CategoryId,
  type ConversionResult,
  type LocaleId,
  type UnitId,
} from '../../core';

/** Estado temporário da tela principal. */
export interface ConversionState {
  readonly categoryId: CategoryId;
  readonly fromUnitId: UnitId;
  readonly toUnitId: UnitId;
  /** Texto exatamente como digitado, na gramática de `inputLocale`. */
  readonly input: string;
  /**
   * Idioma em que `input` foi escrito.
   *
   * Guardar isso, em vez de reescrever o texto quando o idioma muda, mantém a
   * troca de idioma como uma **função pura do estado**: o texto apresentado é
   * derivado por `selectInput`, sem efeito, sem render intermediário com o
   * texto antigo lido na gramática nova e sem risco de perder a digitação.
   */
  readonly inputLocale: LocaleId;
}

export type UnitTarget = 'from' | 'to';

export type ConversionAction =
  /** Preserva o texto digitado e carrega o par padrão da nova categoria (§5.3). */
  | { readonly type: 'change-category'; readonly categoryId: CategoryId }
  | { readonly type: 'select-unit'; readonly target: UnitTarget; readonly unitId: UnitId }
  | { readonly type: 'change-input'; readonly text: string }
  /** Normaliza zeros à esquerda ao perder o foco (D-032). */
  | { readonly type: 'blur-input' }
  /** Insere ou remove o sinal negativo (controle `+/−` de temperatura, §5.2). */
  | { readonly type: 'toggle-sign' }
  /** Inverte origem e destino usando o valor apresentado (D-017). */
  | { readonly type: 'invert' }
  | { readonly type: 'clear' };

/** Hífen ASCII e sinal tipográfico: o parser aceita os dois. */
const MINUS_SIGNS = ['-', '−'];

function defaultUnitsFor(categoryId: CategoryId): { fromUnitId: UnitId; toUnitId: UnitId } {
  // O par padrão pertence ao catálogo (D-009); os identificadores são os
  // mesmos que `UnitId` deriva dele, mas o catálogo os expõe como `string`.
  const { from, to } = getDefaultPair(categoryId);
  return { fromUnitId: from as UnitId, toUnitId: to as UnitId };
}

/**
 * Estado inicial de PRODUCT.md §4 e D-022: Comprimento, Metro → Pé, sem valor.
 *
 * Derivado do catálogo, e não escrito à mão, para não duplicar os pares padrão
 * aprovados. O idioma entra como parâmetro porque o texto inicial pertence a
 * alguma gramática — ainda que vazio, o estado não deve mentir sobre isso.
 */
export function createInitialState(locale: LocaleId): ConversionState {
  return {
    categoryId: 'length',
    input: '',
    inputLocale: locale,
    ...defaultUnitsFor('length'),
  };
}

/**
 * Cria o reducer para um idioma.
 *
 * O idioma é parâmetro — e não estado — porque parsing e formatação dependem
 * dele. Ao trocar de idioma, o chamador recria o reducer mantendo o estado:
 * valor e unidades permanecem, como exige D-024.
 */
export function createConversionReducer(locale: LocaleId) {
  /**
   * Escreve um texto novo no estado.
   *
   * É o único ponto que grava `input`, e por isso o único lugar que precisa
   * manter a invariante "`input` está na gramática de `inputLocale`".
   */
  const withInput = (state: ConversionState, text: string): ConversionState => ({
    ...state,
    input: text,
    inputLocale: locale,
  });

  return function conversionReducer(
    state: ConversionState,
    action: ConversionAction,
  ): ConversionState {
    switch (action.type) {
      case 'change-category': {
        if (action.categoryId === state.categoryId) {
          return state;
        }
        // O texto digitado é preservado e reinterpretado na unidade de origem
        // padrão da nova categoria; não há conversão semântica entre
        // categorias (PRODUCT.md §5.3).
        return {
          ...state,
          categoryId: action.categoryId,
          ...defaultUnitsFor(action.categoryId),
        };
      }

      case 'select-unit': {
        // A interface só oferece unidades da categoria atual; a guarda mantém
        // a invariante de que origem e destino pertencem à categoria, sem a
        // qual `convert` lançaria erro.
        if (getCategoryOfUnit(action.unitId).id !== state.categoryId) {
          return state;
        }
        return action.target === 'from'
          ? { ...state, fromUnitId: action.unitId }
          : { ...state, toUnitId: action.unitId };
      }

      case 'change-input':
        return withInput(state, action.text);

      case 'blur-input':
        return withInput(state, normalizeInputText(selectInput(state, locale), locale));

      case 'toggle-sign': {
        // Opera sobre o texto sem espaços nas pontas, para que colar `" 5"` e
        // alternar o sinal não produza `"- 5"`, que o parser recusaria.
        const trimmed = selectInput(state, locale).trim();
        const isNegative = MINUS_SIGNS.includes(trimmed.charAt(0));
        const body = isNegative ? trimmed.slice(1) : trimmed;
        // Hífen ASCII, o mesmo que o teclado numérico produz.
        return withInput(state, isNegative ? body : `-${body}`);
      }

      case 'invert': {
        const swapped: ConversionState = {
          ...state,
          fromUnitId: state.toUnitId,
          toUnitId: state.fromUnitId,
        };

        const result = selectResult(state, locale);
        if (result.status !== 'ok') {
          // Sem resultado apresentado não há valor a transportar. A interface
          // desabilita o controle nesse caso; a troca de unidades é o
          // comportamento residual seguro.
          return swapped;
        }

        // D-017: a nova origem é o número **apresentado/arredondado**, não o
        // valor interno. `formatPlainNumber` escreve a mesma quantidade em
        // forma decimal, porque a notação científica é recusada na entrada
        // (T-017) e não poderia ser relida pelo parser.
        const displayed = roundForDisplay(result.value);
        return withInput(swapped, formatPlainNumber(displayed, locale));
      }

      case 'clear':
        // PRODUCT.md §5.6: limpar apaga origem e resultado. Categoria e
        // unidades não são mencionadas e permanecem.
        return withInput(state, '');

      default:
        return state;
    }
  };
}

/**
 * Texto do campo de origem, escrito na gramática de `locale`.
 *
 * Quando o idioma ativo é o mesmo em que o texto foi digitado, é o próprio
 * texto. Quando não é — troca de idioma em Configurações —, é a retradução
 * pelos separadores, que preserva valor e dígitos (D-024 e Prompt 03).
 */
export function selectInput(state: ConversionState, locale: LocaleId): string {
  if (state.inputLocale === locale) {
    return state.input;
  }
  return retranslateNumber(state.input, state.inputLocale, locale);
}

/**
 * Resultado derivado do estado — a única fonte do valor apresentado.
 *
 * `convertInput` reúne parsing, validação física, conversão e formatação.
 */
export function selectResult(state: ConversionState, locale: LocaleId): ConversionResult {
  return convertInput(selectInput(state, locale), state.fromUnitId, state.toUnitId, locale);
}
