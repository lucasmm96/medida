import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import * as SystemUI from 'expo-system-ui';
import { useEffect } from 'react';
import { PaperProvider } from 'react-native-paper';

import { ConversionProvider } from '../src/features/conversion/ConversionContext';
import { PreferencesProvider, usePreferences } from '../src/features/preferences/PreferencesContext';

/**
 * Layout raiz.
 *
 * Os dois provedores ficam **acima da pilha de navegação**, e é isso que faz a
 * conversão em andamento sobreviver à ida e volta das configurações sem
 * nenhum armazenamento (PRODUCT.md §8 e D-023). `PreferencesProvider` carrega
 * tema e idioma antes de a interface aparecer; `ConversionProvider` depende
 * deles, porque o idioma define a gramática do campo de origem.
 */
export default function RootLayout() {
  return (
    <PreferencesProvider>
      <AppShell />
    </PreferencesProvider>
  );
}

function AppShell() {
  const { theme, isDark } = usePreferences();

  useEffect(() => {
    // Cor de fundo da view raiz nativa, para a troca de tema não piscar branco.
    // A falha é ignorada: não há requisito de produto para ela.
    void SystemUI.setBackgroundColorAsync(theme.colors.background).catch(() => {});
  }, [theme]);

  return (
    <ConversionProvider>
      <PaperProvider theme={theme}>
        <StatusBar style={isDark ? 'light' : 'dark'} />
        <Stack screenOptions={{ headerShown: false }} />
      </PaperProvider>
    </ConversionProvider>
  );
}
