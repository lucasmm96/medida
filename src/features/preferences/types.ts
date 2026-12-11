/**
 * Preferências persistidas (PRODUCT.md §7.1, §7.2 e §7.3; D-019 a D-021).
 *
 * São **as duas únicas** coisas que o aplicativo grava em armazenamento:
 * preferência de tema e preferência de idioma. Categoria, entrada, unidades,
 * conversão e resultado **não** são persistidos (§7.3 e §12, D-006).
 */

/** Preferência de tema: acompanha o sistema ou é fixada. */
export type ThemePreference = 'system' | 'light' | 'dark';

/** Preferência de idioma: acompanha o sistema ou é fixada. */
export type LanguagePreference = 'system' | 'pt-BR' | 'en';

export interface Preferences {
  readonly theme: ThemePreference;
  readonly language: LanguagePreference;
}

/** Primeiro uso: tema e idioma automáticos (§7.1, §7.2 e D-019/D-020). */
export const DEFAULT_PREFERENCES: Preferences = {
  theme: 'system',
  language: 'system',
};

/** Opções oferecidas na tela de configurações, na ordem de exibição. */
export const THEME_PREFERENCES: readonly ThemePreference[] = ['system', 'light', 'dark'];

export const LANGUAGE_PREFERENCES: readonly LanguagePreference[] = ['system', 'pt-BR', 'en'];

export function isThemePreference(value: unknown): value is ThemePreference {
  return value === 'system' || value === 'light' || value === 'dark';
}

export function isLanguagePreference(value: unknown): value is LanguagePreference {
  return value === 'system' || value === 'pt-BR' || value === 'en';
}
