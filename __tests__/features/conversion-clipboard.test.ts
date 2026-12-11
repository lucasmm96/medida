import * as Clipboard from 'expo-clipboard';

import { buildClipboardText, copyConversionText } from '../../src/features/conversion/clipboard';

jest.mock('expo-clipboard', () => ({ setStringAsync: jest.fn(async () => true) }));

describe('cópia do resultado (PRODUCT.md §5.6 e D-018)', () => {
  it('inclui o número e o símbolo da unidade', () => {
    expect(buildClipboardText(328.0839895013123, 'foot', 'pt-BR')).toBe('328,08399 ft');
  });

  it('usa o separador decimal da localidade ativa', () => {
    expect(buildClipboardText(3.280839895013123, 'foot', 'pt-BR')).toBe('3,2808399 ft');
    expect(buildClipboardText(3.280839895013123, 'foot', 'en')).toBe('3.2808399 ft');
  });

  it('apresenta o mesmo arredondamento da tela, com o símbolo colado ao número', () => {
    expect(buildClipboardText(33.8, 'fahrenheit', 'pt-BR')).toBe('33,8 °F');
  });

  it('entrega o texto à área de transferência', async () => {
    await copyConversionText(33.8, 'fahrenheit', 'pt-BR');

    expect(Clipboard.setStringAsync).toHaveBeenCalledWith('33,8 °F');
  });
});
