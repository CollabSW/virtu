import AppText from './AppText';
import Button from './Button';
import Card from './Card';

export default function EmptyState({ title, message, actionLabel, onAction }) {
  return (
    <Card variant="tinted">
      <AppText variant="subtitle">{title}</AppText>
      {message && <AppText>{message}</AppText>}
      {actionLabel && onAction && <Button title={actionLabel} onPress={onAction} />}
    </Card>
  );
}
