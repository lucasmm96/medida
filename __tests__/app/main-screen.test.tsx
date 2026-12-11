/**
 * Fluxos da tela principal (Fase 2, PRODUCT.md §5).
 *
 * Exercitam a interface real, montada com os provedores da aplicação, e
 * verificam o comportamento observável: texto apresentado, estado de
 * acessibilidade dos controles e efeitos de plataforma (área de transferência).
 *
 * Os valores esperados de conversão foram apurados executando o motor e estão
 * escritos literalmente, para que uma mudança de formatação apareça no teste em
 * vez de ser absorvida por ele.
 *
 * Nesta versão da React Native Testing Library (14), `render` e `fireEvent`
 * são assíncronos e precisam ser aguardados.
 */

import { fireEvent } from '@testing-library/react-native';
import * as Clipboard from 'expo-clipboard';
import { Dimensions } from 'react-native';

const mockPush = jest.fn();

// A tela principal navega para as configurações. O roteador é substituído para
// que o teste observe a intenção de navegação sem montar a pilha inteira.
jest.mock('expo-router', () => ({ useRouter: () => ({ push: mockPush }) }));

import MainScreen from '../../app/index';
import { renderWithProviders } from '../helpers/providers';

jest.mock('expo-clipboard', () => ({ setStringAsync: jest.fn(async () => true) }));

const setStringAsync = Clipboard.setStringAsync as jest.MockedFunction<
  typeof Clipboard.setStringAsync
>;

/** Rótulo acessível do campo de destino, que descreve o valor apresentado. */
const destinationLabel = (value: string, symbol: string) => `Para: ${value} ${symbol}`;

beforeEach(() => {
  setStringAsync.mockClear();
  mockPush.mockClear();
});

afterEach(() => {
  jest.restoreAllMocks();
});

describe('estado inicial (PRODUCT.md §4 e D-022)', () => {
  it('abre em Comprimento, Metro → Pé, com os campos sem valor', async () => {
    const view = await renderWithProviders(<MainScreen />);

    expect(view.getByTestId('category-length')).toBeSelected();
    expect(view.getByTestId('unit-button-from')).toHaveTextContent(/metro/);
    expect(view.getByTestId('unit-button-to')).toHaveTextContent(/pé/);
    expect(view.getByTestId('origin-input')).toHaveDisplayValue('');
    expect(view.getByTestId('result-value')).toHaveTextContent('');
    // Campo vazio não mostra zero artificial nem resultado.
    expect(view.getByTestId('result-field')).toHaveProp('accessibilityLabel', 'Para: pé');
    expect(view.queryByTestId('input-error')).toBeNull();
  });

  it('não oferece controle de sinal fora de temperatura', async () => {
    const view = await renderWithProviders(<MainScreen />);

    expect(view.queryByTestId('sign-toggle')).toBeNull();
  });

  it('mantém inverter e copiar inativos enquanto não há resultado', async () => {
    const view = await renderWithProviders(<MainScreen />);

    expect(view.getByTestId('invert-button')).toBeDisabled();
    expect(view.getByTestId('copy-button')).toBeDisabled();
  });
});

describe('entrada e conversão (PRODUCT.md §5.2)', () => {
  it('converte instantaneamente durante a digitação', async () => {
    const view = await renderWithProviders(<MainScreen />);

    await fireEvent.changeText(view.getByTestId('origin-input'), '1');

    expect(view.getByTestId('result-value')).toHaveTextContent('3,2808399');
    expect(view.getByTestId('result-field')).toHaveProp(
      'accessibilityLabel',
      destinationLabel('3,2808399', 'ft'),
    );
    expect(view.queryByTestId('input-error')).toBeNull();
  });

  it('mantém zeros à esquerda na digitação e normaliza ao perder o foco (D-032)', async () => {
    const view = await renderWithProviders(<MainScreen />);
    const input = view.getByTestId('origin-input');

    await fireEvent.changeText(input, '007');
    expect(view.getByTestId('origin-input')).toHaveDisplayValue('007');

    await fireEvent(input, 'blur');
    expect(view.getByTestId('origin-input')).toHaveDisplayValue('7');
  });

  it('não produz resultado nem erro com entrada incompleta', async () => {
    const view = await renderWithProviders(<MainScreen />);

    await fireEvent.changeText(view.getByTestId('origin-input'), '-');

    expect(view.getByTestId('result-value')).toHaveTextContent('');
    expect(view.queryByTestId('input-error')).toBeNull();
  });

  it('mostra erro discreto, sem modal, para texto inválido', async () => {
    const view = await renderWithProviders(<MainScreen />);

    await fireEvent.changeText(view.getByTestId('origin-input'), 'abc');

    expect(view.getByTestId('input-error')).toHaveTextContent('Número inválido');
    expect(view.getByTestId('result-value')).toHaveTextContent('');
    // O único modal da tela é o bottom sheet, e ele não está aberto (D-030).
    expect(view.queryByTestId('unit-sheet')).toBeNull();
  });

  it('recusa negativo fora de temperatura (D-016)', async () => {
    const view = await renderWithProviders(<MainScreen />);

    await fireEvent.changeText(view.getByTestId('origin-input'), '-5');

    expect(view.getByTestId('input-error')).toHaveTextContent(
      'Negativos só são permitidos em temperatura',
    );
  });
});

