/**
 * Preferências da aplicação: tema, idioma e a gravação restrita de ambos.
 *
 * Fica montado **acima da pilha de navegação** (`app/_layout.tsx`), junto do
 * estado da conversão. É o que faz a conversão sobreviver à ida e volta das
 * configurações sem depender de armazenamento (PRODUCT.md §8 e D-023).
 *
 * As preferências são carregadas **antes** de a interface aparecer: enquanto a
 * leitura não termina, é mostrado um indicador. Como `loadPreferences` nunca
 * falha — devolve os padrões automáticos —, esse estado sempre termina.
 */

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { ActivityIndicator, StyleSheet, View, useColorScheme } from 'react-native';
import type { MD3Theme } from 'react-native-paper';

import type { LocaleId } from '../../core';
import { getTheme } from '../../theme/palettes';
import { getStrings, type UiStrings } from '../localization/strings';
import { resolveLocale, resolveTheme } from './resolve';
import { loadPreferences, savePreferences } from './storage';
import { useSystemLanguageTags } from './system';
import type { LanguagePreference, Preferences, ThemePreference } from './types';

export interface PreferencesController {
  /** Preferências como escolhidas pelo usuário (`system`, `light`, `dark`…). */
  readonly preferences: Preferences;
  /** Tema Material 3 já resolvido. */
  readonly theme: MD3Theme;
  readonly isDark: boolean;
  /** Idioma ativo já resolvido (`pt-BR` ou `en`). */
  readonly locale: LocaleId;
  readonly strings: UiStrings;
  readonly setTheme: (theme: ThemePreference) => void;
  readonly setLanguage: (language: LanguagePreference) => void;
}

const PreferencesContext = createContext<PreferencesController | null>(null);

/** Indicador mostrado enquanto as preferências são lidas. */
function PreferencesLoadingView({ systemScheme }: { systemScheme: 'light' | 'dark' | null }) {
  const theme = getTheme(systemScheme);

  return (
    <View
      testID="preferences-loading"
      style={[styles.loading, { backgroundColor: theme.colors.background }]}
    >
      <ActivityIndicator color={theme.colors.primary} />
    </View>
  );
}

export function PreferencesProvider({ children }: { children: ReactNode }) {
  const systemScheme = useColorScheme();
  const systemLanguageTags = useSystemLanguageTags();
  const [preferences, setPreferences] = useState<Preferences | null>(null);

  useEffect(() => {
    let active = true;

    void loadPreferences().then((loaded) => {
      if (active) {
        setPreferences(loaded);
      }
    });

    return () => {
      active = false;
    };
  }, []);

  const apply = useCallback((next: Preferences) => {
    // A escolha passa a valer na sessão mesmo que a gravação falhe: §7.3 pede
    // que a falha de armazenamento não bloqueie o uso.
    setPreferences(next);
    void savePreferences(next);
  }, []);

  const controller = useMemo<PreferencesController | null>(() => {
    if (preferences === null) {
      return null;
    }

    const resolvedTheme = resolveTheme(preferences.theme, systemScheme);
    const locale = resolveLocale(preferences.language, systemLanguageTags);

    return {
      preferences,
      theme: getTheme(resolvedTheme),
      isDark: resolvedTheme === 'dark',
      locale,
      strings: getStrings(locale),
      setTheme: (theme: ThemePreference) => apply({ ...preferences, theme }),
      setLanguage: (language: LanguagePreference) => apply({ ...preferences, language }),
    };
  }, [preferences, systemScheme, systemLanguageTags, apply]);

  if (controller === null) {
    return <PreferencesLoadingView systemScheme={systemScheme} />;
  }

  return <PreferencesContext.Provider value={controller}>{children}</PreferencesContext.Provider>;
}

export function usePreferences(): PreferencesController {
  const value = useContext(PreferencesContext);

  if (value === null) {
    throw new Error('usePreferences exige que a árvore esteja dentro de PreferencesProvider.');
  }

  return value;
}

const styles = StyleSheet.create({
  loading: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
