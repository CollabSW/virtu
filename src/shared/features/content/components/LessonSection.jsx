import AppText from '../../../components/AppText';
import Card from '../../../components/Card';

export default function LessonSection({ title, children, variant }) {
  return (
    <Card variant={variant}>
      <AppText variant="subtitle">{title}</AppText>
      <AppText>{children}</AppText>
    </Card>
  );
}
