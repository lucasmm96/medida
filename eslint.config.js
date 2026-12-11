// https://docs.expo.dev/guides/using-eslint/
const { defineConfig } = require('eslint/config');
const expoConfig = require('eslint-config-expo/flat');

module.exports = defineConfig([
  expoConfig,
  {
    ignores: ['dist/*', 'android/*', 'ios/*', '.expo/*'],
  },
  {
    // O motor matemático é independente da interface: `src/core` não pode
    // importar React, React Native, Expo nem componentes de UI
    // (TECHNICAL.md §4 e critério de conclusão do Prompt 01).
    files: ['src/core/**/*.ts'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: [
                'react',
                'react-*',
                'react-dom',
                '@react-native/*',
                'react-native',
                'react-native-*',
                'expo',
                'expo-*',
                '@expo/*',
              ],
              message:
                'O motor em src/core deve ser puro: não importe React, React Native, Expo nem UI (TECHNICAL.md §4).',
            },
          ],
        },
      ],
    },
  },
]);
