/**
 * A lista de licenças é gerada por `npm run licenses:generate`. Este teste
 * existe para que ela não envelheça em silêncio quando uma dependência direta
 * for acrescentada ou removida.
 */

import { LICENSES } from '../../src/features/about/licenses';

// eslint-disable-next-line @typescript-eslint/no-require-imports
const packageJson = require('../../package.json') as {
  dependencies?: Record<string, string>;
};

describe('licenças das dependências diretas', () => {
  const declared = Object.keys(packageJson.dependencies ?? {}).sort();

  it('cobre exatamente as dependências de produção declaradas', () => {
    expect(LICENSES.map((entry) => entry.name).sort()).toEqual(declared);
  });

  it('não inclui dependências de desenvolvimento, que não são distribuídas', () => {
    const names = LICENSES.map((entry) => entry.name);

    expect(names).not.toContain('jest');
    expect(names).not.toContain('typescript');
  });

  it('declara licença para todos os itens', () => {
    for (const entry of LICENSES) {
      expect(entry.license.length).toBeGreaterThan(0);
      expect(entry.version.length).toBeGreaterThan(0);
    }
  });

  it('registra as versões realmente instaladas', () => {
    const expo = LICENSES.find((entry) => entry.name === 'expo');
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const installed = require('expo/package.json') as { version: string };

    expect(expo?.version).toBe(installed.version);
  });
});
