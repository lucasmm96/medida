/**
 * Tela de configurações (PRODUCT.md §8).
 *
 * O roteador é substituído: `Stack.Screen` não renderiza nada e `useRouter`
 * não é usado aqui. A navegação real é exercitada em `navigation.test.tsx`.
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import { fireEvent } from '@testing-library/react-native';

import SettingsScreen from '../../app/settings';
import { LICENSES } from '../../src/features/about/licenses';
import { PREFERENCE_KEYS } from '../../src/features/preferences/storage';
import { renderWithProviders } from '../helpers/providers';

jest.mock('expo-router', () => ({
  useRouter: () => ({ push: jest.fn(), back: jest.fn() }),
  Stack: { Screen: () => null },
}));

jest.mock('expo-constants', () => ({
  __esModule: true,
  default: { expoConfig: { version: '9.9.9' } },
}));

beforeEach(async () => {
  await AsyncStorage.clear();
  jest.restoreAllMocks();
});

describe('aparência (PRODUCT.md §8 e D-020)', () => {
  it('oferece automático, claro e escuro, com o atual marcado', async () => {
    const view = await renderWithProviders(<SettingsScreen />);

    expect(view.getByTestId('theme-option-system')).toBeChecked();
    expect(view.getByTestId('theme-option-light')).not.toBeChecked();
    expect(view.getByTestId('theme-option-dark')).not.toBeChecked();
  });

  it('aplica e grava o tema escolhido', async () => {
    const view = await renderWithProviders(<SettingsScreen />);

    await fireEvent.press(view.getByTestId('theme-option-dark'));

    expect(view.getByTestId('theme-option-dark')).toBeChecked();
    expect(view.getByTestId('theme-option-system')).not.toBeChecked();
    await expect(AsyncStorage.getItem(PREFERENCE_KEYS.theme)).resolves.toBe('dark');
  });
});

describe('idioma (PRODUCT.md §8 e D-019)', () => {
  it('oferece automático, português e inglês, com o atual marcado', async () => {
    const view = await renderWithProviders(<SettingsScreen />);

    expect(view.getByTestId('language-option-system')).toBeChecked();
    expect(view.getByTestId('language-option-pt-BR')).not.toBeChecked();
    expect(view.getByTestId('language-option-en')).not.toBeChecked();
  });

  it('aplica e grava o idioma escolhido', async () => {
    const view = await renderWithProviders(<SettingsScreen />);

    await fireEvent.press(view.getByTestId('language-option-en'));

    expect(view.getByTestId('language-option-en')).toBeChecked();
    await expect(AsyncStorage.getItem(PREFERENCE_KEYS.language)).resolves.toBe('en');
  });

  it('troca os textos da própria tela', async () => {
    const view = await renderWithProviders(<SettingsScreen />);

    expect(view.getByText('Aparência')).toBeOnTheScreen();

    await fireEvent.press(view.getByTestId('language-option-en'));

    expect(view.getByText('Appearance')).toBeOnTheScreen();
    expect(view.getByText('Language')).toBeOnTheScreen();
    expect(view.getByText('About')).toBeOnTheScreen();
    expect(view.queryByText('Aparência')).toBeNull();
  });
});

describe('sobre (PRODUCT.md §8)', () => {
  it('mostra a versão do aplicativo', async () => {
    const view = await renderWithProviders(<SettingsScreen />);

    expect(view.getByTestId('app-version')).toHaveTextContent('9.9.9');
  });

  it('mostra a política de privacidade', async () => {
    const view = await renderWithProviders(<SettingsScreen />);

    expect(view.getByText('Política de privacidade')).toBeOnTheScreen();
    expect(view.getByText(/não faz nenhuma chamada de rede/)).toBeOnTheScreen();
  });

  it('lista as licenças open source das dependências', async () => {
    const view = await renderWithProviders(<SettingsScreen />);

    expect(view.getByText('Licenças open source')).toBeOnTheScreen();
    expect(view.getByTestId('license-expo')).toHaveTextContent(/MIT/);
    expect(view.getByTestId('license-react-native')).toBeOnTheScreen();
    expect(LICENSES.length).toBeGreaterThan(0);
  });
});
