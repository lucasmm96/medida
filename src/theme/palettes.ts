/**
 * Temas Material Design 3 do Medida (PRODUCT.md §9, D-028).
 *
 * A paleta aprovada é composta de três cores: primário `#2456A6`, container
 * `#DCE8FF` e primário escuro `#183D78`. PRODUCT.md §9 registra que a paleta
 * inicial é **sugerida e ainda não final** (pendência P-009) e que a composição
 * visual exata pode ser refinada sem alterar comportamentos aprovados.
 *
 * Para não inventar cores fora da paleta aprovada, o tema escuro **troca os
 * papéis** das mesmas três cores em vez de derivar novos tons: o azul claro
 * (`#DCE8FF`) passa a ser o primário, porque sobre fundo escuro é a cor com
 * contraste suficiente, e o azul escuro (`#183D78`) passa a ser o container.
 * Fundos, superfícies e demais papéis permanecem os do Material 3 padrão.
 *
 * A seleção entre os dois temas é provisória nesta fase: ver
 * `getActiveColorScheme` em `app/_layout.tsx`.
 */

import { MD3DarkTheme, MD3LightTheme, type MD3Theme } from 'react-native-paper';

/** Cores aprovadas em PRODUCT.md §9. */
export const PALETTE = {
  primary: '#2456A6',
  primaryContainer: '#DCE8FF',
  darkPrimary: '#183D78',
} as const;

export const lightTheme: MD3Theme = {
  ...MD3LightTheme,
  colors: {
    ...MD3LightTheme.colors,
    primary: PALETTE.primary,
    onPrimary: '#FFFFFF',
    primaryContainer: PALETTE.primaryContainer,
    onPrimaryContainer: PALETTE.darkPrimary,
  },
};

export const darkTheme: MD3Theme = {
  ...MD3DarkTheme,
  colors: {
    ...MD3DarkTheme.colors,
    primary: PALETTE.primaryContainer,
    onPrimary: PALETTE.darkPrimary,
    primaryContainer: PALETTE.darkPrimary,
    onPrimaryContainer: PALETTE.primaryContainer,
  },
};

/** Tema correspondente ao esquema de cores do sistema. */
export function getTheme(scheme: 'light' | 'dark' | null | undefined): MD3Theme {
  return scheme === 'dark' ? darkTheme : lightTheme;
}
