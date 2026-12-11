import {
  localeFromSystemLanguages,
  resolveLocale,
  resolveTheme,
} from '../../src/features/preferences/resolve';

describe('tema efetivo (PRODUCT.md §7.2 e D-020)', () => {
  it('acompanha o sistema quando a preferência é automática', () => {
    expect(resolveTheme('system', 'dark')).toBe('dark');
    expect(resolveTheme('system', 'light')).toBe('light');
  });

  it('cai em claro quando o sistema não informa esquema', () => {
    expect(resolveTheme('system', null)).toBe('light');
    expect(resolveTheme('system', undefined)).toBe('light');
  });

  it('ignora o sistema quando a preferência é fixa', () => {
    expect(resolveTheme('light', 'dark')).toBe('light');
    expect(resolveTheme('dark', 'light')).toBe('dark');
  });
});

describe('idioma do sistema (P-008, aprovado em 2026-12-11)', () => {
  it('mapeia português para pt-BR', () => {
    expect(localeFromSystemLanguages(['pt-BR'])).toBe('pt-BR');
    expect(localeFromSystemLanguages(['pt'])).toBe('pt-BR');
    expect(localeFromSystemLanguages(['pt-PT'])).toBe('pt-BR');
  });

  it('mapeia inglês para en, com qualquer região', () => {
    expect(localeFromSystemLanguages(['en'])).toBe('en');
    expect(localeFromSystemLanguages(['en-US'])).toBe('en');
    expect(localeFromSystemLanguages(['en-GB'])).toBe('en');
  });

  it('cai em en para idioma não suportado', () => {
    expect(localeFromSystemLanguages(['fr-FR'])).toBe('en');
    expect(localeFromSystemLanguages(['ja'])).toBe('en');
    expect(localeFromSystemLanguages([])).toBe('en');
  });

  it('vence o primeiro idioma suportado da lista de preferências', () => {
    expect(localeFromSystemLanguages(['fr-FR', 'pt-BR'])).toBe('pt-BR');
    expect(localeFromSystemLanguages(['ja-JP', 'en-US'])).toBe('en');
    expect(localeFromSystemLanguages(['pt-BR', 'en-US'])).toBe('pt-BR');
  });

  it('tolera separador de subtração e caixa alta', () => {
    expect(localeFromSystemLanguages(['PT_br'])).toBe('pt-BR');
    expect(localeFromSystemLanguages(['EN-us'])).toBe('en');
  });
});

describe('idioma efetivo (PRODUCT.md §7.1 e D-019)', () => {
  it('acompanha o sistema quando a preferência é automática', () => {
    expect(resolveLocale('system', ['en-US'])).toBe('en');
    expect(resolveLocale('system', ['pt-BR'])).toBe('pt-BR');
  });

  it('ignora o sistema quando a preferência é fixa', () => {
    expect(resolveLocale('pt-BR', ['en-US'])).toBe('pt-BR');
    expect(resolveLocale('en', ['pt-BR'])).toBe('en');
  });
});
