import { useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { colors, spacing } from '../../config/theme';
import AppText from './AppText';

export default function LoadingState({ message = 'Cargando...', slowAfterMs = 5000 }) {
  const [slow, setSlow] = useState(false);
  useEffect(() => {
    const timer = setTimeout(() => setSlow(true), slowAfterMs);
    return () => clearTimeout(timer);
  }, [slowAfterMs]);
  return (
    <View accessibilityLiveRegion="polite" style={styles.state}>
      <ActivityIndicator color={colors.primary} />
      <AppText align="center">{message}</AppText>
      {slow && (
        <AppText align="center">
          El servidor puede tardar unos segundos en despertar. Gracias por esperar.
        </AppText>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  state: { alignItems: 'center', gap: spacing.sm, padding: spacing.md },
});
