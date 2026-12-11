/**
 * Auxiliar de teste: monta a interface com os provedores reais da aplicação.
 *
 * Reproduz a cadeia de `app/_layout.tsx` — preferências, conversão, tema do
 * Material 3 e margens seguras do sistema — para que as telas sejam exercitadas
 * no mesmo contexto em que rodam.
 *
 * Aguarda o fim do carregamento das preferências: a aplicação só mostra a
 * interface depois de lê-las, e o teste precisa do mesmo ponto de partida.
 *
 * Não é um arquivo de teste: o `testMatch` do Jest só reconhece `*.test.*`.
 */

import { render, waitFor } from '@testing-library/react-native';
import type { ReactElement, ReactNode } from 'react';
import { PaperProvider } from 'react-native-paper';
import { SafeAreaProvider, type Metrics } from 'react-native-safe-area-context';

import { ConversionProvider } from '../../src/features/conversion/ConversionContext';
import {
  PreferencesProvider,
  usePreferences,
} from '../../src/features/preferences/PreferencesContext';

/** Métricas fixas, para que o teste não dependa do dispositivo do host. */
const METRICS: Metrics = {
  frame: { x: 0, y: 0, width: 390, height: 844 },
  insets: { top: 24, left: 0, right: 0, bottom: 0 },
};

/** Tema resolvido pelas preferências, como em `app/_layout.tsx`. */
function ThemedShell({ children }: { children: ReactNode }) {
  const { theme } = usePreferences();

  return (
    <SafeAreaProvider initialMetrics={METRICS}>
      <PaperProvider theme={theme}>{children}</PaperProvider>
    </SafeAreaProvider>
  );
}

export async function renderWithProviders(ui: ReactElement) {
  const view = await render(
    <PreferencesProvider>
      <ConversionProvider>
        <ThemedShell>{ui}</ThemedShell>
      </ConversionProvider>
    </PreferencesProvider>,
  );

  await waitFor(() => {
    expect(view.queryByTestId('preferences-loading')).toBeNull();
  });

  return view;
}
