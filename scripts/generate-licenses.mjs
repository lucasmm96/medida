#!/usr/bin/env node
/**
 * Gera `src/features/about/licenses.ts` a partir das dependências diretas
 * declaradas em `package.json`.
 *
 * Uso: `npm run licenses:generate`
 *
 * **Alcance (decidido em 2026-12-11).** Somente `dependencies` — o que é
 * distribuído no aplicativo. `devDependencies` não entram no pacote e não são
 * licenciadas ao usuário final. As dependências transitivas também ficam de
 * fora; a lista completa pertence à preparação de publicação (Fase 5).
 *
 * A licença é lida do campo `license` do próprio pacote instalado, e o
 * resultado é conferido contra `package.json` por
 * `__tests__/features/licenses.test.ts`, para que a lista não envelheça em
 * silêncio.
 */

import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const projectRoot = join(dirname(fileURLToPath(import.meta.url)), '..');
const outputPath = join(projectRoot, 'src/features/about/licenses.ts');

const packageJson = JSON.parse(readFileSync(join(projectRoot, 'package.json'), 'utf8'));
const dependencyNames = Object.keys(packageJson.dependencies ?? {}).sort();

function readLicense(name) {
  const manifestPath = join(projectRoot, 'node_modules', name, 'package.json');
  const manifest = JSON.parse(readFileSync(manifestPath, 'utf8'));

  const license =
    typeof manifest.license === 'string'
      ? manifest.license
      : Array.isArray(manifest.licenses)
        ? manifest.licenses.map((entry) => entry.type).join(', ')
        : 'não declarada';

  return { name, version: manifest.version, license };
}

const entries = dependencyNames.map(readLicense);

const lines = entries.map(
  (entry) =>
    `  { name: ${JSON.stringify(entry.name)}, version: ${JSON.stringify(entry.version)}, ` +
    `license: ${JSON.stringify(entry.license)} },`,
);

const contents = `/**
 * Licenças das dependências diretas de produção.
 *
 * **Arquivo gerado.** Não editar à mão: rode \`npm run licenses:generate\` e
 * confirme a diferença. A origem é o campo \`license\` de cada pacote instalado.
 *
 * Escopo decidido em 2026-12-11: apenas \`dependencies\` de \`package.json\`.
 * As licenças completas de cada projeto acompanham o próprio projeto.
 */

export interface LicenseEntry {
  readonly name: string;
  readonly version: string;
  readonly license: string;
}

export const LICENSES: readonly LicenseEntry[] = [
${lines.join('\n')}
];
`;

writeFileSync(outputPath, contents, 'utf8');
process.stdout.write(`licenças geradas: ${entries.length} dependências em ${outputPath}\n`);
