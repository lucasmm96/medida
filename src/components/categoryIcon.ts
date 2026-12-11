/**
 * Ícone de cada categoria (PRODUCT.md §5.1: "categorias apresentadas em grade
 * de cartões com ícones").
 *
 * É uma escolha de apresentação, e não de produto: PRODUCT.md §9 registra que
 * "ícones finais e detalhes de acabamento ainda podem ser refinados sem alterar
 * os comportamentos aprovados". Os nomes são do conjunto
 * Material Community Icons, fornecido por `@expo/vector-icons`.
 *
 * A tabela é exaustiva sobre `CategoryId`, de modo que uma categoria nova no
 * catálogo não compile sem ícone definido.
 */

import type { MaterialCommunityIcons } from '@expo/vector-icons';

import type { CategoryId } from '../core';

type IconName = keyof typeof MaterialCommunityIcons.glyphMap;

export const CATEGORY_ICONS: Readonly<Record<CategoryId, IconName>> = {
  length: 'ruler',
  mass: 'weight-kilogram',
  temperature: 'thermometer',
  volume: 'cup-water',
  speed: 'speedometer',
  area: 'vector-square',
};
