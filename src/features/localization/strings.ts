/**
 * Textos da interface, por idioma.
 *
 * Só existem aqui os textos que a interface cria. **Nomes de unidades não
 * ficam neste arquivo**: eles pertencem ao catálogo do motor
 * (`Unit.names`, decidido em T-015) e são lidos de lá, para não haver duas
 * fontes para o mesmo nome.
 *
 * Os nomes de categoria de PRODUCT.md §3 são rótulos de interface — o catálogo
 * guarda apenas o identificador (`Category.id`), não um nome de exibição.
 *
 * A tabela cobre `pt-BR` e `en` porque PRODUCT.md §7.1 exige os dois idiomas na
 * interface. Qual deles está ativo é decidido pelas preferências
 * (`src/features/preferences`), que resolvem a escolha do usuário e o idioma do
 * sistema.
 */

import type { CategoryId, ConversionIssue, ConversionResult, LocaleId } from '../../core';
import type { LanguagePreference, ThemePreference } from '../preferences/types';

/** Textos da interface. */
export interface UiStrings {
  readonly appName: string;
  readonly categorySection: string;
  readonly categoryNames: Readonly<Record<CategoryId, string>>;
  readonly fromField: string;
  readonly toField: string;
  readonly invert: string;
  readonly clear: string;
  readonly copy: string;
  readonly copied: string;
  readonly toggleSign: string;
  readonly unitSheetTitle: string;
  readonly close: string;
  readonly selectedUnit: string;
  /** Mensagens de erro discreto, sem modal (D-030). */
  readonly errors: Readonly<Record<ConversionIssue | 'invalid', string>>;
  /** Configurações (PRODUCT.md §8). */
  readonly settingsTitle: string;
  readonly openSettings: string;
  readonly appearanceSection: string;
  readonly themeNames: Readonly<Record<ThemePreference, string>>;
  readonly languageSection: string;
  readonly languageNames: Readonly<Record<LanguagePreference, string>>;
  readonly aboutSection: string;
  readonly versionLabel: string;
  readonly privacyTitle: string;
  readonly privacyBody: string;
  readonly licensesTitle: string;
  readonly licensesNote: string;
  /** Rótulo do valor lido no lugar da versão quando ela não está disponível. */
  readonly unknownValue: string;
}

/**
 * **Pendência para a Fase 5 (REL-006).** O texto de `privacyBody` descreve o
 * comportamento efetivamente implementado — operação offline, ausência de
 * coleta, de rede e de segundo plano, e persistência restrita a tema e idioma.
 * Ele precisa ser revalidado contra o comportamento final e contra a versão
 * publicada na Google Play antes do lançamento; não substitui a política de
 * privacidade exigida pela loja.
 */
const PT_BR: UiStrings = {
  appName: 'Medida',
  categorySection: 'Categoria',
  categoryNames: {
    length: 'Comprimento',
    mass: 'Massa',
    temperature: 'Temperatura',
    volume: 'Volume',
    speed: 'Velocidade',
    area: 'Área',
  },
  fromField: 'De',
  toField: 'Para',
  invert: 'Inverter unidades',
  clear: 'Limpar',
  copy: 'Copiar resultado',
  copied: 'Copiado',
  toggleSign: 'Alternar sinal',
  unitSheetTitle: 'Selecionar unidade',
  close: 'Fechar',
  selectedUnit: 'Unidade selecionada',
  errors: {
    invalid: 'Número inválido',
    'not-finite': 'Valor fora dos limites',
    'result-out-of-range': 'Resultado fora dos limites',
    'negative-not-allowed': 'Negativos só são permitidos em temperatura',
    'below-absolute-zero': 'Abaixo do zero absoluto',
  },
  settingsTitle: 'Configurações',
  openSettings: 'Abrir configurações',
  appearanceSection: 'Aparência',
  themeNames: {
    system: 'Automático',
    light: 'Claro',
    dark: 'Escuro',
  },
  languageSection: 'Idioma',
  languageNames: {
    system: 'Automático',
    'pt-BR': 'Português (Brasil)',
    en: 'English',
  },
  aboutSection: 'Sobre',
  versionLabel: 'Versão',
  privacyTitle: 'Política de privacidade',
  privacyBody:
    'O Medida funciona sem conexão: não faz nenhuma chamada de rede. Não há contas, login, ' +
    'servidor ou sincronização. Nenhum dado é coletado, transmitido ou compartilhado — não há ' +
    'analytics, publicidade nem telemetria. As únicas informações guardadas no aparelho são as ' +
    'suas preferências de tema e idioma, que não saem dele. Valores digitados, categoria, ' +
    'unidades escolhidas e resultados não são guardados. O aplicativo não executa nada em ' +
    'segundo plano.',
  licensesTitle: 'Licenças open source',
  licensesNote:
    'O Medida usa os projetos de código aberto abaixo. Cada um permanece sob a sua própria ' +
    'licença, com os direitos autorais de seus autores.',
  unknownValue: 'Não disponível',
};

const EN: UiStrings = {
  appName: 'Medida',
  categorySection: 'Category',
  categoryNames: {
    length: 'Length',
    mass: 'Mass',
    temperature: 'Temperature',
    volume: 'Volume',
    speed: 'Speed',
    area: 'Area',
  },
  fromField: 'From',
  toField: 'To',
  invert: 'Swap units',
  clear: 'Clear',
  copy: 'Copy result',
  copied: 'Copied',
  toggleSign: 'Toggle sign',
  unitSheetTitle: 'Select unit',
  close: 'Close',
  selectedUnit: 'Selected unit',
  errors: {
    invalid: 'Invalid number',
    'not-finite': 'Value out of range',
    'result-out-of-range': 'Result out of range',
    'negative-not-allowed': 'Negative values are allowed only for temperature',
    'below-absolute-zero': 'Below absolute zero',
  },
  settingsTitle: 'Settings',
  openSettings: 'Open settings',
  appearanceSection: 'Appearance',
  themeNames: {
    system: 'System',
    light: 'Light',
    dark: 'Dark',
  },
  languageSection: 'Language',
  languageNames: {
    system: 'System',
    'pt-BR': 'Português (Brasil)',
    en: 'English',
  },
  aboutSection: 'About',
  versionLabel: 'Version',
  privacyTitle: 'Privacy policy',
  privacyBody:
    'Medida works without a connection: it makes no network calls. There are no accounts, ' +
    'sign-in, server or sync. No data is collected, transmitted or shared — there is no ' +
    'analytics, advertising or telemetry. The only information stored on the device is your ' +
    'theme and language preferences, which never leave it. Typed values, category, chosen ' +
    'units and results are not stored. The app runs nothing in the background.',
  licensesTitle: 'Open source licenses',
  licensesNote:
    'Medida uses the open source projects below. Each one remains under its own license, with ' +
    'the copyright of its authors.',
  unknownValue: 'Not available',
};

const STRINGS: Readonly<Record<LocaleId, UiStrings>> = { 'pt-BR': PT_BR, en: EN };

export function getStrings(locale: LocaleId): UiStrings {
  return STRINGS[locale];
}

/**
 * Mensagem discreta do estado atual, ou `null` quando não há nada a sinalizar.
 *
 * `empty` e `incomplete` não produzem mensagem: PRODUCT.md §5.2 determina que
 * campo vazio e entrada incompleta aguardem finalização sem resultado nem erro.
 */
export function errorMessageFor(strings: UiStrings, result: ConversionResult): string | null {
  if (result.status === 'invalid') {
    return strings.errors.invalid;
  }
  if (result.status === 'out-of-range') {
    return strings.errors[result.reason];
  }
  return null;
}
