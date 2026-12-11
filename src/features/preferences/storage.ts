/**
 * Persistência das preferências (PRODUCT.md §7.3 e §8; T-005).
 *
 * Grava **somente** tema e idioma. Nenhum dado de conversão passa por aqui.
 *
 * **Tolerância a falha.** PRODUCT.md §7.3 exige que uma falha de armazenamento
 * não impeça o uso: "o aplicativo deve continuar com configurações
 * automáticas, sem travar". Por isso nenhuma função deste módulo lança —
 * `loadPreferences` devolve os padrões e `savePreferences` devolve `false`.
 *
 * Valores desconhecidos ou ausentes também caem no padrão daquele campo, em vez
 * de invalidar o conjunto: uma preferência gravada por uma versão futura não
 * pode impedir o aplicativo de abrir.
 */

import AsyncStorage from '@react-native-async-storage/async-storage';

import {
  DEFAULT_PREFERENCES,
  isLanguagePreference,
  isThemePreference,
  type Preferences,
} from './types';

const THEME_KEY = 'medida.preferences.theme';
const LANGUAGE_KEY = 'medida.preferences.language';

/**
 * Lê as preferências gravadas.
 *
 * Nunca lança: em qualquer falha devolve os padrões automáticos.
 */
export async function loadPreferences(): Promise<Preferences> {
  try {
    const entries = await AsyncStorage.multiGet([THEME_KEY, LANGUAGE_KEY]);
    const stored = new Map(entries);

    const theme = stored.get(THEME_KEY);
    const language = stored.get(LANGUAGE_KEY);

    return {
      theme: isThemePreference(theme) ? theme : DEFAULT_PREFERENCES.theme,
      language: isLanguagePreference(language) ? language : DEFAULT_PREFERENCES.language,
    };
  } catch {
    return DEFAULT_PREFERENCES;
  }
}

/**
 * Grava as preferências.
 *
 * Nunca lança. Devolve `true` quando a gravação foi concluída e `false` quando
 * falhou — a interface não depende disso para aplicar a escolha na sessão, e
 * PRODUCT.md não define aviso para essa falha.
 */
export async function savePreferences(preferences: Preferences): Promise<boolean> {
  try {
    await AsyncStorage.multiSet([
      [THEME_KEY, preferences.theme],
      [LANGUAGE_KEY, preferences.language],
    ]);
    return true;
  } catch {
    return false;
  }
}

/** Chaves usadas no armazenamento. Expostas para os testes. */
export const PREFERENCE_KEYS = { theme: THEME_KEY, language: LANGUAGE_KEY } as const;
