/**
 * Parsing localizado e estados transitórios — TESTING.md §4.
 *
 * A política estrita foi aprovada em 2026-12-11 (P-003): o separador de
 * milhar só vale em posição de agrupamento e a localidade ativa nunca é
 * inferida do texto (D-031).
 */

import { normalizeInputText, parseNumber } from '../../src/core/number-format/parse';
import type { LocaleId } from '../../src/core/locale';

describe('parsing em pt-BR', () => {
  const ptBR: LocaleId = 'pt-BR';

  it('trata o campo vazio', () => {
    expect(parseNumber('', ptBR)).toEqual({ status: 'empty' });
    expect(parseNumber('   ', ptBR)).toEqual({ status: 'empty' });
  });

  it('reconhece os estados incompletos, que não geram resultado nem erro', () => {
    expect(parseNumber('-', ptBR)).toEqual({ status: 'incomplete' });
    expect(parseNumber('−', ptBR)).toEqual({ status: 'incomplete' });
    expect(parseNumber(',', ptBR)).toEqual({ status: 'incomplete' });
    expect(parseNumber('1,', ptBR)).toEqual({ status: 'incomplete' });
    expect(parseNumber('-1,', ptBR)).toEqual({ status: 'incomplete' });
  });

  it('interpreta inteiros e decimais', () => {
    expect(parseNumber('0', ptBR)).toEqual({ status: 'valid', value: 0 });
    expect(parseNumber('42', ptBR)).toEqual({ status: 'valid', value: 42 });
    expect(parseNumber('1,5', ptBR)).toEqual({ status: 'valid', value: 1.5 });
    expect(parseNumber(',5', ptBR)).toEqual({ status: 'valid', value: 0.5 });
    expect(parseNumber('  42  ', ptBR)).toEqual({ status: 'valid', value: 42 });
    expect(parseNumber('1234', ptBR)).toEqual({ status: 'valid', value: 1234 });
  });

  it('mantém zeros à esquerda como dígitos significativos', () => {
    expect(parseNumber('007', ptBR)).toEqual({ status: 'valid', value: 7 });
    expect(parseNumber('000', ptBR)).toEqual({ status: 'valid', value: 0 });
    expect(parseNumber('00,50', ptBR)).toEqual({ status: 'valid', value: 0.5 });
  });

  it('aceita o separador de milhar em posição válida (colagem)', () => {
    expect(parseNumber('1.234', ptBR)).toEqual({ status: 'valid', value: 1234 });
    expect(parseNumber('12.345', ptBR)).toEqual({ status: 'valid', value: 12345 });
    expect(parseNumber('1.234.567', ptBR)).toEqual({ status: 'valid', value: 1234567 });
    expect(parseNumber('1.234,56', ptBR)).toEqual({ status: 'valid', value: 1234.56 });
    expect(parseNumber('-1.234,5', ptBR)).toEqual({ status: 'valid', value: -1234.5 });
  });

  it('rejeita separador de milhar fora de posição', () => {
    expect(parseNumber('1.23', ptBR)).toEqual({ status: 'invalid' });
    expect(parseNumber('1234.567', ptBR)).toEqual({ status: 'invalid' });
    expect(parseNumber('.123', ptBR)).toEqual({ status: 'invalid' });
    expect(parseNumber('1.2345', ptBR)).toEqual({ status: 'invalid' });
    expect(parseNumber('1..234', ptBR)).toEqual({ status: 'invalid' });
  });

  it('rejeita texto que não é número na localidade ativa', () => {
    expect(parseNumber('abc', ptBR)).toEqual({ status: 'invalid' });
    expect(parseNumber('1,2,3', ptBR)).toEqual({ status: 'invalid' });
    expect(parseNumber('1,234.56', ptBR)).toEqual({ status: 'invalid' });
    expect(parseNumber('1 234', ptBR)).toEqual({ status: 'invalid' });
    expect(parseNumber('+5', ptBR)).toEqual({ status: 'invalid' });
    expect(parseNumber('+', ptBR)).toEqual({ status: 'invalid' });
    expect(parseNumber('1-2', ptBR)).toEqual({ status: 'invalid' });
  });

  it('recusa notação científica na entrada (decidido em 2026-12-11)', () => {
    expect(parseNumber('1e5', ptBR)).toEqual({ status: 'invalid' });
    expect(parseNumber('1E5', ptBR)).toEqual({ status: 'invalid' });
    expect(parseNumber('1,5e3', ptBR)).toEqual({ status: 'invalid' });
    expect(parseNumber('1,2345679 × 10⁻⁷', ptBR)).toEqual({ status: 'invalid' });
  });

  it('aceita o sinal de menos tipográfico do controle +/−', () => {
    expect(parseNumber('−1,5', ptBR)).toEqual({ status: 'valid', value: -1.5 });
    expect(parseNumber('−273,15', ptBR)).toEqual({ status: 'valid', value: -273.15 });
  });

  it('normaliza o zero negativo', () => {
    const parsed = parseNumber('-0', ptBR);
    expect(parsed.status).toBe('valid');
    expect(parsed.status === 'valid' ? Object.is(parsed.value, -0) : null).toBe(false);
  });

  it('rejeita entrada que estoura o domínio de double', () => {
    expect(parseNumber(`1${'0'.repeat(400)}`, ptBR)).toEqual({ status: 'invalid' });
  });

  it('lê 0.001 como mil e um em pt-BR, não como milésimo', () => {
    // Consequência direta da política estrita: em pt-BR o ponto é separador
    // de milhar, então "0.001" é o número 1 agrupado — não 0,001.
    expect(parseNumber('0.001', ptBR)).toEqual({ status: 'valid', value: 1 });
  });
});

