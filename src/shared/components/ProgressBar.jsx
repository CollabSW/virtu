import { StyleSheet, View } from 'react-native';
import { colors, radius } from '../../config/theme';

export default function ProgressBar({ value = 0, accessibilityLabel }) {
  const percentage = Math.round(Math.max(0, Math.min(1, Number.isNaN(value) ? 0 : value)) * 100);
  return (
    <View
      style={styles.track}
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={accessibilityLabel}
      accessibilityValue={{ min: 0, max: 100, now: percentage }}
    >
      <View style={[styles.fill, { width: `${percentage}%` }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    height: 10,
    borderRadius: radius.pill,
    backgroundColor: colors.surfaceAlt,
    overflow: 'hidden',
  },
  fill: { height: '100%', backgroundColor: colors.accent },
});
