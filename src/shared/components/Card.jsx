import { StyleSheet, View } from 'react-native';

import { colors, radius, spacing } from '../../config/theme';

/** Contenedor reutilizable. Ej.: <Card><Text>Contenido</Text></Card> */
export default function Card({ children, style, accessibilityLabel, variant = 'default' }) {
  return (
    <View
      style={[styles.card, styles[variant] ?? styles.default, style]}
      accessibilityLabel={accessibilityLabel}
    >
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: radius.lg,
    padding: spacing.md,
    gap: spacing.sm,
  },
  default: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border },
  tinted: { backgroundColor: colors.surfaceTinted },
  highlight: { backgroundColor: colors.surfaceAlt },
});
