/**
 * Reescrita de um texto numérico de uma localidade para outra.
 *
 * Módulo puro: não importa React, React Native, Expo nem nenhuma API de UI.
 *
 * Existe para a troca de idioma (PRODUCT.md §7.1 e D-024): "preservar valor
 * numérico e unidades selecionadas; atualizar somente a formatação e os textos;
 * não alterar o significado da conversão". O texto digitado pertence à
 * gramática da localidade ativa, e a proibição de T-020/SET-007 é
 * **reinterpretá-lo** na localidade nova — `1234,56` em pt-BR vale 1234,56,
 * mas lido como en valeria 123456, e `1234,56` em en é inválido.
 *
 * **Como funciona.** O texto é reescrito caractere a caractere, trocando
 * apenas os separadores: o separador decimal da localidade de origem pelo da
 * localidade de destino, e o de milhar pelo de milhar. Os dígitos e o sinal não
 * são tocados, então:
 *
 * - um texto **válido** permanece válido, com o **mesmo valor** e os mesmos
 *   dígitos — inclusive zeros à esquerda e zeros finais, que §5.2 manda manter
 *   durante a digitação;
 * - um texto **incompleto** permanece incompleto: `1,` em pt-BR vira `1.` em
 *   en, que também aguarda o próximo dígito;
 * - um texto **vazio** permanece vazio;
 * - um texto **inválido** é devolvido **inalterado**, porque não há
 *   interpretação na localidade de origem que autorize remapear caractere
 *   algum. Nada é descartado, como exige o Prompt 03.
 *
 * Consequência registrada do último caso: um texto inválido na localidade de
 * origem pode ser válido na de destino, porque o mesmo texto tem significados
 * diferentes em cada gramática (D-031 proíbe inferir a localidade do texto).
 */

import { getLocaleSeparators, type LocaleId } from '../locale';
import { parseNumber } from './parse';

/**
 * Reescreve `text`, escrito em `fromLocale`, para a gramática de `toLocale`.
 *
 * Não arredonda, não remove dígitos e não reagrupa.
 */
export function retranslateNumber(text: string, fromLocale: LocaleId, toLocale: LocaleId): string {
  if (fromLocale === toLocale) {
    return text;
  }

  const parsed = parseNumber(text, fromLocale);
  if (parsed.status !== 'valid' && parsed.status !== 'incomplete') {
    // Vazio não tem separador a remapear; inválido não tem interpretação.
    return text;
  }

  const from = getLocaleSeparators(fromLocale);
  const to = getLocaleSeparators(toLocale);

  let retranslated = '';
  for (const character of text) {
    if (character === from.decimalSeparator) {
      retranslated += to.decimalSeparator;
    } else if (character === from.groupSeparator) {
      retranslated += to.groupSeparator;
    } else {
      retranslated += character;
    }
  }

  return retranslated;
}
