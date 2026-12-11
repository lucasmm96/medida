/**
 * Integração entre a tela principal e as configurações, com o roteador real.
 *
 * É o teste dos critérios de conclusão do Prompt 03: a conversão sobrevive à
 * ida e volta das configurações, a troca de idioma preserva valor e unidades,
 * e nada de conversão é gravado.
 *
 * Usa `renderRouter`, que monta a árvore de rotas de `app/` — inclusive o
 * layout raiz, com os provedores reais. Não há provedor de teste aqui.
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import { fireEvent, renderRouter, screen, testRouter } from 'expo-router/testing-library';

import { darkTheme, lightTheme } from '../../src/theme/palettes';

beforeEach(async () => {
  await AsyncStorage.clear();
});

describe('conversão e configurações (PRODUCT.md §8 e D-023)', () => {
  it('preserva a conversão ao abrir e fechar as configurações', async () => {
    await renderRouter('app');

    await fireEvent.changeText(screen.getByTestId('origin-input'), '100');
    expect(screen.getByTestId('result-value')).toHaveTextContent('328,08399');

    await testRouter.push('/settings');
    expect(screen.getByTestId('theme-option-system')).toBeOnTheScreen();

    await testRouter.back('/');

    expect(screen.getByTestId('origin-input')).toHaveDisplayValue('100');
    expect(screen.getByTestId('result-value')).toHaveTextContent('328,08399');
  });

  it('preserva também categoria e unidades escolhidas', async () => {
    await renderRouter('app');

    await fireEvent.press(screen.getByTestId('category-mass'));
    await fireEvent.changeText(screen.getByTestId('origin-input'), '12');
    await fireEvent.press(screen.getByTestId('unit-button-from'));
    await fireEvent.press(screen.getByTestId('unit-option-tonne'));

    await testRouter.push('/settings');
    await testRouter.back('/');

    expect(screen.getByTestId('category-mass')).toBeSelected();
    expect(screen.getByTestId('unit-button-from')).toHaveTextContent(/tonelada/);
    expect(screen.getByTestId('origin-input')).toHaveDisplayValue('12');
  });

  it('troca o idioma preservando valor e unidades, sem reinterpretar o texto', async () => {
    await renderRouter('app');

    // 1234,5 m em pés. Lido ao pé da letra em inglês, `1.234,5` seria inválido.
    await fireEvent.changeText(screen.getByTestId('origin-input'), '1.234,5');
    expect(screen.getByTestId('result-value')).toHaveTextContent('4.050,1969');

    await testRouter.push('/settings');
    await fireEvent.press(screen.getByTestId('language-option-en'));
    await testRouter.back('/');

    expect(screen.getByTestId('origin-input')).toHaveDisplayValue('1,234.5');
    expect(screen.getByTestId('result-value')).toHaveTextContent('4,050.1969');
    expect(screen.getByTestId('unit-button-from')).toHaveTextContent(/meter/);
    expect(screen.getByTestId('unit-button-to')).toHaveTextContent(/foot/);
  });

  it('preserva entrada incompleta na troca de idioma', async () => {
    await renderRouter('app');

    await fireEvent.changeText(screen.getByTestId('origin-input'), '1,');

    await testRouter.push('/settings');
    await fireEvent.press(screen.getByTestId('language-option-en'));
    await testRouter.back('/');

    expect(screen.getByTestId('origin-input')).toHaveDisplayValue('1.');
    expect(screen.getByTestId('result-value')).toHaveTextContent('');
    expect(screen.queryByTestId('input-error')).toBeNull();
  });

  it('não descarta texto inválido na troca de idioma', async () => {
    await renderRouter('app');

    await fireEvent.changeText(screen.getByTestId('origin-input'), 'abc');

    await testRouter.push('/settings');
    await fireEvent.press(screen.getByTestId('language-option-en'));
    await testRouter.back('/');

    expect(screen.getByTestId('origin-input')).toHaveDisplayValue('abc');
    expect(screen.getByTestId('input-error')).toHaveTextContent('Invalid number');
  });
});

describe('persistência restrita (PRODUCT.md §7.3 e D-021)', () => {
  it('não grava nada ao usar a conversão', async () => {
    await renderRouter('app');

    await fireEvent.changeText(screen.getByTestId('origin-input'), '100');
    await fireEvent.press(screen.getByTestId('category-temperature'));
    await fireEvent.press(screen.getByTestId('unit-button-from'));
    await fireEvent.press(screen.getByTestId('unit-option-kelvin'));
    await fireEvent.press(screen.getByTestId('clear-button'));

    expect(await AsyncStorage.getAllKeys()).toEqual([]);
  });

  it('grava somente tema e idioma ao usá-las', async () => {
    await renderRouter('app');

    await testRouter.push('/settings');
    await fireEvent.press(screen.getByTestId('theme-option-dark'));
    await fireEvent.press(screen.getByTestId('language-option-en'));

    expect([...(await AsyncStorage.getAllKeys())].sort()).toEqual([
      'medida.preferences.language',
      'medida.preferences.theme',
    ]);
  });

  it('reinicia com as preferências gravadas e sem nenhum dado de conversão (D-022)', async () => {
    const first = await renderRouter('app');

    await testRouter.push('/settings');
    await fireEvent.press(screen.getByTestId('language-option-en'));
    await testRouter.back('/');
    await fireEvent.changeText(screen.getByTestId('origin-input'), '100');
    await fireEvent.press(screen.getByTestId('category-mass'));

    await first.unmount();

    // "Reinício": nova montagem da aplicação, com o mesmo armazenamento.
    await renderRouter('app');

    // O idioma gravado vale desde a primeira tela.
    expect(screen.getByText('Category')).toBeOnTheScreen();
    expect(screen.getByLabelText('Length')).toBeOnTheScreen();

    // A conversão não é restaurada: par padrão de Comprimento e campo vazio.
    expect(screen.getByTestId('category-length')).toBeSelected();
    expect(screen.getByTestId('unit-button-from')).toHaveTextContent(/meter/);
    expect(screen.getByTestId('unit-button-to')).toHaveTextContent(/foot/);
    expect(screen.getByTestId('origin-input')).toHaveDisplayValue('');
    expect(screen.getByTestId('result-value')).toHaveTextContent('');
  });
});

describe('tema (PRODUCT.md §7.2 e D-020)', () => {
  it('aplica o tema escolhido à interface, não só à preferência', async () => {
    await renderRouter('app');

    expect(screen.getByTestId('main-screen')).toHaveStyle({
      backgroundColor: lightTheme.colors.background,
    });

    await testRouter.push('/settings');
    await fireEvent.press(screen.getByTestId('theme-option-dark'));
    await testRouter.back('/');

    expect(screen.getByTestId('main-screen')).toHaveStyle({
      backgroundColor: darkTheme.colors.background,
    });
  });
});
