import { ActivityIndicator, Pressable, StyleSheet, Text } from 'react-native';

import { colors, layout, radius, spacing, typography } from '../../config/theme';

/** Botón reutilizable. Ej.: <Button title="Continuar" onPress={continuar} /> */
export default function Button({
  title,
  onPress,
  disabled = false,
  loading = false,
  variant = 'primary',
  style,
  textStyle,
  accessibilityLabel,
}) {
  const isDisabled = disabled || loading;
  const appearance = ['secondary', 'ghost'].includes(variant) ? variant : 'primary';
  const textColor = isDisabled
    ? colors.disabledText
    : appearance === 'primary'
      ? colors.onPrimary
      : colors.primary;

  return (
    <Pressable
      onPress={onPress}
      disabled={isDisabled}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel || title}
      accessibilityState={{ disabled: isDisabled, busy: loading }}
      style={({ pressed }) => [
        styles.button,
        styles[appearance],
        isDisabled && styles.disabled,
        pressed && !isDisabled && styles[`${appearance}Pressed`],
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={textColor} accessibilityLabel="Cargando" />
      ) : (
        <Text style={[styles.label, { color: textColor }, textStyle]}>{title}</Text>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: layout.minTouchSize,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primary: { backgroundColor: colors.primary },
  secondary: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.primary,
  },
  ghost: { backgroundColor: 'transparent' },
  ghostPressed: { backgroundColor: colors.surfaceTinted },
  disabled: { backgroundColor: colors.disabledBackground, borderColor: colors.disabledBackground },
  primaryPressed: { backgroundColor: colors.primaryPressed },
  secondaryPressed: { backgroundColor: colors.surface },
  label: {
    fontSize: typography.button,
    fontWeight: typography.weights.bold,
    textAlign: 'center',
  },
});
