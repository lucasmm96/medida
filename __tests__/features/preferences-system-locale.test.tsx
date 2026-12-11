/**
 * Idioma automático acompanhando o aparelho.
 *
 * O provedor lê os idiomas do sistema por `useLocales`, que assina as mudanças
 * de idioma do Android. Isso não é detalhe: o plugin de configuração do
 * `expo-localization` acrescenta `locale` a `android:configChanges`, o que
 * impede o Android de recriar a Activity quando o idioma do aparelho muda —
 * sem a assinatura, a opção `system` de PRODUCT.md §7.1 só passaria a valer no
 * próximo início do aplicativo.
 *
 * O módulo nativo é substituído por uma versão mínima que também assina
 * mudanças, para que a troca de idioma do aparelho possa ser simulada.
 */

import { act, fireEvent } from '@testing-library/react-native';
import { Text } from 'react-native';

import { renderWithProviders } from '../helpers/providers';
import { usePreferences } from '../../src/features/preferences/PreferencesContext';

jest.mock('expo-localization', () => {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const React = require('react') as typeof import('react');
  const listeners = new Set<() => void>();
  let locales = [
    { languageTag: 'en-US', languageCode: 'en', regionCode: 'US', textDirection: 'ltr' },
  ];

  return {
    getLocales: () => locales,
    useLocales: () => {
      const [, forceRender] = React.useReducer((tick: number) => tick + 1, 0);

      React.useEffect(() => {
        listeners.add(forceRender);
        return () => {
          listeners.delete(forceRender);
        };
      }, []);

      return locales;
    },
    // Não faz parte da API real: permite ao teste simular a troca de idioma do
    // aparelho e notificar quem assina.
    __setLocales: (next: typeof locales) => {
      locales = next;
      listeners.forEach((notify) => notify());
    },
  };
});

const localization = jest.requireMock('expo-localization') as {
  __setLocales: (next: { languageTag: string; languageCode: string }[]) => void;
};

/** Mostra o idioma resolvido e permite fixá-lo, como em Configurações. */
function Harness() {
  const { locale, strings, setLanguage } = usePreferences();

  return (
    <>
      <Text testID="locale">{`${locale}|${strings.categorySection}`}</Text>
      <Text testID="fix-portuguese" onPress={() => setLanguage('pt-BR')}>
        fixar português
      </Text>
    </>
  );
}

describe('idioma automático (PRODUCT.md §7.1 e D-019)', () => {
  it('resolve pelo idioma do aparelho', async () => {
    const view = await renderWithProviders(<Harness />);

    expect(view.getByTestId('locale')).toHaveTextContent('en|Category');
  });

  it('acompanha a troca de idioma do aparelho sem reiniciar', async () => {
    const view = await renderWithProviders(<Harness />);
    expect(view.getByTestId('locale')).toHaveTextContent('en|Category');

    await act(async () => {
      localization.__setLocales([{ languageTag: 'pt-BR', languageCode: 'pt' }]);
    });

    expect(view.getByTestId('locale')).toHaveTextContent('pt-BR|Categoria');
  });

  it('não segue o aparelho depois que o idioma foi fixado', async () => {
    const view = await renderWithProviders(<Harness />);

    await fireEvent.press(view.getByTestId('fix-portuguese'));
    expect(view.getByTestId('locale')).toHaveTextContent('pt-BR|Categoria');

    await act(async () => {
      localization.__setLocales([{ languageTag: 'en-US', languageCode: 'en' }]);
    });

    expect(view.getByTestId('locale')).toHaveTextContent('pt-BR|Categoria');
  });
});
