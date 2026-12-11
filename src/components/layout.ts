/**
 * Decisões de layout que não dependem de renderização.
 *
 * Ficam isoladas aqui para poderem ser testadas sem montar componentes —
 * a tela apenas as consulta com as dimensões reais da janela.
 */

/** Modo de layout derivado das dimensões da janela. */
export type LayoutMode = 'portrait' | 'landscape';

/**
 * Distância vertical, em pontos, a partir da qual o gesto para baixo fecha o
 * bottom sheet (PRODUCT.md §5.4: "deslizar para baixo").
 */
export const SWIPE_DISMISS_THRESHOLD = 60;

/**
 * Lado do alvo de toque, em pontos (PRODUCT.md §9: "alvos de toque
 * acessíveis"). O mínimo recomendado pelo Material Design é 48.
 *
 * É aplicado aos `IconButton` do Paper, cujo contêiner padrão no Material 3 é
 * 40 pt — `size` 24 mais 8 de padding de cada lado.
 */
export const TOUCH_TARGET = 48;

/**
 * Modo de layout para as dimensões dadas.
 *
 * PRODUCT.md §11 e D-027: retrato é prioritário, paisagem é permitida. O
 * critério é a comparação entre largura e altura — e não a orientação do
 * aparelho —, para que telas divididas e janelas redimensionadas sejam
 * tratadas corretamente.
 */
export function selectLayoutMode(width: number, height: number): LayoutMode {
  return width > height ? 'landscape' : 'portrait';
}

/** Indica se o deslocamento vertical do gesto deve fechar o bottom sheet. */
export function shouldDismissOnSwipe(dy: number): boolean {
  return dy >= SWIPE_DISMISS_THRESHOLD;
}
