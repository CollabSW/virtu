import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { spacing } from '../../../../config/theme';
import { ROUTES } from '../../../../navigation/routes';
import AppText from '../../../components/AppText';
import Button from '../../../components/Button';
import ErrorState from '../../../components/ErrorState';
import Screen from '../../../components/Screen';
import StatusBadge from '../../../components/StatusBadge';
import { getUserMessage } from '../../../services/httpError';
import ContentState from '../components/ContentState';
import LessonSection from '../components/LessonSection';
import { findLessonPosition, getAdjacentLessons } from '../domain/lessonNavigation';
import { isStudied, STUDY_STATUS } from '../domain/studyStatus';
import { useLesson } from '../hooks/useLesson';
import { useMarkLessonStudied } from '../hooks/useMarkLessonStudied';
import { useRefreshOnFocus } from '../hooks/useRefreshOnFocus';
import { useSubjectContent } from '../hooks/useSubjectContent';

const styles = StyleSheet.create({
  actions: { gap: spacing.sm },
  navigation: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  navigationButton: { flexGrow: 1, minWidth: '40%', paddingHorizontal: spacing.md },
});

function hasQuizRoute(navigation) {
  for (let stack = navigation; stack; stack = stack.getParent()) {
    if (stack.getState().routeNames.includes(ROUTES.QUIZ)) return true;
  }
  return false;
}

export default function LessonScreen({ navigation, route }) {
  const { lessonId } = route.params;
  const lessonResource = useLesson(lessonId);
  const subjectResource = useSubjectContent();
  const { markStudied, isSubmitting, error } = useMarkLessonStudied();
  const [markedId, setMarkedId] = useState(null);
  const [quizUnavailable, setQuizUnavailable] = useState(false);
  useRefreshOnFocus(lessonResource.refresh);
  useRefreshOnFocus(subjectResource.refresh);

  const lesson = lessonResource.data;
  const subject = subjectResource.data;
  const position = findLessonPosition(subject, lessonId);
  const { previous, next } = getAdjacentLessons(subject, lessonId);
  const studied = markedId === lessonId || isStudied(lesson?.status);

  async function mark() {
    const result = await markStudied(lessonId);
    if (result && isStudied(result.status)) {
      setMarkedId(lessonId);
      void lessonResource.refresh();
      void subjectResource.refresh();
    }
  }

  function startQuiz() {
    // BIO-06 registers the full-screen Quiz route in StudentNavigator.
    if (!hasQuizRoute(navigation) || !lesson.quizId) {
      setQuizUnavailable(true);
      return;
    }
    navigation.navigate(ROUTES.QUIZ, {
      quizId: lesson.quizId,
      lessonId,
      lessonTitle: lesson.title,
      timeLimitSeconds: lesson.timeLimitSeconds,
    });
  }

  function goTo(target) {
    if (target) navigation.replace(ROUTES.LESSON, { lessonId: target.id });
  }

  return (
    <Screen scroll edges={['left', 'right']}>
      <ContentState
        resource={lessonResource}
        loadingMessage="Cargando lección..."
        empty={!lesson}
        emptyTitle="No encontramos esta lección"
      >
        {lesson && (
          <>
            {position && (
              <AppText color="textSecondary">
                {`Unidad ${position.unitNumber} · Lección ${position.lessonNumber}`}
              </AppText>
            )}
            <AppText variant="title">{lesson.title}</AppText>
            <StatusBadge status={studied ? STUDY_STATUS.STUDIED : lesson.status} />
            <LessonSection title="Definición" variant="tinted">
              {lesson.definition}
            </LessonSection>
            <LessonSection title="Ejemplo">{lesson.example}</LessonSection>
            <View style={styles.actions}>
              {lesson.hasQuiz ? (
                <>
                  <AppText>
                    Aprueba con al menos 4 de 5 respuestas correctas para completar esta lección.
                  </AppText>
                  <Button title="Iniciar cuestionario" onPress={startQuiz} />
                  {quizUnavailable && (
                    <AppText accessibilityLiveRegion="polite">
                      El cuestionario aún no está disponible en esta versión.
                    </AppText>
                  )}
                </>
              ) : (
                <Button
                  title={studied ? 'Lección estudiada' : 'Marcar como estudiado'}
                  onPress={mark}
                  disabled={studied}
                  loading={isSubmitting}
                />
              )}
              {markedId === lessonId && (
                <AppText color="success" accessibilityLiveRegion="polite">
                  ¡Lección marcada como estudiada!
                </AppText>
              )}
              {error && (
                <AppText color="error" accessibilityLiveRegion="polite">
                  {getUserMessage(error)}
                </AppText>
              )}
            </View>
            {subjectResource.error && (
              <ErrorState
                message={getUserMessage(subjectResource.error)}
                onRetry={subjectResource.refresh}
              />
            )}
            <View style={styles.navigation}>
              <Button
                title="Anterior"
                variant="secondary"
                style={styles.navigationButton}
                disabled={!previous}
                onPress={() => goTo(previous)}
              />
              <Button
                title="Siguiente"
                variant="secondary"
                style={styles.navigationButton}
                disabled={!next}
                onPress={() => goTo(next)}
              />
            </View>
          </>
        )}
      </ContentState>
    </Screen>
  );
}
