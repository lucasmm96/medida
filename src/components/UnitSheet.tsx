/**
 * Bottom sheet de seleção de unidade (PRODUCT.md §5.4, D-013).
 *
 * Comportamentos exigidos e onde estão implementados:
 * - abre como bottom sheet: `Modal` transparente com animação de deslizar;
 * - mostra nome completo e símbolo: cada linha traz os dois;
 * - destaca a unidade selecionada: fundo do container primário e ícone de
 *   confirmação, além de `accessibilityState.selected`;
 * - fecha ao tocar fora: `Pressable` de fundo cobrindo a área restante;
 * - fecha ao deslizar para baixo: `PanResponder` na alça/cabeçalho, cujo
 *   limiar é `shouldDismissOnSwipe`;
 * - permite rolagem: `ScrollView` com altura máxima;
 * - não oferece pesquisa: não há campo de busca;
 * - mostra somente as unidades da categoria atual: a lista é recebida pronta.
 *
 * O gesto fica restrito à alça e ao cabeçalho de propósito: capturá-lo na lista
 * inteira impediria a rolagem.
 *
 * **Botão de fechar.** PRODUCT.md §5.4 descreve dois gestos de fechar — tocar
 * fora e deslizar para baixo —, e ambos dependem de toque direto na tela.
 * Como o conteúdo é modal (`accessibilityViewIsModal`), os leitores de tela
 * ignoram tudo o que está fora do sheet, incluindo o fundo; sem um controle
 * interno, o sheet ficaria sem saída alcançável pelo TalkBack, contra
 * PRODUCT.md §9. O botão de fechar é a medida de acessibilidade que resolve
 * isso; não acrescenta comportamento novo ao produto, apenas torna alcançável
 * o fechamento já especificado.
 */

import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useMemo } from 'react';
import { Modal, PanResponder, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { IconButton, Text, useTheme } from 'react-native-paper';

import type { LocaleId, Unit, UnitId } from '../core';
import type { UiStrings } from '../features/localization/strings';
import { iconButtonTouchTarget, shouldDismissOnSwipe } from './layout';

interface UnitSheetProps {
  readonly visible: boolean;
  readonly units: readonly Unit[];
  readonly selectedUnitId: string;
  readonly locale: LocaleId;
  readonly strings: UiStrings;
  readonly onSelect: (unitId: UnitId) => void;
  readonly onClose: () => void;
}

export function UnitSheet({
  visible,
  units,
  selectedUnitId,
  locale,
  strings,
  onSelect,
  onClose,
}: UnitSheetProps) {
  const theme = useTheme();

  const panResponder = useMemo(
    () =>
      PanResponder.create({
        onMoveShouldSetPanResponder: (_event, gesture) =>
          gesture.dy > 6 && Math.abs(gesture.dy) > Math.abs(gesture.dx),
        onPanResponderRelease: (_event, gesture) => {
          if (shouldDismissOnSwipe(gesture.dy)) {
            onClose();
          }
        },
      }),
    [onClose],
  );

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      statusBarTranslucent
      testID="unit-sheet-modal"
      onRequestClose={onClose}
    >
      <View style={styles.container}>
        {/* O fundo é alvo de toque, não de acessibilidade: o conteúdo é modal,
            e os leitores de tela ignoram tudo o que está fora do sheet. */}
        <Pressable style={styles.backdrop} onPress={onClose} testID="unit-sheet-backdrop" />
        <View
          testID="unit-sheet"
          accessibilityViewIsModal
          style={[styles.sheet, { backgroundColor: theme.colors.surface }]}
        >
          <View {...panResponder.panHandlers} style={styles.header} testID="unit-sheet-handle">
            <View style={[styles.grabber, { backgroundColor: theme.colors.outlineVariant }]} />
            <View style={styles.headerRow}>
              <Text
                variant="titleMedium"
                accessibilityRole="header"
                // Em React Native um Text não encolhe sozinho dentro de uma
                // linha: sem flexShrink, um título longo com fonte ampliada
                // empurraria o botão de fechar para fora da tela.
                style={styles.headerTitle}
              >
                {strings.unitSheetTitle}
              </Text>
              <IconButton
                icon="close"
                onPress={onClose}
                accessibilityLabel={strings.close}
                testID="unit-sheet-close"
                style={iconButtonTouchTarget.button}
              />
            </View>
          </View>

          <ScrollView contentContainerStyle={styles.list}>
            {units.map((unit) => {
              const selected = unit.id === selectedUnitId;
              return (
                <Pressable
                  key={unit.id}
                  testID={`unit-option-${unit.id}`}
                  accessibilityRole="button"
                  accessibilityState={{ selected }}
                  accessibilityLabel={`${unit.names[locale]} (${unit.symbol})`}
                  android_ripple={{ color: theme.colors.primaryContainer }}
                  onPress={() => onSelect(unit.id as UnitId)}
                  style={[
                    styles.option,
                    selected && { backgroundColor: theme.colors.primaryContainer },
                  ]}
                >
                  <View style={styles.optionLabels}>
                    <Text variant="bodyLarge" numberOfLines={1}>
                      {unit.names[locale]}
                    </Text>
                    <Text variant="bodyMedium" style={{ color: theme.colors.onSurfaceVariant }}>
                      {unit.symbol}
                    </Text>
                  </View>
                  {selected ? (
                    <MaterialCommunityIcons
                      name="check"
                      size={20}
                      color={theme.colors.primary}
                      // O estado já é anunciado por accessibilityState.selected.
                      accessibilityElementsHidden
                      importantForAccessibility="no"
                    />
                  ) : null}
                </Pressable>
              );
            })}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  backdrop: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
  },
  sheet: {
    maxHeight: '70%',
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingBottom: 8,
  },
  header: {
    alignItems: 'center',
    gap: 4,
    paddingTop: 8,
    paddingBottom: 4,
  },
  headerTitle: {
    flexShrink: 1,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    alignSelf: 'stretch',
    paddingLeft: 24,
  },
  grabber: {
    width: 32,
    height: 4,
    borderRadius: 2,
  },
  list: {
    paddingBottom: 16,
  },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    // Alvo de toque confortável (PRODUCT.md §9).
    minHeight: 56,
    paddingHorizontal: 24,
    paddingVertical: 8,
  },
  optionLabels: {
    flexShrink: 1,
  },
});
