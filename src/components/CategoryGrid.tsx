/**
 * Grade de categorias (PRODUCT.md §5.1, D-012).
 *
 * Componente de apresentação: recebe a categoria selecionada e avisa a
 * mudança. Não guarda estado e não decide nada sobre a conversão.
 */

import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { Text, useTheme } from 'react-native-paper';

import type { Category, CategoryId } from '../core';
import { CATEGORY_ICONS } from './categoryIcon';
import type { LayoutMode } from './layout';

interface CategoryGridProps {
  readonly categories: readonly Category[];
  readonly selectedId: CategoryId;
  readonly labels: Readonly<Record<CategoryId, string>>;
  readonly layout: LayoutMode;
  readonly onSelect: (categoryId: CategoryId) => void;
}

/** Card de uma categoria. */
function CategoryCard({
  category,
  label,
  selected,
  compact,
  onPress,
}: {
  category: Category;
  label: string;
  selected: boolean;
  compact: boolean;
  onPress: () => void;
}) {
  const theme = useTheme();

  return (
    <Pressable
      onPress={onPress}
      testID={`category-${category.id}`}
      accessibilityRole="button"
      accessibilityState={{ selected }}
      accessibilityLabel={label}
      android_ripple={{ color: theme.colors.primaryContainer }}
      style={[
        styles.card,
        compact ? styles.cardCompact : styles.cardGrid,
        {
          backgroundColor: selected ? theme.colors.primaryContainer : theme.colors.surfaceVariant,
          borderColor: selected ? theme.colors.primary : 'transparent',
        },
      ]}
    >
      <MaterialCommunityIcons
        name={CATEGORY_ICONS[category.id]}
        size={24}
        color={selected ? theme.colors.primary : theme.colors.onSurfaceVariant}
      />
      <Text
        variant="labelLarge"
        numberOfLines={1}
        style={{ color: selected ? theme.colors.onPrimaryContainer : theme.colors.onSurfaceVariant }}
      >
        {label}
      </Text>
    </Pressable>
  );
}

/**
 * Categorias em grade de cartões com ícones.
 *
 * Em paisagem a grade vira uma faixa rolável horizontalmente: a altura da tela
 * é o recurso escasso nessa orientação, e PRODUCT.md §5.1 pede adaptação a
 * diferentes dimensões e orientações.
 */
export function CategoryGrid({
  categories,
  selectedId,
  labels,
  layout,
  onSelect,
}: CategoryGridProps) {
  const compact = layout === 'landscape';

  const cards = categories.map((category) => (
    <CategoryCard
      key={category.id}
      category={category}
      label={labels[category.id]}
      selected={category.id === selectedId}
      compact={compact}
      onPress={() => onSelect(category.id)}
    />
  ));

  if (compact) {
    return (
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.row}
        testID={`category-grid-${layout}`}
      >
        {cards}
      </ScrollView>
    );
  }

  return (
    <View style={styles.grid} testID={`category-grid-${layout}`}>
      {cards}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  row: {
    flexDirection: 'row',
    gap: 8,
    paddingRight: 8,
  },
  card: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    minHeight: 72,
    paddingHorizontal: 8,
    paddingVertical: 10,
    borderRadius: 16,
    borderWidth: 2,
  },
  cardGrid: {
    flexGrow: 1,
    flexBasis: '30%',
  },
  cardCompact: {
    width: 104,
  },
});