describe('temperatura (PRODUCT.md §5.2)', () => {
  it('oferece o controle de sinal e converte valores negativos', async () => {
    const view = await renderWithProviders(<MainScreen />);

    await fireEvent.press(view.getByTestId('category-temperature'));
    expect(view.getByTestId('sign-toggle')).toBeOnTheScreen();

    await fireEvent.changeText(view.getByTestId('origin-input'), '10');
    expect(view.getByTestId('result-value')).toHaveTextContent('50');

    await fireEvent.press(view.getByTestId('sign-toggle'));
    expect(view.getByTestId('origin-input')).toHaveDisplayValue('-10');
    expect(view.getByTestId('result-value')).toHaveTextContent('14');
    expect(view.queryByTestId('input-error')).toBeNull();
  });

  it('recusa temperatura abaixo do zero absoluto', async () => {
    const view = await renderWithProviders(<MainScreen />);

    await fireEvent.press(view.getByTestId('category-temperature'));
    await fireEvent.changeText(view.getByTestId('origin-input'), '-300');

    expect(view.getByTestId('input-error')).toHaveTextContent('Abaixo do zero absoluto');
  });
});

describe('mudança de categoria (PRODUCT.md §5.3)', () => {
  it('preserva o texto digitado e carrega o par padrão da nova categoria', async () => {
    const view = await renderWithProviders(<MainScreen />);

    await fireEvent.changeText(view.getByTestId('origin-input'), '12');
    expect(view.getByTestId('result-value')).toHaveTextContent('39,370079');

    await fireEvent.press(view.getByTestId('category-mass'));

    expect(view.getByTestId('category-mass')).toBeSelected();
    expect(view.getByTestId('origin-input')).toHaveDisplayValue('12');
    expect(view.getByTestId('unit-button-from')).toHaveTextContent(/quilograma/);
    expect(view.getByTestId('unit-button-to')).toHaveTextContent(/libra/);
    expect(view.getByTestId('result-value')).toHaveTextContent('26,455471');
  });
});

describe('seleção de unidade (PRODUCT.md §5.4)', () => {
  it('abre o bottom sheet com as unidades da categoria atual', async () => {
    const view = await renderWithProviders(<MainScreen />);

    await fireEvent.press(view.getByTestId('unit-button-from'));

    expect(view.getByTestId('unit-sheet')).toBeOnTheScreen();
    expect(view.getByTestId('unit-option-meter')).toBeSelected();
    expect(view.getByTestId('unit-option-kilometer')).toBeOnTheScreen();
    // Nenhuma unidade de outra categoria.
    expect(view.queryByTestId('unit-option-kilogram')).toBeNull();
  });

  it('selecionar uma unidade fecha o sheet e recalcula o resultado', async () => {
    const view = await renderWithProviders(<MainScreen />);

    await fireEvent.changeText(view.getByTestId('origin-input'), '1');
    await fireEvent.press(view.getByTestId('unit-button-from'));
    await fireEvent.press(view.getByTestId('unit-option-kilometer'));

    expect(view.queryByTestId('unit-sheet')).toBeNull();
    expect(view.getByTestId('unit-button-from')).toHaveTextContent(/quilômetro/);
    expect(view.getByTestId('result-value')).toHaveTextContent('3.280,8399');
  });
});

describe('inversão (PRODUCT.md §5.5 e D-017)', () => {
  it('troca as unidades e transporta o valor apresentado para a nova origem', async () => {
    const view = await renderWithProviders(<MainScreen />);

    await fireEvent.changeText(view.getByTestId('origin-input'), '100');
    expect(view.getByTestId('result-value')).toHaveTextContent('328,08399');

    await fireEvent.press(view.getByTestId('invert-button'));

    expect(view.getByTestId('unit-button-from')).toHaveTextContent(/pé/);
    expect(view.getByTestId('unit-button-to')).toHaveTextContent(/metro/);
    // O valor de precisão plena seria 328,0839895013123.
    expect(view.getByTestId('origin-input')).toHaveDisplayValue('328,08399');
    expect(view.getByTestId('result-value')).toHaveTextContent('100');
  });
});

