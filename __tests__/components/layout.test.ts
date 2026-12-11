import {
  SWIPE_DISMISS_THRESHOLD,
  selectLayoutMode,
  shouldDismissOnSwipe,
} from '../../src/components/layout';

describe('modo de layout', () => {
  it('usa retrato quando a altura é maior que a largura', () => {
    expect(selectLayoutMode(390, 844)).toBe('portrait');
  });

  it('usa paisagem quando a largura é maior que a altura', () => {
    expect(selectLayoutMode(844, 390)).toBe('landscape');
  });

  it('trata dimensões iguais como retrato, que é a orientação prioritária (D-027)', () => {
    expect(selectLayoutMode(600, 600)).toBe('portrait');
  });
});

describe('limiar do gesto de fechar o bottom sheet', () => {
  it('fecha a partir do limiar', () => {
    expect(shouldDismissOnSwipe(SWIPE_DISMISS_THRESHOLD)).toBe(true);
    expect(shouldDismissOnSwipe(SWIPE_DISMISS_THRESHOLD + 1)).toBe(true);
  });

  it('não fecha abaixo do limiar', () => {
    expect(shouldDismissOnSwipe(SWIPE_DISMISS_THRESHOLD - 1)).toBe(false);
    expect(shouldDismissOnSwipe(0)).toBe(false);
  });

  it('não fecha com gesto para cima', () => {
    expect(shouldDismissOnSwipe(-SWIPE_DISMISS_THRESHOLD * 2)).toBe(false);
  });
});
