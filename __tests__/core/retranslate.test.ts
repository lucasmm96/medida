import { parseNumber, retranslateNumber, SUPPORTED_LOCALES, type LocaleId } from '../../src/core';

describe('retradução de texto entre localidades', () => {
  it('não altera o texto quando a localidade é a mesma', () => {
    expect(retranslateNumber('1.234,56', 'pt-BR', 'pt-BR')).toBe('1.234,56');
    expect(retranslateNumber('abc', 'en', 'en')).toBe('abc');
  });

  it('troca separador decimal e de milhar', () => {
    expect(retranslateNumber('1.234,56', 'pt-BR', 'en')).toBe('1,234.56');
    expect(retranslateNumber('1,234.56', 'en', 'pt-BR')).toBe('1.234,56');
  });

  it('preserva os dígitos exatamente como digitados, inclusive zeros', () => {
    expect(retranslateNumber('007,50', 'pt-BR', 'en')).toBe('007.50');
    expect(retranslateNumber('0,0000001', 'pt-BR', 'en')).toBe('0.0000001');
    expect(retranslateNumber('1.000.000', 'pt-BR', 'en')).toBe('1,000,000');
  });

  it('preserva o sinal negativo', () => {
    expect(retranslateNumber('-40,5', 'pt-BR', 'en')).toBe('-40.5');
    // Sinal tipográfico, aceito pelo parser e inserido pelo controle de
    // temperatura.
    expect(retranslateNumber('−40,5', 'pt-BR', 'en')).toBe('−40.5');
  });

  it('preserva entrada incompleta como incompleta', () => {
    expect(retranslateNumber('1,', 'pt-BR', 'en')).toBe('1.');
    expect(retranslateNumber(',', 'pt-BR', 'en')).toBe('.');
    expect(retranslateNumber('-', 'pt-BR', 'en')).toBe('-');
    expect(parseNumber(retranslateNumber('1,', 'pt-BR', 'en'), 'en').status).toBe('incomplete');
  });

  it('devolve texto inválido inalterado, sem descartar o que foi digitado', () => {
    expect(retranslateNumber('abc', 'pt-BR', 'en')).toBe('abc');
    expect(retranslateNumber('1.23', 'pt-BR', 'en')).toBe('1.23');
    expect(retranslateNumber('1,2,3', 'pt-BR', 'en')).toBe('1,2,3');
    expect(retranslateNumber('12,3,4', 'en', 'pt-BR')).toBe('12,3,4');
  });

  it('devolve vazio e espaços inalterados', () => {
    expect(retranslateNumber('', 'pt-BR', 'en')).toBe('');
    expect(retranslateNumber('  ', 'pt-BR', 'en')).toBe('  ');
  });
});

describe('invariantes da retradução', () => {
  /** Textos válidos ou incompletos em pt-BR, com a forma equivalente em en. */
  const PAIRS: readonly [string, string][] = [
    ['0', '0'],
    ['1', '1'],
    ['-40', '-40'],
    ['007,50', '007.50'],
    ['1.234,56', '1,234.56'],
    ['1.000.000', '1,000,000'],
    ['0,0000001', '0.0000001'],
    ['1.234.567,89', '1,234,567.89'],
    ['1,', '1.'],
    [',', '.'],
    ['-', '-'],
  ];

  it('reescreve cada texto para a forma esperada da outra localidade', () => {
    for (const [ptBr, en] of PAIRS) {
      expect(retranslateNumber(ptBr, 'pt-BR', 'en')).toBe(en);
      expect(retranslateNumber(en, 'en', 'pt-BR')).toBe(ptBr);
    }
  });

  it('preserva o valor interpretado em toda a lista', () => {
    for (const [ptBr] of PAIRS) {
      const original = parseNumber(ptBr, 'pt-BR');
      const retranslated = parseNumber(retranslateNumber(ptBr, 'pt-BR', 'en'), 'en');

      expect(retranslated.status).toBe(original.status);
      if (original.status === 'valid' && retranslated.status === 'valid') {
        expect(retranslated.value).toBe(original.value);
      }
    }
  });

  it('preserva o estado de leitura em toda a lista', () => {
    for (const [ptBr] of PAIRS) {
      const original = parseNumber(ptBr, 'pt-BR');
      const retranslated = parseNumber(retranslateNumber(ptBr, 'pt-BR', 'en'), 'en');

      expect(retranslated.status).toBe(original.status);
    }
  });

  it('é reversível: voltar à localidade de origem devolve o texto original', () => {
    for (const [ptBr] of PAIRS) {
      expect(retranslateNumber(retranslateNumber(ptBr, 'pt-BR', 'en'), 'en', 'pt-BR')).toBe(ptBr);
    }
  });

  it('vale para todos os pares de localidades suportadas', () => {
    for (const from of SUPPORTED_LOCALES as readonly LocaleId[]) {
      for (const to of SUPPORTED_LOCALES as readonly LocaleId[]) {
        for (const [ptBr, en] of PAIRS) {
          const text = from === 'pt-BR' ? ptBr : en;
          const expected = to === 'pt-BR' ? ptBr : en;

          expect(retranslateNumber(text, from, to)).toBe(expected);
        }
      }
    }
  });
});
