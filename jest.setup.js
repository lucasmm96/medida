/**
 * Configuração compartilhada dos testes.
 *
 * Registrado em `setupFilesAfterEnv`, depois do ambiente do jest-expo.
 *
 * **AsyncStorage** é substituído pelo mock oficial do pacote: sem ele, o
 * módulo nativo não existe no ambiente de teste e todo teste exercitaria o
 * caminho de falha de armazenamento, que é justamente o que se quer testar
 * de forma explícita.
 *
 * **expo-localization** é fixado em `pt-BR` para que a suíte não dependa do
 * idioma da máquina que a executa (TECHNICAL.md §10). As regras de resolução
 * são testadas com listas de idiomas injetadas, em `preferences-resolve`.
 */

jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);

// A lista é uma constante de módulo para que `useLocales` devolva sempre a
// mesma referência, como o módulo real faz.
const mockLocales = [
  { languageTag: 'pt-BR', languageCode: 'pt', regionCode: 'BR', textDirection: 'ltr' },
];

jest.mock('expo-localization', () => ({
  getLocales: () => mockLocales,
  useLocales: () => mockLocales,
}));
