/**
 * Idiomas de formatação suportados (PRODUCT.md §7.1, D-019).
 *
 * Módulo puro: não importa React, React Native, Expo nem nenhuma API de UI.
 */

/** Idioma de formatação. `system` é resolvido fora do motor (Fase 3). */
export type LocaleId = 'pt-BR' | 'en';

/** Separadores de um idioma, conforme PRODUCT.md §6. */
export interface LocaleSeparators {
  readonly decimalSeparator: ',' | '.';
  readonly groupSeparator: '.' | ',';
}

export const LOCALE_SEPARATORS: Readonly<Record<LocaleId, LocaleSeparators>> = {
  'pt-BR': { decimalSeparator: ',', groupSeparator: '.' },
  en: { decimalSeparator: '.', groupSeparator: ',' },
};

export const SUPPORTED_LOCALES: readonly LocaleId[] = ['pt-BR', 'en'];

export function getLocaleSeparators(locale: LocaleId): LocaleSeparators {
  return LOCALE_SEPARATORS[locale];
}
