import { StyleSheet, Text, View } from 'react-native';

/**
 * Tela provisória do esqueleto (Fase 0).
 * Não implementa nenhum comportamento de produto; a interface principal
 * pertence à Fase 2 e ainda não foi iniciada.
 */
export default function IndexScreen() {
  return (
    <View style={styles.container} testID="skeleton-screen">
      <Text style={styles.title}>Medida</Text>
      <Text style={styles.subtitle}>Esqueleto do projeto — Fase 0</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  title: {
    fontSize: 28,
    fontWeight: '600',
  },
  subtitle: {
    fontSize: 14,
  },
});
