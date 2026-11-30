import { StyleSheet, View } from 'react-native';
import { colors, radius, spacing } from '../../config/theme';
import {
  isStudied,
  STUDY_STATUS,
  STUDY_STATUS_LABEL,
} from '../features/content/domain/studyStatus';
import AppText from './AppText';

export default function StatusBadge({ status }) {
  const studied = isStudied(status);
  const label = STUDY_STATUS_LABEL[studied ? STUDY_STATUS.STUDIED : STUDY_STATUS.PENDING];
  return (
    <View
      style={[styles.badge, studied && styles.studied]}
      accessible
      accessibilityLabel={`Estado: ${label}`}
    >
      <AppText variant="bodyStrong" color={studied ? 'success' : 'text'}>
        {label}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    alignSelf: 'flex-start',
    borderRadius: radius.pill,
    backgroundColor: colors.surfaceAlt,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
  },
  studied: { backgroundColor: colors.successBackground },
});
