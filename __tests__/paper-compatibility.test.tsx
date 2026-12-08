import { render } from '@testing-library/react-native';
import {
  ActivityIndicator,
  Button,
  MD3LightTheme,
  PaperProvider,
  Switch,
  Text,
  TextInput,
} from 'react-native-paper';

/**
 * Validação empírica de compatibilidade (SETUP-002 / pendência P-002).
 *
 * A versão estável mais recente do React Native Paper (5.15.5) é desenvolvida
 * contra React Native 0.82 / React 19.1 e não declara suporte oficial a
 * React Native 0.88 / React 19.3, usados pelo Expo SDK 58. Este teste verifica
 * que os componentes Material Design 3 renderizam sem lançar erro.
 *
 * Não é um teste de produto: nenhuma tela do Medida é exercitada aqui.
 */
describe('React Native Paper 5.15.5 sob React Native 0.88 / React 19.3', () => {
  it('renderiza componentes Material 3 dentro do PaperProvider', async () => {
    const screen = await render(
      <PaperProvider theme={MD3LightTheme}>
        <Text variant="headlineSmall">Medida</Text>
        <TextInput label="Origem" value="1" onChangeText={() => {}} />
        <Button mode="contained" onPress={() => {}}>
          Converter
        </Button>
        <Switch value={false} onValueChange={() => {}} />
        <ActivityIndicator />
      </PaperProvider>
    );

    expect(screen.getByText('Medida')).toBeTruthy();
    expect(screen.getByText('Converter')).toBeTruthy();
    expect(screen.getByDisplayValue('1')).toBeTruthy();
  });
});
