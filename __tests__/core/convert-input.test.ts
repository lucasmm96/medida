/**
 * Fluxo completo texto → resultado — TESTING.md §3.3, §4 e critérios do
 * Prompt 01 ("sem NaN/infinito apresentado").
 */

import { convertInput } from '../../src/core/conversion/convert-input';
import {
  formatNumber,
  formatPlainNumber,
  roundForDisplay,
} from '../../src/core/number-format/format';
import { parseNumber } from '../../src/core/number-format/parse';
import { CATEGORIES } from '../../src/core/units/catalog';
import type { LocaleId } from '../../src/core/locale';

const LOCALES: readonly LocaleId[] = ['pt-BR', 'en'];

describe('estados do campo de origem', () => {
  it('não produz resultado nem zero artificial com o campo vazio', () => {
    expect(convertInput('', 'meter', 'foot', 'pt-BR')).toEqual({ status: 'empty' });
    expect(convertInput('   ', 'meter', 'foot', 'pt-BR')).toEqual({ status: 'empty' });
  });

  it('aguarda a finalização em entradas incompletas', () => {
    expect(convertInput('-', 'meter', 'foot', 'pt-BR')).toEqual({ status: 'incomplete' });
    expect(convertInput('1,', 'meter', 'foot', 'pt-BR')).toEqual({ status: 'incomplete' });
  });

  it('sinaliza texto inválido sem modal (D-030)', () => {
    expect(convertInput('abc', 'meter', 'foot', 'pt-BR')).toEqual({ status: 'invalid' });
    expect(convertInput('1e5', 'meter', 'foot', 'pt-BR')).toEqual({ status: 'invalid' });
  });

  it('recusa negativos fora de temperatura', () => {
    expect(convertInput('-5', 'meter', 'foot', 'pt-BR')).toEqual({
      status: 'out-of-range',
      reason: 'negative-not-allowed',
    });
  });

  it('recusa temperatura abaixo do zero absoluto', () => {
    expect(convertInput('-300', 'celsius', 'fahrenheit', 'pt-BR')).toEqual({
      status: 'out-of-range',
      reason: 'below-absolute-zero',
    });
    expect(convertInput('-460', 'fahrenheit', 'celsius', 'pt-BR')).toEqual({
      status: 'out-of-range',
      reason: 'below-absolute-zero',
    });
  });

  it('recusa resultado que estoura o domínio, sem apresentá-lo', () => {
    const hugeInput = `1${'0'.repeat(308)}`;
    expect(convertInput(hugeInput, 'meter', 'millimeter', 'pt-BR')).toEqual({
      status: 'out-of-range',
      reason: 'result-out-of-range',
    });
  });
});

describe('conversão completa', () => {
  it('converte metro para pé com 8 algarismos significativos', () => {
    const result = convertInput('1', 'meter', 'foot', 'pt-BR');
    expect(result.status).toBe('ok');
    if (result.status !== 'ok') {
      return;
    }
    expect(result.display).toBe('3,2808399');
    expect(result.value).toBe(1 / 0.3048);
  });

  it('mantém a precisão plena no valor e arredonda só na apresentação', () => {
    const result = convertInput('1', 'meter', 'foot', 'pt-BR');
    expect(result.status === 'ok' ? result.value : null).toBe(1 / 0.3048);
    expect(result.status === 'ok' ? result.value : null).not.toBe(3.2808399);
  });

  it('preserva o zero', () => {
    expect(convertInput('0', 'meter', 'foot', 'pt-BR')).toEqual({
      status: 'ok',
      value: 0,
      display: '0',
    });
  });

  it('converte temperatura nos pontos canônicos', () => {
    expect(convertInput('100', 'celsius', 'fahrenheit', 'pt-BR')).toEqual({
      status: 'ok',
      value: 212,
      display: '212',
    });
    expect(convertInput('-273,15', 'celsius', 'kelvin', 'pt-BR')).toEqual({
      status: 'ok',
      value: 0,
      display: '0',
    });
  });

  it('usa o par padrão de Comprimento, Metro → Pé (PRODUCT.md §4)', () => {
    expect(convertInput('1', 'meter', 'foot', 'pt-BR').status).toBe('ok');
  });
});

describe('mudança de idioma não altera o significado (D-024)', () => {
  it('mantém o mesmo valor numérico e reformata a apresentação', () => {
    const inPtBr = convertInput('1.234,56', 'meter', 'foot', 'pt-BR');
    const inEn = convertInput('1,234.56', 'meter', 'foot', 'en');

    expect(inPtBr.status).toBe('ok');
    expect(inEn.status).toBe('ok');
    if (inPtBr.status !== 'ok' || inEn.status !== 'ok') {
      return;
    }

    expect(inEn.value).toBe(inPtBr.value);
    expect(inPtBr.display).toBe(formatNumber(inPtBr.value, 'pt-BR'));
    expect(inEn.display).toBe(formatNumber(inEn.value, 'en'));
    expect(inPtBr.display).not.toBe(inEn.display);
  });
});

describe('inversão pode reusar o valor apresentado (D-017)', () => {
  it('o texto decimal reapresentado é relido como o mesmo valor arredondado', () => {
    const texts = ['1', '0,5', '100', '328,084', '1.234,56'];

    for (const text of texts) {
      const result = convertInput(text, 'meter', 'foot', 'pt-BR');
      expect(result.status).toBe('ok');
      if (result.status !== 'ok') {
        continue;
      }

      const presentedText = formatPlainNumber(result.value, 'pt-BR');
      expect(parseNumber(presentedText, 'pt-BR')).toEqual({
        status: 'valid',
        value: roundForDisplay(result.value),
      });
    }
  });
});

describe('nenhum resultado não finito chega à apresentação', () => {
  const texts = [
    '',
    '-',
    '0',
    '1',
    '-1',
    '0,5',
    '1.234,56',
    'abc',
    '1e5',
    '999999999999999999999999',
    '-273,15',
    '-300',
    '1,',
  ];

  it('varre todas as unidades como origem e todos os pares da categoria', () => {
    let checked = 0;

    for (const locale of LOCALES) {
      for (const category of CATEGORIES) {
        for (const from of category.units) {
          for (const to of category.units) {
            for (const text of texts) {
              const result = convertInput(text, from.id, to.id, locale);
              checked += 1;

              if (result.status !== 'ok') {
                continue;
              }

              expect({
                case: `${locale} ${text} ${from.id}→${to.id}`,
                finite: Number.isFinite(result.value),
              }).toEqual({
                case: `${locale} ${text} ${from.id}→${to.id}`,
                finite: true,
              });
              expect(result.display).not.toMatch(/NaN|Infinity/);
            }
          }
        }
      }
    }

    expect(checked).toBe(2 * 199 * texts.length);
  });
});
