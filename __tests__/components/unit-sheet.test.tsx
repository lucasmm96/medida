/**
 * Bottom sheet de seleção de unidade (PRODUCT.md §5.4).
 *
 * O gesto de deslizar para baixo não é simulado aqui: a decisão de fechar está
 * isolada em `shouldDismissOnSwipe`, testada em `layout.test.ts`. Simular o
 * `PanResponder` exigiria fabricar um `gestureState` interno, o que testaria a
 * simulação, não o componente.
 */

import { fireEvent } from '@testing-library/react-native';

import { UnitSheet } from '../../src/components/UnitSheet';
import { getCategory, type UnitId } from '../../src/core';
import { getStrings } from '../../src/features/localization/strings';
import { renderWithProviders } from '../helpers/providers';

const strings = getStrings('pt-BR');
const temperatureUnits = getCategory('temperature').units;

function renderSheet({
  visible = true,
  selectedUnitId = 'celsius',
  onSelect = jest.fn(),
  onClose = jest.fn(),
}: {
  visible?: boolean;
  selectedUnitId?: string;
  onSelect?: (unitId: UnitId) => void;
  onClose?: () => void;
} = {}) {
  return renderWithProviders(
    <UnitSheet
      visible={visible}
      units={temperatureUnits}
      selectedUnitId={selectedUnitId}
      locale="pt-BR"
      strings={strings}
      onSelect={onSelect}
      onClose={onClose}
    />,
  ).then((view) => ({ view, onSelect, onClose }));
}

describe('bottom sheet de unidades (PRODUCT.md §5.4)', () => {
  it('mostra somente as unidades recebidas, que são as da categoria atual', async () => {
    const { view } = await renderSheet();

    expect(view.getByTestId('unit-option-celsius')).toBeOnTheScreen();
    expect(view.getByTestId('unit-option-fahrenheit')).toBeOnTheScreen();
    expect(view.getByTestId('unit-option-kelvin')).toBeOnTheScreen();
    // Unidade de outra categoria não aparece.
    expect(view.queryByTestId('unit-option-meter')).toBeNull();
  });

  it('exibe nome completo e símbolo', async () => {
    const { view } = await renderSheet();

    expect(view.getByTestId('unit-option-fahrenheit')).toHaveTextContent(/Fahrenheit/);
    expect(view.getByTestId('unit-option-fahrenheit')).toHaveTextContent(/°F/);
  });

  it('destaca a unidade selecionada', async () => {
    const { view } = await renderSheet({ selectedUnitId: 'kelvin' });

    expect(view.getByTestId('unit-option-kelvin')).toBeSelected();
    expect(view.getByTestId('unit-option-celsius')).not.toBeSelected();
  });

  it('deixa o título encolher para não empurrar o botão de fechar', async () => {
    const { view } = await renderSheet();

    // Com fonte ampliada, um título que não encolhe sairia da tela levando o
    // botão de fechar junto (TESTING.md §7: sem corte ou sobreposição).
    expect(view.getByRole('header')).toHaveStyle({ flexShrink: 1 });
  });

  it('não oferece campo de pesquisa', async () => {
    const { view } = await renderSheet();

    expect(view.queryByTestId('unit-search')).toBeNull();
  });

  it('selecionar uma unidade avisa o chamador', async () => {
    const onSelect = jest.fn();
    const { view } = await renderSheet({ onSelect });

    await fireEvent.press(view.getByTestId('unit-option-fahrenheit'));

    expect(onSelect).toHaveBeenCalledWith('fahrenheit');
  });

  it('fecha ao tocar fora', async () => {
    const onClose = jest.fn();
    const { view } = await renderSheet({ onClose });

    // O fundo é irmão do sheet, que declara `accessibilityViewIsModal`: a
    // biblioteca de testes o considera fora da árvore de acessibilidade, como
    // faria o iOS. Ele continua sendo alvo de toque — por isso a consulta
    // inclui elementos ocultos.
    const backdrop = view.getByTestId('unit-sheet-backdrop', { includeHiddenElements: true });

    await fireEvent.press(backdrop);

    expect(onClose).toHaveBeenCalled();
  });

  it('oferece um controle de fechar alcançável pelo leitor de tela (§9)', async () => {
    const onClose = jest.fn();
    const { view } = await renderSheet({ onClose });

    expect(view.getByLabelText('Fechar')).toBeOnTheScreen();

    await fireEvent.press(view.getByTestId('unit-sheet-close'));

    expect(onClose).toHaveBeenCalled();
  });

  it('fecha no botão voltar do Android', async () => {
    const onClose = jest.fn();
    const { view } = await renderSheet({ onClose });

    await fireEvent(view.getByTestId('unit-sheet-modal'), 'requestClose');

    expect(onClose).toHaveBeenCalled();
  });

  it('não renderiza nada quando invisível', async () => {
    const { view } = await renderSheet({ visible: false });

    expect(view.queryByTestId('unit-sheet')).toBeNull();
  });
});