describe('limpar (PRODUCT.md §5.6)', () => {
  it('apaga origem e resultado sem alterar categoria e unidades', async () => {
    const view = await renderWithProviders(<MainScreen />);

    await fireEvent.changeText(view.getByTestId('origin-input'), '100');
    await fireEvent.press(view.getByTestId('clear-button'));

    expect(view.getByTestId('origin-input')).toHaveDisplayValue('');
    expect(view.getByTestId('result-value')).toHaveTextContent('');
    expect(view.getByTestId('category-length')).toBeSelected();
    expect(view.getByTestId('unit-button-from')).toHaveTextContent(/metro/);
    expect(view.getByTestId('unit-button-to')).toHaveTextContent(/pé/);
  });
});

describe('copiar (PRODUCT.md §5.6 e D-018)', () => {
  it('copia número e símbolo da unidade e confirma discretamente', async () => {
    const view = await renderWithProviders(<MainScreen />);

    await fireEvent.changeText(view.getByTestId('origin-input'), '100');
    await fireEvent.press(view.getByTestId('copy-button'));

    expect(setStringAsync).toHaveBeenCalledWith('328,08399 ft');
    expect(await view.findByText('Copiado')).toBeOnTheScreen();
  });
});

describe('acesso às configurações (PRODUCT.md §8)', () => {
  it('leva à tela de configurações', async () => {
    const view = await renderWithProviders(<MainScreen />);

    await fireEvent.press(view.getByTestId('settings-button'));

    expect(mockPush).toHaveBeenCalledWith('/settings');
  });

  it('rotula o controle para leitores de tela', async () => {
    const view = await renderWithProviders(<MainScreen />);

    expect(view.getByLabelText('Abrir configurações')).toBeOnTheScreen();
  });

  it('dá ao controle um alvo de toque de 48 pt, como aos demais botões de ícone (§9)', async () => {
    const view = await renderWithProviders(<MainScreen />);

    // O IconButton do Paper aplica o `style` à sua camada externa, que é quem
    // define o alvo de toque; a camada interna apenas preenche o espaço.
    // Sem o estilo, a camada externa fica em 40 pt (ícone de 24 mais padding
    // de 8 de cada lado).
    expect(view.getByTestId('settings-button-container-outer-layer')).toHaveStyle({
      width: 48,
      height: 48,
    });
  });
});

describe('adaptação de tela e acessibilidade (PRODUCT.md §9)', () => {
  it('usa a grade em faixa quando a janela está em paisagem', async () => {
    jest.spyOn(Dimensions, 'get').mockReturnValue({
      width: 844,
      height: 390,
      scale: 3,
      fontScale: 1,
    });

    const view = await renderWithProviders(<MainScreen />);

    expect(view.getByTestId('category-grid-landscape')).toBeOnTheScreen();
  });

  it('mantém a grade em blocos em retrato', async () => {
    jest.spyOn(Dimensions, 'get').mockReturnValue({
      width: 390,
      height: 844,
      scale: 3,
      fontScale: 1,
    });

    const view = await renderWithProviders(<MainScreen />);

    expect(view.getByTestId('category-grid-portrait')).toBeOnTheScreen();
  });

  it('tem um único campo de entrada: o destino é somente leitura', async () => {
    const view = await renderWithProviders(<MainScreen />);

    await fireEvent.changeText(view.getByTestId('origin-input'), '1');

    const textInputs = view.container.queryAll((node) => node.type === 'TextInput');
    expect(textInputs).toHaveLength(1);
    // O resultado aparece como texto, não como valor de um campo editável.
    expect(view.getByTestId('result-value')).toHaveTextContent('3,2808399');
    expect(view.queryByDisplayValue('3,2808399')).toBeNull();
  });

  it('rotula as categorias e os campos para leitores de tela', async () => {
    const view = await renderWithProviders(<MainScreen />);

    expect(view.getByLabelText('Comprimento')).toBeOnTheScreen();
    expect(view.getByLabelText('De')).toBeOnTheScreen();
    expect(view.getByLabelText('De: metro (m)')).toBeOnTheScreen();
    expect(view.getByLabelText('Para: pé (ft)')).toBeOnTheScreen();
  });

  it('pede o teclado numérico nativo ao sistema (PRODUCT.md §5.2 e D-010)', async () => {
    const view = await renderWithProviders(<MainScreen />);

    // No Android, `numeric` mapeia para
    // `TYPE_CLASS_NUMBER | TYPE_NUMBER_FLAG_DECIMAL | TYPE_NUMBER_FLAG_SIGNED`
    // (ReactTextInputManager.kt). O teclado efetivo de cada aparelho não foi
    // observado: não há dispositivo nem emulador neste ambiente.
    expect(view.getByTestId('origin-input')).toHaveProp('keyboardType', 'numeric');
  });
});
