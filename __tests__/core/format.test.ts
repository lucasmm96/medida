/**
 * Formatação, precisão e notação científica — TESTING.md §3.4 e §4.
 */

import {
  formatNumber,
  formatPlainNumber,
  formatValueWithUnit,
  roundForDisplay,
  SIGNIFICANT_DIGITS,
  usesScientificNotation,
} from '../../src/core/number-format/format';
import { parseNumber } from '../../src/core/number-format/parse';

describe('arredondamento para apresentação', () => {
  it('usa 8 algarismos significativos (D-014)', () => {
    expect(SIGNIFICANT_DIGITS).toBe(8);
    expect(roundForDisplay(1 / 3)).toBe(0.33333333);
    expect(roundForDisplay(2 / 3)).toBe(0.66666667);
    expect(roundForDisplay(0.123456789)).toBe(0.12345679);
    expect(roundForDisplay(123456789)).toBe(123456790);
  });

  it('resolve empates para longe do zero (P-005, aprovado em 2026-12-11)', () => {
    // 12345678.5 tem 9 algarismos e é exatamente representável em double.
    expect(roundForDisplay(12345678.5)).toBe(12345679);
    expect(roundForDisplay(-12345678.5)).toBe(-12345679);
  });

  it('remove o ruído binário antes de apresentar', () => {
    expect(roundForDisplay(0.1 + 0.2)).toBe(0.3);
    expect(roundForDisplay(36.6 * 2.5)).toBe(91.5);
  });

  it('normaliza o zero negativo', () => {
    expect(Object.is(roundForDisplay(-0), 0)).toBe(true);
    expect(roundForDisplay(0)).toBe(0);
  });

  it('é idempotente', () => {
    const values = [1 / 3, 0.1 + 0.2, 12345678.5, 1e-7, 5e-7, 999999999999.9, -1234.5678];
    for (const value of values) {
      const once = roundForDisplay(value);
      expect(roundForDisplay(once)).toBe(once);
    }
  });

  it('recusa valores não finitos', () => {
    expect(() => roundForDisplay(Number.NaN)).toThrow(RangeError);
    expect(() => roundForDisplay(Number.POSITIVE_INFINITY)).toThrow(RangeError);
    expect(() => roundForDisplay(Number.NEGATIVE_INFINITY)).toThrow(RangeError);
  });
});

describe('limiar da notação científica (D-015)', () => {
  it('não usa notação científica em 10⁻⁶ nem abaixo de 10¹²', () => {
    expect(usesScientificNotation(1e-6)).toBe(false);
    expect(usesScientificNotation(1e11)).toBe(false);
    expect(usesScientificNotation(999999999999)).toBe(false); // valor sem arredondar
    expect(usesScientificNotation(0)).toBe(false);
  });

  it('usa notação científica abaixo de 10⁻⁶ e a partir de 10¹²', () => {
    expect(usesScientificNotation(9.9999999e-7)).toBe(true);
    expect(usesScientificNotation(1e12)).toBe(true);
    expect(usesScientificNotation(1e12 + 1)).toBe(true);
    expect(usesScientificNotation(-1e12)).toBe(true);
  });

  it('decide sobre o valor arredondado, não sobre o original', () => {
    // 999999999999.9 tem 8 algarismos significativos iguais a 10¹².
    expect(roundForDisplay(999999999999.9)).toBe(1e12);
    expect(formatNumber(999999999999.9, 'pt-BR')).toBe('1 × 10¹²');
    expect(formatNumber(999999999999, 'pt-BR')).toBe('1 × 10¹²');
    // Já 99999999999,9 arredonda para 10¹¹, que fica abaixo do limiar.
    expect(formatNumber(99999999999.9, 'pt-BR')).toBe('100.000.000.000');
  });
});

describe('formatação em pt-BR', () => {
  it('usa ponto como milhar e vírgula como decimal (PRODUCT.md §6)', () => {
    expect(formatNumber(1234.56, 'pt-BR')).toBe('1.234,56');
    expect(formatNumber(1234567, 'pt-BR')).toBe('1.234.567');
    expect(formatNumber(100, 'pt-BR')).toBe('100');
    expect(formatNumber(0.5, 'pt-BR')).toBe('0,5');
    expect(formatNumber(0, 'pt-BR')).toBe('0');
    expect(formatNumber(-273.15, 'pt-BR')).toBe('-273,15');
  });

  it('não exibe casas decimais inúteis em inteiros', () => {
    expect(formatNumber(212, 'pt-BR')).toBe('212');
    expect(formatNumber(1000, 'pt-BR')).toBe('1.000');
  });

  it('preserva o zero inicial da parte fracionária', () => {
    expect(formatNumber(328.084, 'pt-BR')).toBe('328,084');
    expect(formatNumber(1.005, 'pt-BR')).toBe('1,005');
  });

  it('apresenta 10⁻⁶ em forma decimal e 5 × 10⁻⁷ em notação científica', () => {
    expect(formatNumber(1e-6, 'pt-BR')).toBe('0,000001');
    expect(formatNumber(5e-7, 'pt-BR')).toBe('5 × 10⁻⁷');
    expect(formatNumber(1e-7, 'pt-BR')).toBe('1 × 10⁻⁷');
  });

  it('formata a notação científica com × e expoente sobrescrito', () => {
    expect(formatNumber(0.00000012345679, 'pt-BR')).toBe('1,2345679 × 10⁻⁷');
    expect(formatNumber(1e12, 'pt-BR')).toBe('1 × 10¹²');
    expect(formatNumber(1.5e15, 'pt-BR')).toBe('1,5 × 10¹⁵');
    expect(formatNumber(-5e-7, 'pt-BR')).toBe('-5 × 10⁻⁷');
    expect(formatNumber(-1.5e12, 'pt-BR')).toBe('-1,5 × 10¹²');
  });

  it('arredonda para 8 algarismos antes de agrupar', () => {
    expect(formatNumber(123456789012, 'pt-BR')).toBe('123.456.790.000');
  });
});

