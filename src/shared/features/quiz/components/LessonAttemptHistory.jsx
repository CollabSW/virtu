import { useCallback } from 'react';
import { ROUTES } from '../../../../navigation/routes';
import AppText from '../../../components/AppText';
import Button from '../../../components/Button';
import Card from '../../../components/Card';
import LoadingState from '../../../components/LoadingState';
import { useAsyncResource } from '../../../hooks/useAsyncResource';
import ContentState from '../../content/components/ContentState';
import { useRefreshOnFocus } from '../../content/hooks/useRefreshOnFocus';
import { quizApi } from '../api/quizApi';
import { formatAttemptDate } from './AttemptReview';

export default function LessonAttemptHistory({ lesson, navigation }) {
  const resource = useAsyncResource(
    useCallback(() => quizApi.history(lesson.quizId), [lesson.quizId]),
  );
  useRefreshOnFocus(resource.refresh);
  return (
    <Card>
      <AppText variant="subtitle">{lesson.title}</AppText>
      {resource.isRefreshing && <LoadingState message="Actualizando intentos..." />}
      <ContentState
        resource={resource}
        loadingMessage="Cargando historial..."
        empty={!resource.data?.length}
        emptyTitle="Aún no hay intentos"
        emptyMessage="Los intentos aparecerán aquí cuando estén disponibles."
      >
        {(resource.data ?? []).map((attempt) => (
          <Card key={attempt.id} variant="tinted">
            <AppText>{`Intento ${attempt.number}`}</AppText>
            <AppText>{`${attempt.correctCount ?? '—'} de 5 aciertos · Calificación: ${attempt.grade ?? 'Pendiente'}`}</AppText>
            <AppText>{formatAttemptDate(attempt.date)}</AppText>
            <AppText>
              {attempt.grade == null
                ? 'Sin calificación registrada'
                : attempt.passed
                  ? 'Aprobado'
                  : 'Reprobado'}
            </AppText>
            {attempt.current && <AppText color="success">Nota vigente</AppText>}
            <Button
              title={`Ver intento ${attempt.number}`}
              variant="secondary"
              onPress={() =>
                navigation.navigate(ROUTES.ATTEMPT_HISTORY, {
                  quizId: lesson.quizId,
                  attemptId: attempt.id,
                  lessonTitle: lesson.title,
                })
              }
            />
          </Card>
        ))}
      </ContentState>
    </Card>
  );
}