describe('parsing em en', () => {
  const en: LocaleId = 'en';

  it('troca os papéis dos separadores', () => {
    expect(parseNumber('1,234.56', en)).toEqual({ status: 'valid', value: 1234.56 });
    expect(parseNumber('1,234', en)).toEqual({ status: 'valid', value: 1234 });
    expect(parseNumber('1.5', en)).toEqual({ status: 'valid', value: 1.5 });
    expect(parseNumber('.5', en)).toEqual({ status: 'valid', value: 0.5 });
    expect(parseNumber('1,234,567', en)).toEqual({ status: 'valid', value: 1234567 });
  });

  it('rejeita a convenção da outra localidade sem tentar adivinhá-la (D-031)', () => {
    expect(parseNumber('1.234,56', en)).toEqual({ status: 'invalid' });
    expect(parseNumber('1,23', en)).toEqual({ status: 'invalid' });
    expect(parseNumber(',5', en)).toEqual({ status: 'invalid' });
  });

  it('trata o separador decimal isolado como incompleto', () => {
    expect(parseNumber('.', en)).toEqual({ status: 'incomplete' });
    expect(parseNumber('1.', en)).toEqual({ status: 'incomplete' });
  });
});

describe('leitura do mesmo texto nas duas localidades', () => {
  it('interpreta 1.234 de formas diferentes, decidindo só pela localidade ativa', () => {
    expect(parseNumber('1.234', 'pt-BR')).toEqual({ status: 'valid', value: 1234 });
    expect(parseNumber('1.234', 'en')).toEqual({ status: 'valid', value: 1.234 });
  });

  it('interpreta ,5 de formas diferentes', () => {
    expect(parseNumber(',5', 'pt-BR')).toEqual({ status: 'valid', value: 0.5 });
    expect(parseNumber(',5', 'en')).toEqual({ status: 'invalid' });
  });
});

describe('normalização ao perder o foco (D-032)', () => {
  it('remove zeros à esquerda em pt-BR', () => {
    expect(normalizeInputText('007', 'pt-BR')).toBe('7');
    expect(normalizeInputText('000', 'pt-BR')).toBe('0');
    expect(normalizeInputText('0', 'pt-BR')).toBe('0');
    expect(normalizeInputText('0007,5', 'pt-BR')).toBe('7,5');
    expect(normalizeInputText('00,50', 'pt-BR')).toBe('0,50');
    expect(normalizeInputText('-007', 'pt-BR')).toBe('-7');
    expect(normalizeInputText('  42  ', 'pt-BR')).toBe('42');
  });

  it('não arredonda nem reagrupa o que o usuário digitou', () => {
    expect(normalizeInputText('1,50', 'pt-BR')).toBe('1,50');
    expect(normalizeInputText('1.234', 'pt-BR')).toBe('1.234');
    expect(normalizeInputText('0,5', 'pt-BR')).toBe('0,5');
  });

  it('normaliza -0 para 0', () => {
    expect(normalizeInputText('-0', 'pt-BR')).toBe('0');
    expect(normalizeInputText('-0,0', 'pt-BR')).toBe('0,0');
  });

  it('preserva o caractere de sinal digitado, sem reescrevê-lo', () => {
    // D-032 autoriza remover zeros à esquerda; reescrever o sinal estaria
    // fora do que foi aprovado.
    expect(normalizeInputText('−007', 'pt-BR')).toBe('−7');
    expect(normalizeInputText('-007', 'pt-BR')).toBe('-7');
  });

  it('deixa inalterado o que está fora do alcance de D-032', () => {
    expect(normalizeInputText(',5', 'pt-BR')).toBe(',5');
    expect(normalizeInputText('0.001', 'pt-BR')).toBe('0.001');
    expect(normalizeInputText('abc', 'pt-BR')).toBe('abc');
    expect(normalizeInputText('-', 'pt-BR')).toBe('-');
    expect(normalizeInputText('', 'pt-BR')).toBe('');
  });

  it('respeita os separadores de en', () => {
    expect(normalizeInputText('007', 'en')).toBe('7');
    expect(normalizeInputText('0.5', 'en')).toBe('0.5');
    expect(normalizeInputText('0,001', 'en')).toBe('0,001');
  });
});

describe('separador de milhar dentro da parte fracionária', () => {
  it('invalida a entrada', () => {
    expect(parseNumber('1,5.6', 'pt-BR')).toEqual({ status: 'invalid' });
    expect(parseNumber('1.234,5.6', 'pt-BR')).toEqual({ status: 'invalid' });
    expect(parseNumber('1.5,6', 'en')).toEqual({ status: 'invalid' });
  });
});