describe('formatação em en', () => {
  it('usa vírgula como milhar e ponto como decimal', () => {
    expect(formatNumber(1234.56, 'en')).toBe('1,234.56');
    expect(formatNumber(0.5, 'en')).toBe('0.5');
    expect(formatNumber(1234567, 'en')).toBe('1,234,567');
    expect(formatNumber(-273.15, 'en')).toBe('-273.15');
  });

  it('troca o separador do decimal também na notação científica', () => {
    expect(formatNumber(0.00000012345679, 'en')).toBe('1.2345679 × 10⁻⁷');
    expect(formatNumber(1e-6, 'en')).toBe('0.000001');
    expect(formatNumber(5e-7, 'en')).toBe('5 × 10⁻⁷');
  });
});

describe('mudança de idioma preserva o valor (D-024)', () => {
  it('reapresenta o mesmo número em outra localidade', () => {
    const value = 1234.56;
    expect(formatNumber(value, 'pt-BR')).toBe('1.234,56');
    expect(formatNumber(value, 'en')).toBe('1,234.56');
    // O valor lido de volta é idêntico nas duas localidades.
    const inPtBr = parseNumber(formatNumber(value, 'pt-BR'), 'pt-BR');
    const inEn = parseNumber(formatNumber(value, 'en'), 'en');
    expect(inPtBr).toEqual({ status: 'valid', value: roundForDisplay(value) });
    expect(inEn).toEqual({ status: 'valid', value: roundForDisplay(value) });
  });
});

describe('número com símbolo da unidade (PRODUCT.md §5.6)', () => {
  it('formata como no exemplo de cópia', () => {
    expect(formatValueWithUnit(328.084, 'foot', 'pt-BR')).toBe('328,084 ft');
    expect(formatValueWithUnit(1, 'meter', 'en')).toBe('1 m');
    expect(formatValueWithUnit(1, 'meter', 'pt-BR')).toBe('1 m');
    expect(formatValueWithUnit(2.5, 'us-fluid-ounce', 'en')).toBe('2.5 fl oz');
  });

  it('rejeita unidades desconhecidas', () => {
    expect(() => formatValueWithUnit(1, 'parsec', 'pt-BR')).toThrow('Unidade desconhecida: parsec');
  });
});

describe('valores extremos', () => {
  it('apresenta o menor double positivo sem estourar', () => {
    // Number.MIN_VALUE é 5e-324, cuja expansão decimal é 4,9406565e-324.
    expect(formatNumber(Number.MIN_VALUE, 'pt-BR')).toBe('4,9406565 × 10⁻³²⁴');
    expect(formatNumber(-Number.MIN_VALUE, 'pt-BR')).toBe('-4,9406565 × 10⁻³²⁴');
  });

  it('apresenta o maior double positivo sem estourar', () => {
    expect(formatNumber(Number.MAX_VALUE, 'pt-BR')).toBe('1,7976931 × 10³⁰⁸');
    expect(formatNumber(1e308, 'pt-BR')).toBe('1 × 10³⁰⁸');
  });

  it('apresenta um denormal em notação científica', () => {
    expect(formatNumber(1e-320, 'pt-BR')).toBe('9,9998887 × 10⁻³²¹');
  });

  it('escreve o expoente em sobrescrito, nunca em dígitos ASCII', () => {
    const rendered = formatNumber(1e-320, 'pt-BR');
    const [mantissa, exponent] = rendered.split('× 10');

    expect(mantissa).toBe('9,9998887 ');
    expect(exponent).toBe('⁻³²¹');
    expect(exponent).not.toMatch(/[0-9]/u);
  });
});

describe('forma decimal sem notação científica', () => {
  it('mantém valores pequenos em forma decimal, legível pelo parser', () => {
    expect(formatPlainNumber(5e-7, 'pt-BR')).toBe('0,0000005');
    expect(formatPlainNumber(5e-7, 'en')).toBe('0.0000005');
    expect(formatPlainNumber(1e-6, 'pt-BR')).toBe('0,000001');
  });

  it('mantém valores grandes em forma decimal', () => {
    expect(formatPlainNumber(1e12, 'pt-BR')).toBe('1.000.000.000.000');
    expect(formatPlainNumber(1e12, 'en')).toBe('1,000,000,000,000');
  });

  it('serve à inversão (D-017): o texto volta a ser lido como o valor apresentado', () => {
    const values = [0, 1, 1 / 3, 0.1 + 0.2, 1234.56, 328.084, 5e-7, 1e-7, 1e12, 123456789012];

    for (const locale of ['pt-BR', 'en'] as const) {
      for (const value of values) {
        const presented = roundForDisplay(value);
        const reparsed = parseNumber(formatPlainNumber(value, locale), locale);
        expect({ locale, value, reparsed }).toEqual({
          locale,
          value,
          reparsed: { status: 'valid', value: presented },
        });
      }
    }
  });
});
