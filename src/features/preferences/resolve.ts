/**
 * Resolução das preferências em valores efetivos.
 *
 * Funções puras: recebem o que o sistema informa como parâmetro, em vez de ler
 * a plataforma, para que possam ser testadas sem dispositivo e sem depender do
 * idioma do host (TECHNICAL.md §10).
 */

import type { LocaleId } from '../../core';
import type { LanguagePreference, ThemePreference } from './types';

/** Tema efetivo. */
export type ResolvedTheme = 'light' | 'dark';

/**
 * Tema efetivo a partir da preferência e do esquema do sistema (§7.2, D-020).
 *
 * Esquema desconhecido (`null`) cai em claro, que é o padrão do Android.
 */
export function resolveTheme(
  preference: ThemePreference,
  systemScheme: 'light' | 'dark' | null | undefined,
): ResolvedTheme {
  if (preference === 'system') {
    return systemScheme === 'dark' ? 'dark' : 'light';
  }
  return preference;
}

/**
 * Idioma efetivo a partir de uma lista de idiomas do sistema.
 *
 * Regra aprovada em 2026-12-11 (fecha P-008): `pt`/`pt-BR` → `pt-BR`,
 * `en*` → `en`, qualquer outro → `en`.
 *
 * Interpretação registrada da regra: a lista é percorrida **na ordem de
 * preferência do usuário** e vence o primeiro idioma suportado. Num aparelho
 * configurado como `['fr-FR', 'pt-BR']`, o resultado é `pt-BR` — a alternativa
 * seria olhar apenas o primeiro item e cair em `en`, ignorando um idioma que o
 * aplicativo fala e que o usuário declarou preferir.
 */
export function localeFromSystemLanguages(systemLanguageTags: readonly string[]): LocaleId {
  for (const tag of systemLanguageTags) {
    const language = tag.split(/[-_]/)[0]?.toLowerCase();
    if (language === 'pt') {
      return 'pt-BR';
    }
    if (language === 'en') {
      return 'en';
    }
  }
  return 'en';
}

/** Idioma efetivo a partir da preferência (§7.1, D-019). */
export function resolveLocale(
  preference: LanguagePreference,
  systemLanguageTags: readonly string[],
): LocaleId {
  if (preference === 'system') {
    return localeFromSystemLanguages(systemLanguageTags);
  }
  return preference;
}
