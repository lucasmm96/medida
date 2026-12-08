import { render } from '@testing-library/react-native';

import IndexScreen from '../app/index';

describe('esqueleto da aplicação', () => {
  it('renderiza a tela provisória da Fase 0', async () => {
    const screen = await render(<IndexScreen />);

    expect(screen.getByTestId('skeleton-screen')).toBeTruthy();
    expect(screen.getByText('Medida')).toBeTruthy();
  });
});
