/**
 * Linha selecionável das configurações, com semântica de opção exclusiva.
 *
 * Usa `accessibilityRole="radio"` e `accessibilityState.checked`, que é o que
 * um leitor de tela anuncia como "opção marcada" — mais informativo que um
 * botão com ícone de seleção (PRODUCT.md §9).
 */

import { Pressable, StyleSheet, View } from 'react-native';
import { RadioButton, Text, useTheme } from 'react-native-paper';

interface SettingsRowProps {
  readonly label: string;
  readonly selected: boolean;
  readonly onPress: () => void;
  readonly testID: string;
}

export function SettingsRow({ label, selected, onPress, testID }: SettingsRowProps) {
  const theme = useTheme();

  return (
    <Pressable
      onPress={onPress}
      testID={testID}
      accessibilityRole="radio"
      accessibilityState={{ checked: selected }}
      accessibilityLabel={label}
      android_ripple={{ color: theme.colors.primaryContainer }}
      style={styles.row}
    >
      <RadioButton.Android
        value={testID}
        status={selected ? 'checked' : 'unchecked'}
        onPress={onPress}
        // A linha inteira já é o alvo acessível.
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
      />
      <View style={styles.label}>
        <Text variant="bodyLarge">{label}</Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    // Alvo de toque confortável, inclusive com fonte ampliada.
    minHeight: 56,
    paddingRight: 16,
  },
  label: {
    flexShrink: 1,
  },
});
