/**
 * Tela principal do Medida (Fase 2, PRODUCT.md §5).
 *
 * Composição de alto nível: abre o bottom sheet de unidades, confirma a cópia e
 * leva às configurações. O estado da conversão **não** vive aqui — está em
 * `ConversionProvider`, acima da pilha de navegação, para não se perder ao
 * abrir as configurações (PRODUCT.md §8 e D-023).
 *
 * Nenhuma conversão, parsing ou formatação acontece aqui: tudo vem de
 * `src/core` por meio de `features/conversion`. Nada é persistido
 * (PRODUCT.md §7.3 e §12, D-006).
 */

import { useRouter } from 'expo-router';
import { useState } from 'react';
import { ScrollView, StyleSheet, View, useWindowDimensions } from 'react-native';
import { IconButton, Snackbar, Text, useTheme } from 'react-native-paper';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { CategoryGrid } from '../src/components/CategoryGrid';
import { ConversionPanel } from '../src/components/ConversionPanel';
import { UnitSheet } from '../src/components/UnitSheet';
import { iconButtonTouchTarget, selectLayoutMode } from '../src/components/layout';
import { CATEGORIES, getCategory, type CategoryId, type UnitId } from '../src/core';
import { copyConversionText } from '../src/features/conversion/clipboard';
import { useConversionController } from '../src/features/conversion/ConversionContext';
import type { UnitTarget } from '../src/features/conversion/state';
import { usePreferences } from '../src/features/preferences/PreferencesContext';

export default function MainScreen() {
  const router = useRouter();
  const { strings, locale } = usePreferences();
  const { state, dispatch, input, result } = useConversionController();
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const layout = selectLayoutMode(width, height);

  const [sheetTarget, setSheetTarget] = useState<UnitTarget | null>(null);
  const [copyConfirmed, setCopyConfirmed] = useState(false);

  const category = getCategory(state.categoryId);
  const selectedUnitId = sheetTarget === 'to' ? state.toUnitId : state.fromUnitId;

  const handleCopy = async () => {
    if (result.status !== 'ok') {
      return;
    }
    try {
      await copyConversionText(result.value, state.toUnitId, locale);
      setCopyConfirmed(true);
    } catch {
      // PRODUCT.md não define comportamento para falha da área de
      // transferência: a tela continua utilizável e nada é anunciado.
    }
  };

  const handleSelectUnit = (unitId: UnitId) => {
    if (sheetTarget !== null) {
      dispatch({ type: 'select-unit', target: sheetTarget, unitId });
    }
    // PRODUCT.md §5.4: selecionar uma unidade fecha o bottom sheet; o
    // resultado é recalculado porque é derivado do estado.
    setSheetTarget(null);
  };

  return (
    <View
      testID="main-screen"
      style={[styles.screen, { backgroundColor: theme.colors.background, paddingTop: insets.top }]}
    >
      <ScrollView
        contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 24 }]}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
      >
        <View style={styles.header}>
          <Text variant="headlineSmall">{strings.appName}</Text>
          <IconButton
            icon="cog-outline"
            onPress={() => router.push('/settings')}
            accessibilityLabel={strings.openSettings}
            testID="settings-button"
            style={iconButtonTouchTarget.button}
          />
        </View>

        <Text variant="labelLarge" style={{ color: theme.colors.onSurfaceVariant }}>
          {strings.categorySection}
        </Text>
        <CategoryGrid
          categories={CATEGORIES}
          selectedId={state.categoryId}
          labels={strings.categoryNames}
          layout={layout}
          onSelect={(categoryId: CategoryId) => dispatch({ type: 'change-category', categoryId })}
        />

        <ConversionPanel
          state={state}
          inputText={input}
          result={result}
          locale={locale}
          strings={strings}
          layout={layout}
          onChangeInput={(text) => dispatch({ type: 'change-input', text })}
          onBlurInput={() => dispatch({ type: 'blur-input' })}
          onToggleSign={() => dispatch({ type: 'toggle-sign' })}
          onInvert={() => dispatch({ type: 'invert' })}
          onClear={() => dispatch({ type: 'clear' })}
          onCopy={handleCopy}
          onOpenUnitSheet={setSheetTarget}
        />
      </ScrollView>

      <UnitSheet
        visible={sheetTarget !== null}
        units={category.units}
        selectedUnitId={selectedUnitId}
        locale={locale}
        strings={strings}
        onSelect={handleSelectUnit}
        onClose={() => setSheetTarget(null)}
      />

      <Snackbar
        visible={copyConfirmed}
        onDismiss={() => setCopyConfirmed(false)}
        duration={2000}
        testID="copy-confirmation"
      >
        {strings.copied}
      </Snackbar>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  content: {
    gap: 12,
    paddingHorizontal: 16,
    paddingTop: 12,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
});
