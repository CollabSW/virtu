import { useCallback } from 'react';
import AppText from '../../../components/AppText';
import Button from '../../../components/Button';
import Screen from '../../../components/Screen';
import { useAsyncResource } from '../../../hooks/useAsyncResource';
import ContentState from '../../content/components/ContentState';
import { useRefreshOnFocus } from '../../content/hooks/useRefreshOnFocus';
import { quizApi } from '../api/quizApi';
import AttemptReview from '../components/AttemptReview';
import QuizResult from '../components/QuizResult';
import { useAttemptResults } from '../context/AttemptResultsContext';

export default function AttemptHistoryScreen({ navigation, route }) {
  const { quizId, attemptId, lessonTitle } = route.params;
  const resource = useAsyncResource(useCallback(() => quizApi.history(quizId), [quizId]));
  useRefreshOnFocus(resource.refresh);
  const { results } = useAttemptResults();
  const summary = resource.data?.find((attempt) => attempt.id === attemptId);
  const result = summary ? { ...results[attemptId], ...summary } : null;
  return (
    <Screen scroll edges={['top', 'left', 'right', 'bottom']}>
      <AppText variant="title">{lessonTitle}</AppText>
      <ContentState
        resource={resource}
        loadingMessage="Consultando intento..."
        empty={!result}
        emptyTitle="No encontramos este intento"
      >
        {result && (
          <>
            <AppText variant="subtitle">{`Intento ${result.number}`}</AppText>
            {result.current && <AppText color="success">Nota vigente</AppText>}
            <QuizResult result={result} />
            <AttemptReview result={result} />
          </>
        )}
      </ContentState>
      <Button title="Volver al progreso" variant="secondary" onPress={() => navigation.goBack()} />
    </Screen>
  );
}
