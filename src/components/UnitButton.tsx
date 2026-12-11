/**
 * Botão que mostra a unidade selecionada e abre o bottom sheet de seleção
 * (PRODUCT.md §5.4).
 *
 * Mostra nome completo e símbolo, como o próprio bottom sheet, para que o
 * estado atual seja legível sem abrir a lista.
 */

import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Pressable, StyleSheet, View } from 'react-native';
import { Text, useTheme } from 'react-native-paper';

import type { LocaleId, Unit } from '../core';

interface UnitButtonProps {
  readonly unit: Unit;
  readonly locale: LocaleId;
  readonly accessibilityLabel: string;
  readonly testID: string;
  readonly onPress: () => void;
}

export function UnitButton({ unit, locale, accessibilityLabel, testID, onPress }: UnitButtonProps) {
  const theme = useTheme();

  return (
    <Pressable
      onPress={onPress}
      testID={testID}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      android_ripple={{ color: theme.colors.primaryContainer }}
      style={[styles.button, { borderColor: theme.colors.outline }]}
    >
      <View style={styles.labels}>
        <Text variant="labelLarge" numberOfLines={1}>
          {unit.names[locale]}
        </Text>
        <Text variant="labelMedium" numberOfLines={1} style={{ color: theme.colors.onSurfaceVariant }}>
          {unit.symbol}
        </Text>
      </View>
      <MaterialCommunityIcons name="chevron-down" size={20} color={theme.colors.onSurfaceVariant} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 4,
    // Alvo de toque de 48 pontos (PRODUCT.md §9).
    minHeight: 48,
    paddingHorizontal: 12,
    borderRadius: 12,
    borderWidth: 1,
  },
  labels: {
    flexShrink: 1,
  },
});
