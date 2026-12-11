/**
 * Informações do aplicativo mostradas em Sobre (PRODUCT.md §8).
 *
 * A versão vem da configuração do Expo (`app.json`, campo `version`), que é a
 * fonte de verdade do `versionName` do build. Não é escrito à mão aqui para não
 * haver duas versões divergindo.
 */

import Constants from 'expo-constants';

/**
 * Versão exibida, ou `null` quando a configuração não está disponível.
 *
 * A interface troca `null` pelo rótulo "Não disponível" em vez de mostrar um
 * número inventado.
 */
export function getAppVersion(): string | null {
  return Constants.expoConfig?.version ?? null;
}
