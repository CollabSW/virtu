import { useCallback } from 'react';
import AppText from '../../../components/AppText';
import Button from '../../../components/Button';
import Card from '../../../components/Card';
import ErrorState from '../../../components/ErrorState';
import LoadingState from '../../../components/LoadingState';
import ProgressBar from '../../../components/ProgressBar';
import Screen from '../../../components/Screen';
import { useAsyncResource } from '../../../hooks/useAsyncResource';
import { getUserMessage } from '../../../services/httpError';
import { quizApi } from '../api/quizApi';
import QuizResult from '../components/QuizResult';
import { useQuiz } from '../hooks/useQuiz';

export default function QuizScreen({ navigation, route }) {
  const { quizId, lessonTitle, timeLimitSeconds } = route.params;
  const preview = useAsyncResource(useCallback(() => quizApi.history(quizId), [quizId]));
  const quiz = useQuiz(quizId);
  const { state, remaining } = quiz;
  const question = state.attempt?.questions[state.index];
  const feedback = state.answers[state.index];
  const nextNumber = preview.data
    ? Math.max(0, ...preview.data.map((attempt) => attempt.number)) + 1
    : null;

  return (
    <Screen scroll>
      <AppText variant="title">{lessonTitle}</AppText>
      {state.status === 'idle' && (
        <>
          <Card>
            <AppText variant="subtitle">Antes de comenzar</AppText>
            <AppText>5 preguntas · Una respuesta por pregunta</AppText>
            <AppText>
              {timeLimitSeconds
                ? `Tiempo límite: ${timeLimitSeconds} segundos`
                : 'El tiempo límite se informará al comenzar.'}
            </AppText>
            {nextNumber !== null && <AppText>{`Próximo intento estimado: ${nextNumber}`}</AppText>}
            <AppText>
              El número definitivo se asigna al comenzar. Una respuesta confirmada no se puede
              cambiar. Apruebas con 4 o 5 aciertos.
            </AppText>
          </Card>
          {preview.isLoading && <LoadingState message="Consultando intentos..." />}
          {preview.error && (
            <ErrorState message={getUserMessage(preview.error)} onRetry={preview.reload} />
          )}
          <Button
            title="Comenzar cuestionario"
            onPress={quiz.start}
            disabled={preview.isLoading || Boolean(preview.error)}
          />
        </>
      )}
      {state.status === 'starting' && <LoadingState message="Iniciando cuestionario..." />}
      {state.attempt && state.status !== 'completed' && (
        <>
          <AppText>{`Intento ${state.attempt.number}`}</AppText>
          <AppText accessibilityLiveRegion="polite">{`Tiempo restante: ${remaining ?? 0} segundos`}</AppText>
          <ProgressBar
            value={state.answers.length / 5}
            accessibilityLabel="Preguntas confirmadas"
          />
        </>
      )}
      {question && ['answering', 'submitting', 'feedback'].includes(state.status) && (
        <>
          <AppText variant="subtitle">{`Pregunta ${state.index + 1} de 5`}</AppText>
          <AppText>{question.text}</AppText>
          {question.options.map((option) => (
            <Button
              key={option.id}
              title={`${option.id === state.selectedId ? 'Seleccionada: ' : ''}${option.text}`}
              variant={option.id === state.selectedId ? 'primary' : 'secondary'}
              disabled={state.status !== 'answering'}
              onPress={() => quiz.select(option.id)}
            />
          ))}
          {!feedback && (
            <Button
              title="Confirmar respuesta"
              onPress={quiz.confirm}
              loading={state.status === 'submitting'}
              disabled={state.selectedId === null}
            />
          )}
          {feedback && (
            <Card>
              <AppText
                color={feedback.correct ? 'success' : 'error'}
                accessibilityLiveRegion="polite"
              >
                {feedback.correct ? '¡Respuesta correcta!' : 'Respuesta incorrecta'}
              </AppText>
              {!feedback.correct && feedback.correctOptionId !== null && (
                <AppText>{`Respuesta correcta: ${question.options.find((option) => option.id === feedback.correctOptionId)?.text ?? 'No disponible'}`}</AppText>
              )}
              <AppText>
                {feedback.explanation ||
                  'El servidor no proporcionó una explicación para esta respuesta.'}
              </AppText>
              <Button
                title={state.index === 4 ? 'Ver resultado' : 'Siguiente pregunta'}
                onPress={quiz.next}
              />
            </Card>
          )}
        </>
      )}
      {['ready', 'expired', 'finishing'].includes(state.status) && (
        <LoadingState
          message={
            state.expired ? 'Tiempo agotado. Registrando resultado...' : 'Registrando resultado...'
          }
        />
      )}
      {state.error && (
        <Card>
          <AppText color="error">{getUserMessage(state.error)}</AppText>
          <AppText>
            No pudimos verificar el registro de esta operación. Tus respuestas confirmadas se
            conservan. Revisa el historial antes de iniciar otro intento.
          </AppText>
        </Card>
      )}
      {state.status === 'completed' && <QuizResult result={state.result} />}
      <Button
        title="Regresar a la lección"
        variant="secondary"
        onPress={() => navigation.goBack()}
      />
    </Screen>
  );
}
