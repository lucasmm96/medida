/**
 * Tela de configurações (PRODUCT.md §8, D-023).
 *
 * Contém Aparência, Idioma e Sobre. Não guarda estado próprio: lê e escreve as
 * preferências pelo provedor, que fica acima da pilha de navegação. É por isso
 * que voltar para a tela principal preserva a conversão que estava aberta — o
 * estado nunca pertence a esta tela nem à tela principal.
 *
 * Sobre reúne versão, política de privacidade e licenças open source, como §8
 * pede. O texto de privacidade descreve o comportamento implementado e precisa
 * ser revalidado na preparação de publicação (REL-006).
 */

import { Stack } from 'expo-router';
import { ScrollView, StyleSheet, View } from 'react-native';
import { Divider, Text, useTheme } from 'react-native-paper';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { SettingsRow } from '../src/components/SettingsRow';
import { getAppVersion } from '../src/features/about/app-info';
import { LICENSES } from '../src/features/about/licenses';
import { usePreferences } from '../src/features/preferences/PreferencesContext';
import { LANGUAGE_PREFERENCES, THEME_PREFERENCES } from '../src/features/preferences/types';

/** Bloco com título e conteúdo. */
function Section({ title, children }: { title: string; children: React.ReactNode }) {
  const theme = useTheme();

  return (
    <View style={styles.section}>
      <Text variant="titleSmall" style={{ color: theme.colors.onSurfaceVariant }}>
        {title}
      </Text>
      <View style={[styles.sectionBody, { backgroundColor: theme.colors.surfaceVariant }]}>
        {children}
      </View>
    </View>
  );
}

export default function SettingsScreen() {
  const { preferences, setTheme, setLanguage, strings } = usePreferences();
  const theme = useTheme();
  const insets = useSafeAreaInsets();

  const version = getAppVersion() ?? strings.unknownValue;

  return (
    <>
      <Stack.Screen
        options={{
          headerShown: true,
          title: strings.settingsTitle,
          // O cabeçalho é nativo; as cores vêm do tema resolvido para que ele
          // acompanhe claro e escuro.
          headerStyle: { backgroundColor: theme.colors.surface },
          headerTintColor: theme.colors.onSurface,
          headerTitleStyle: { color: theme.colors.onSurface },
        }}
      />
      <ScrollView
        style={{ backgroundColor: theme.colors.background }}
        contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 24 }]}
      >
        <Section title={strings.appearanceSection}>
          {THEME_PREFERENCES.map((preference) => (
            <SettingsRow
              key={preference}
              testID={`theme-option-${preference}`}
              label={strings.themeNames[preference]}
              selected={preferences.theme === preference}
              onPress={() => setTheme(preference)}
            />
          ))}
        </Section>

        <Section title={strings.languageSection}>
          {LANGUAGE_PREFERENCES.map((preference) => (
            <SettingsRow
              key={preference}
              testID={`language-option-${preference}`}
              label={strings.languageNames[preference]}
              selected={preferences.language === preference}
              onPress={() => setLanguage(preference)}
            />
          ))}
        </Section>

        <Section title={strings.aboutSection}>
          <View style={styles.infoRow}>
            <Text variant="bodyLarge">{strings.versionLabel}</Text>
            <Text variant="bodyLarge" testID="app-version">
              {version}
            </Text>
          </View>

          <Divider />

          <View style={styles.block}>
            <Text variant="bodyLarge">{strings.privacyTitle}</Text>
            <Text variant="bodyMedium" style={{ color: theme.colors.onSurfaceVariant }}>
              {strings.privacyBody}
            </Text>
          </View>

          <Divider />

          <View style={styles.block}>
            <Text variant="bodyLarge">{strings.licensesTitle}</Text>
            <Text variant="bodyMedium" style={{ color: theme.colors.onSurfaceVariant }}>
              {strings.licensesNote}
            </Text>
            {LICENSES.map((entry) => (
              <View key={entry.name} testID={`license-${entry.name}`} style={styles.licenseRow}>
                <Text variant="bodyMedium">{entry.name}</Text>
                <Text variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant }}>
                  {entry.version} · {entry.license}
                </Text>
              </View>
            ))}
          </View>
        </Section>
      </ScrollView>
    </>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: 20,
    paddingHorizontal: 16,
    paddingTop: 16,
  },
  section: {
    gap: 8,
  },
  sectionBody: {
    borderRadius: 16,
    paddingVertical: 4,
    paddingLeft: 4,
    overflow: 'hidden',
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    minHeight: 56,
    paddingHorizontal: 12,
  },
  block: {
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 12,
  },
  licenseRow: {
    paddingVertical: 2,
  },
});
