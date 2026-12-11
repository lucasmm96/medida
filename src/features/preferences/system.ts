/**
 * Leitura do ambiente do sistema, isolada num único ponto.
 *
 * Existe para que o resto da aplicação (e os testes) não dependa de módulos
 * nativos: as decisões ficam em `resolve.ts`, que recebe estes valores como
 * parâmetro.
 */

import { useLocales } from 'expo-localization';

/**
 * Idiomas do sistema, na ordem de preferência do usuário (§7.1).
 *
 * É reativo de propósito: o plugin de configuração do `expo-localization`
 * acrescenta `locale` a `android:configChanges`, o que **impede** o Android de
 * recriar a Activity quando o idioma do sistema muda. Sem assinar as mudanças,
 * a opção `system` de PRODUCT.md §7.1 só passaria a valer no próximo início do
 * aplicativo.
 *
 * A leitura imperativa (`getLocales`) não é usada em lugar nenhum: uma única
 * forma de ler o sistema evita que alguém capture os idiomas uma vez só.
 */
export function useSystemLanguageTags(): readonly string[] {
  const locales = useLocales();
  return locales.map((locale) => locale.languageTag);
}
