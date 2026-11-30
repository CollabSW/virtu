import { useCallback, useEffect, useState } from 'react';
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
import AttemptReview from '../components/AttemptReview';
import { useAsyncOperation } from '../hooks/useAsyncOperation';
import { useQuiz } from '../hooks/useQuiz';
import { useQuizExitGuard } from '../hooks/useQuizExitGuard';
import { useAttemptResults } from '../context/AttemptResultsContext';

export default function QuizScreen({ navigation, route }) {
  const { quizId, lessonTitle, timeLimitSeconds } = route.params;
  const preview = useAsyncResource(useCallback(() => quizApi.history(quizId), [quizId]));
  const quiz = useQuiz(quizId);
  const { state, remaining } = quiz;
  const [reviewing, setReviewing] = useState(false);
  const recovery = useAsyncOperation();
  const { remember } = useAttemptResults();
  useEffect(() => {
    if (state.result) remember(state.result);
  }, [state.result, remember]);
  useQuizExitGuard(!['idle', 'completed'].includes(state.status), navigation);
  const question = state.attempt?.questions[state.index];
  const feedback = state.answers[state.index];
  const nextNumber = preview.data
    ? Math.max(0, ...preview.data.map((attempt) => attempt.number)) + 1
    : null;

  return (
    <Screen scroll edges={['top', 'left', 'right', 'bottom']}>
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
          {state.status === 'answerError' && (
            <AppText>
              La respuesta enviada permanece bloqueada porque pudo haberse guardado. No es posible
              recuperar su corrección desde el servidor. Al agotarse el tiempo se solicitará el
              cierre del intento.
            </AppText>
          )}
          {state.status === 'finishError' && (
            <>
              <AppText>
                {state.expired
                  ? 'Tiempo agotado. No pudimos comprobar que el resultado se guardó.'
                  : 'No pudimos comprobar que el intento se finalizó.'}
              </AppText>
              <Button
                title="Consultar resultado registrado"
                loading={recovery.pending}
                onPress={() => recovery.run(quiz.recoverResult)}
              />
              {recovery.value === false && (
                <AppText>
                  El historial aún no muestra una calificación para este intento. No se enviará otro
                  cierre para evitar duplicaciones.
                </AppText>
              )}
              {recovery.error && <AppText color="error">{getUserMessage(recovery.error)}</AppText>}
            </>
          )}
          {state.answers.map((answer, index) => (
            <AppText
              key={index}
            >{`Pregunta ${index + 1}: respuesta confirmada ${answer.correct ? 'correcta' : 'incorrecta'}`}</AppText>
          ))}
        </Card>
      )}
      {state.status === 'completed' && (
        <>
          {state.expired && (
            <AppText>Tiempo agotado. El intento fue finalizado y registrado.</AppText>
          )}
          <QuizResult result={state.result} />
          <Button
            title={reviewing ? 'Ocultar respuestas' : 'Revisar respuestas'}
            variant="secondary"
            onPress={() => setReviewing(!reviewing)}
          />
          {reviewing && <AttemptReview result={state.result} />}
          {state.result.passed === false && (
            <Button
              title="Reintentar cuestionario"
              onPress={() => navigation.replace(route.name, route.params)}
            />
          )}
        </>
      )}
      <Button
        title="Regresar a la lección"
        variant="secondary"
        onPress={() => navigation.goBack()}
      />
    </Screen>
  );
}
