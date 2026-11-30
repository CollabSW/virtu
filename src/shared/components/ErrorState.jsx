import AppText from './AppText';
import Button from './Button';
import Card from './Card';

export default function ErrorState({
  message = 'Ocurrió un error inesperado.',
  onRetry,
  retryLabel = 'Reintentar',
}) {
  return (
    <Card>
      <AppText color="error" accessibilityLiveRegion="polite">
        {message}
      </AppText>
      {onRetry && <Button title={retryLabel} onPress={onRetry} />}
    </Card>
  );
}
