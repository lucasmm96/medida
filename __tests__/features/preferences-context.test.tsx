/**
 * Provedor de preferências: carregamento, aplicação e tolerância a falha.
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import { fireEvent, render, waitFor } from '@testing-library/react-native';
import { Pressable, Text } from 'react-native';

import { PREFERENCE_KEYS } from '../../src/features/preferences/storage';
import {
  PreferencesProvider,
  usePreferences,
} from '../../src/features/preferences/PreferencesContext';
import { renderWithProviders } from '../helpers/providers';

beforeEach(async () => {
  await AsyncStorage.clear();
  jest.restoreAllMocks();
});

/** Mostra as preferências efetivas e permite alterá-las. */
function Harness() {
  const { preferences, locale, theme, setTheme, setLanguage } = usePreferences();

  return (
    <>
      <Text testID="theme-preference">{preferences.theme}</Text>
      <Text testID="language-preference">{preferences.language}</Text>
      <Text testID="locale">{locale}</Text>
      <Text testID="theme-is-dark">{String(theme.dark)}</Text>
      <Pressable testID="choose-dark" onPress={() => setTheme('dark')}>
        <Text>escuro</Text>
      </Pressable>
      <Pressable testID="choose-english" onPress={() => setLanguage('en')}>
        <Text>inglês</Text>
      </Pressable>
    </>
  );
}

describe('primeiro uso', () => {
  it('começa com tema e idioma automáticos (D-019 e D-020)', async () => {
    const view = await renderWithProviders(<Harness />);

    expect(view.getByTestId('theme-preference')).toHaveTextContent('system');
    expect(view.getByTestId('language-preference')).toHaveTextContent('system');
  });

  it('resolve o idioma automático pelo idioma do sistema', async () => {
    const view = await renderWithProviders(<Harness />);

    // O ambiente de teste fixa expo-localization em pt-BR (jest.setup.js).
    expect(view.getByTestId('locale')).toHaveTextContent('pt-BR');
  });

  it('mostra o indicador enquanto as preferências não foram lidas', async () => {
    // A leitura é segurada para que o estado intermediário seja observável:
    // com o mock respondendo na hora, a interface já aparece carregada.
    let finishReading: (entries: [string, string | null][]) => void = () => {};
    jest.spyOn(AsyncStorage, 'multiGet').mockImplementationOnce(
      () =>
        new Promise((resolve) => {
          finishReading = resolve;
        }),
    );

    const view = await render(
      <PreferencesProvider>
        <Harness />
      </PreferencesProvider>,
    );

    expect(view.getByTestId('preferences-loading')).toBeOnTheScreen();
    expect(view.queryByTestId('theme-preference')).toBeNull();

    finishReading([]);

    await waitFor(() => {
      expect(view.queryByTestId('preferences-loading')).toBeNull();
    });
    expect(view.getByTestId('theme-preference')).toHaveTextContent('system');
  });
});

describe('leitura no início', () => {
  it('aplica o que estava gravado', async () => {
    await AsyncStorage.multiSet([
      [PREFERENCE_KEYS.theme, 'dark'],
      [PREFERENCE_KEYS.language, 'en'],
    ]);

    const view = await renderWithProviders(<Harness />);

    expect(view.getByTestId('theme-preference')).toHaveTextContent('dark');
    expect(view.getByTestId('language-preference')).toHaveTextContent('en');
    expect(view.getByTestId('locale')).toHaveTextContent('en');
    expect(view.getByTestId('theme-is-dark')).toHaveTextContent('true');
  });
});

describe('alteração das preferências', () => {
  it('aplica o tema e grava a escolha', async () => {
    const view = await renderWithProviders(<Harness />);

    await fireEvent.press(view.getByTestId('choose-dark'));

    expect(view.getByTestId('theme-preference')).toHaveTextContent('dark');
    expect(view.getByTestId('theme-is-dark')).toHaveTextContent('true');
    await expect(AsyncStorage.getItem(PREFERENCE_KEYS.theme)).resolves.toBe('dark');
  });

  it('aplica o idioma e grava a escolha', async () => {
    const view = await renderWithProviders(<Harness />);

    await fireEvent.press(view.getByTestId('choose-english'));

    expect(view.getByTestId('language-preference')).toHaveTextContent('en');
    expect(view.getByTestId('locale')).toHaveTextContent('en');
    await expect(AsyncStorage.getItem(PREFERENCE_KEYS.language)).resolves.toBe('en');
  });
});

describe('falha de armazenamento (§7.3)', () => {
  it('não impede a leitura: cai nos padrões automáticos', async () => {
    jest.spyOn(AsyncStorage, 'multiGet').mockRejectedValueOnce(new Error('falha'));

    const view = await renderWithProviders(<Harness />);

    expect(view.getByTestId('theme-preference')).toHaveTextContent('system');
    expect(view.getByTestId('language-preference')).toHaveTextContent('system');
  });

  it('não impede a escolha na sessão, mesmo sem conseguir gravar', async () => {
    jest.spyOn(AsyncStorage, 'multiSet').mockRejectedValue(new Error('falha'));

    const view = await renderWithProviders(<Harness />);

    await fireEvent.press(view.getByTestId('choose-dark'));
    await fireEvent.press(view.getByTestId('choose-english'));

    expect(view.getByTestId('theme-preference')).toHaveTextContent('dark');
    expect(view.getByTestId('language-preference')).toHaveTextContent('en');
    expect(view.getByTestId('locale')).toHaveTextContent('en');
  });
});
