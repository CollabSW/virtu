import { Pressable, StyleSheet } from 'react-native';
import { colors, radius } from '../../../../config/theme';
import AppText from '../../../components/AppText';
import Card from '../../../components/Card';
import ProgressBar from '../../../components/ProgressBar';
import StatusBadge from '../../../components/StatusBadge';
import { countStudiedLessons } from '../domain/unitProgress';

export default function UnitCard({ unit, number, onPress }) {
  const { studied, total, ratio } = countStudiedLessons(unit);
  const progress = `${studied} de ${total} lecciones estudiadas`;
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      accessibilityLabel={`Unidad ${number}: ${unit.title}. ${progress}`}
      style={({ pressed }) => [styles.container, pressed && styles.pressed]}
    >
      <Card>
        <AppText color="textSecondary">Unidad {number}</AppText>
        <AppText variant="subtitle">{unit.title}</AppText>
        {Boolean(unit.description) && <AppText>{unit.description}</AppText>}
        <StatusBadge status={unit.status} />
        <AppText>{progress}</AppText>
        <ProgressBar value={ratio} accessibilityLabel="Avance de la unidad" />
      </Card>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: { borderRadius: radius.lg },
  pressed: { backgroundColor: colors.surfaceAlt, opacity: 0.8 },
});
