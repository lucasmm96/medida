/**
 * Estado temporário da conversão compartilhado pela aplicação.
 *
 * O provedor fica montado **acima da pilha de navegação**, em
 * `app/_layout.tsx`. É o que preserva a conversão ao abrir e fechar as
 * configurações (PRODUCT.md §8 e D-023) **exclusivamente em memória**: o estado
 * vive no React enquanto a aplicação estiver viva, e nada dele é gravado
 * (§7.3, §12 e D-006).
 *
 * A alternativa — deixar o estado na tela principal e contar com a pilha para
 * mantê-la montada — dependeria de detalhes de montagem da navegação. Com o
 * provedor acima da pilha, a preservação não depende de qual tela está em foco.
 */

import { createContext, useContext, type ReactNode } from 'react';

import { usePreferences } from '../preferences/PreferencesContext';
import { useConversion, type ConversionController } from './useConversion';

const ConversionContext = createContext<ConversionController | null>(null);

export function ConversionProvider({ children }: { children: ReactNode }) {
  // O idioma vem das preferências; quando ele muda, `useConversion` recria o
  // reducer e o estado permanece (D-024).
  const { locale } = usePreferences();
  const controller = useConversion(locale);

  return <ConversionContext.Provider value={controller}>{children}</ConversionContext.Provider>;
}

export function useConversionController(): ConversionController {
  const value = useContext(ConversionContext);

  if (value === null) {
    throw new Error('useConversionController exige que a árvore esteja dentro de ConversionProvider.');
  }

  return value;
}
