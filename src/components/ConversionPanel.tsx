/**
 * Campos de origem e destino, inversão, limpar e copiar (PRODUCT.md §5.2,
 * §5.5 e §5.6).
 *
 * Componente de apresentação: recebe o estado e o resultado já calculados pelo
 * motor e devolve intenções por callback. Não converte, não formata e não
 * decide unidades — nenhuma regra matemática é duplicada aqui.
 *
 * O campo de destino **não é um campo de entrada**: é um `Text` somente
 * leitura, com o texto formatado que veio do motor.
 */

import { IconButton, Button, Text, TextInput, useTheme } from 'react-native-paper';
import { StyleSheet, View } from 'react-native';

import { getUnit, type ConversionResult, type LocaleId } from '../core';
import type { UnitTarget, ConversionState } from '../features/conversion/state';
import { errorMessageFor, type UiStrings } from '../features/localization/strings';
import { TOUCH_TARGET, type LayoutMode } from './layout';
import { UnitButton } from './UnitButton';

interface ConversionPanelProps {
  readonly state: ConversionState;
  /** Texto do campo de origem na gramática do idioma ativo. */
  readonly inputText: string;
  readonly result: ConversionResult;
  readonly locale: LocaleId;
  readonly strings: UiStrings;
  readonly layout: LayoutMode;
  readonly onChangeInput: (text: string) => void;
  readonly onBlurInput: () => void;
  readonly onToggleSign: () => void;
  readonly onInvert: () => void;
  readonly onClear: () => void;
  readonly onCopy: () => void;
  readonly onOpenUnitSheet: (target: UnitTarget) => void;
}

export function ConversionPanel({
  state,
  inputText,
  result,
  locale,
  strings,
  layout,
  onChangeInput,
  onBlurInput,
  onToggleSign,
  onInvert,
  onClear,
  onCopy,
  onOpenUnitSheet,
}: ConversionPanelProps) {
  const theme = useTheme();

  const fromUnit = getUnit(state.fromUnitId);
  const toUnit = getUnit(state.toUnitId);

  const hasResult = result.status === 'ok';
  const displayValue = hasResult ? result.display : '';
  const error = errorMessageFor(strings, result);
  // PRODUCT.md §5.2: o controle de sinal existe para temperatura, quando o
  // teclado não oferecer o sinal negativo.
  const showSignToggle = state.categoryId === 'temperature';
  const compact = layout === 'landscape';

  const unitLabel = (field: string, name: string, symbol: string) => `${field}: ${name} (${symbol})`;
  const resultLabel =
    displayValue === ''
      ? `${strings.toField}: ${toUnit.names[locale]}`
      : `${strings.toField}: ${displayValue} ${toUnit.symbol}`;

  return (
    <View style={styles.panel}>
      <View style={[styles.fields, compact && styles.fieldsRow]}>
        <View style={styles.fieldBlock}>
          <TextInput
            mode="outlined"
            label={strings.fromField}
            value={inputText}
            onChangeText={onChangeInput}
            onBlur={onBlurInput}
            error={error !== null}
            keyboardType="numeric"
            autoCorrect={false}
            accessibilityLabel={strings.fromField}
            testID="origin-input"
          />
          <UnitButton
            unit={fromUnit}
            locale={locale}
            testID="unit-button-from"
            accessibilityLabel={unitLabel(strings.fromField, fromUnit.names[locale], fromUnit.symbol)}
            onPress={() => onOpenUnitSheet('from')}
          />
        </View>

        <View style={[styles.middle, compact && styles.middleCompact]}>
          <IconButton
            icon="swap-vertical"
            mode="contained-tonal"
            // Sem resultado apresentado não há valor a transportar para a nova
            // origem (PRODUCT.md §5.5 e D-017).
            disabled={!hasResult}
            onPress={onInvert}
            accessibilityLabel={strings.invert}
            testID="invert-button"
            style={styles.iconButton}
          />
          {showSignToggle ? (
            <IconButton
              icon="plus-minus-variant"
              mode="outlined"
              onPress={onToggleSign}
              accessibilityLabel={strings.toggleSign}
              testID="sign-toggle"
              style={styles.iconButton}
            />
          ) : null}
        </View>

        <View style={styles.fieldBlock}>
          <View
            accessible
            accessibilityLabel={resultLabel}
            style={[styles.resultBox, { borderColor: theme.colors.outline }]}
            testID="result-field"
          >
            <Text
              variant="headlineMedium"
              numberOfLines={1}
              adjustsFontSizeToFit
              testID="result-value"
              // PRODUCT.md §9: preferir números tabulares.
              style={styles.resultText}
            >
              {displayValue}
            </Text>
          </View>
          <UnitButton
            unit={toUnit}
            locale={locale}
            testID="unit-button-to"
            accessibilityLabel={unitLabel(strings.toField, toUnit.names[locale], toUnit.symbol)}
            onPress={() => onOpenUnitSheet('to')}
          />
        </View>
      </View>

      {error === null ? null : (
        <Text
          variant="bodyMedium"
          // Erro discreto, sem modal (D-030 e PRODUCT.md §5.2).
          accessibilityRole="alert"
          testID="input-error"
          style={{ color: theme.colors.error }}
        >
          {error}
        </Text>
      )}

      <View style={styles.actions}>
        <Button mode="text" onPress={onClear} testID="clear-button" accessibilityLabel={strings.clear}>
          {strings.clear}
        </Button>
        <Button
          mode="contained-tonal"
          icon="content-copy"
          disabled={!hasResult}
          onPress={onCopy}
          testID="copy-button"
          accessibilityLabel={strings.copy}
        >
          {strings.copy}
        </Button>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  panel: {
    gap: 12,
  },
  fields: {
    gap: 12,
  },
  fieldsRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  fieldBlock: {
    flex: 1,
    gap: 8,
  },
  middle: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
  },
  middleCompact: {
    flexDirection: 'column',
  },
  resultBox: {
    justifyContent: 'center',
    minHeight: 56,
    paddingHorizontal: 12,
    borderRadius: 4,
    borderWidth: 1,
  },
  resultText: {
    fontVariant: ['tabular-nums'],
  },
  iconButton: {
    width: TOUCH_TARGET,
    height: TOUCH_TARGET,
    borderRadius: TOUCH_TARGET / 2,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
});
