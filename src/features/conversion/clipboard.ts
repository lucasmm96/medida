/**
 * Cópia do resultado para a área de transferência (PRODUCT.md §5.6, D-018).
 *
 * O texto copiado é número + símbolo da unidade — `328,084 ft` —, montado por
 * `formatValueWithUnit` do motor, para que a cópia use exatamente a mesma
 * formatação apresentada na tela.
 *
 * `expo-clipboard` é a única dependência de plataforma desta fase; foi
 * aprovada em 2026-12-11 (ver DECISIONS.md). A cópia é a única operação que
 * sai do aplicativo e não envolve rede: a área de transferência é local.
 */

import * as Clipboard from 'expo-clipboard';

import { formatValueWithUnit, type LocaleId } from '../../core';

/** Texto que vai para a área de transferência. */
export function buildClipboardText(value: number, unitId: string, locale: LocaleId): string {
  return formatValueWithUnit(value, unitId, locale);
}

/**
 * Copia o valor convertido com o símbolo da unidade de destino.
 *
 * Propaga o erro da plataforma; o chamador decide o que fazer com a falha.
 */
export async function copyConversionText(
  value: number,
  unitId: string,
  locale: LocaleId,
): Promise<void> {
  await Clipboard.setStringAsync(buildClipboardText(value, unitId, locale));
}
