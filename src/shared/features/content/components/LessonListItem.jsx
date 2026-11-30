import { Pressable } from 'react-native';
import AppText from '../../../components/AppText';
import Card from '../../../components/Card';
import StatusBadge from '../../../components/StatusBadge';
import { STUDY_STATUS_LABEL } from '../domain/studyStatus';

export default function LessonListItem({ lesson, number, onPress }) {
  const label = [
    `Lección ${number}: ${lesson.title}`,
    STUDY_STATUS_LABEL[lesson.status],
    lesson.hasQuiz ? 'Con cuestionario' : null,
  ]
    .filter(Boolean)
    .join('. ');
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress}>
      {({ pressed }) => (
        <Card variant={pressed ? 'tinted' : 'default'}>
          <AppText color="textSecondary">Lección {number}</AppText>
          <AppText variant="subtitle">{lesson.title}</AppText>
          <StatusBadge status={lesson.status} />
          {lesson.hasQuiz && <AppText color="textSecondary">Con cuestionario</AppText>}
        </Card>
      )}
    </Pressable>
  );
}
