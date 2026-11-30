import AppText from '../../../components/AppText';
import Card from '../../../components/Card';
import ProgressBar from '../../../components/ProgressBar';
import Screen from '../../../components/Screen';
import LoadingState from '../../../components/LoadingState';
import LessonAttemptHistory from '../../quiz/components/LessonAttemptHistory';
import ContentState from '../components/ContentState';
import { getSubjectProgress } from '../domain/subjectProgress';
import { useRefreshOnFocus } from '../hooks/useRefreshOnFocus';
import { useSubjectContent } from '../hooks/useSubjectContent';

export default function ProgressScreen({ navigation, slug }) {
  const resource = useSubjectContent({ slug });
  useRefreshOnFocus(resource.refresh);
  const units = resource.data?.units ?? [];
  const progress = getSubjectProgress(units);
  const lessonsWithQuiz = units
    .flatMap((unit) => unit.lessons)
    .filter((lesson) => lesson.hasQuiz && lesson.quizId);
  return (
    <Screen scroll edges={['top', 'left', 'right']}>
      <AppText variant="title">Progreso de {resource.data?.name ?? 'la materia'}</AppText>
      {resource.isRefreshing && <LoadingState message="Actualizando progreso..." />}
      <ContentState
        resource={resource}
        loadingMessage="Cargando progreso..."
        empty={!units.length}
        emptyTitle="Aún no hay contenido disponible"
      >
        <Card variant="tinted">
          <AppText>{`${progress.studiedUnits} de ${progress.totalUnits} unidades estudiadas`}</AppText>
          <AppText>{`${progress.studiedLessons} de ${progress.totalLessons} lecciones estudiadas`}</AppText>
          <AppText>{`Avance general por lecciones: ${Math.round(progress.ratio * 100)} %`}</AppText>
          <ProgressBar value={progress.ratio} accessibilityLabel="Avance general" />
        </Card>
        {progress.units.map((unit) => (
          <Card key={unit.id}>
            <AppText variant="subtitle">{unit.title}</AppText>
            <AppText>{`${unit.studied} de ${unit.total} lecciones estudiadas`}</AppText>
            <ProgressBar value={unit.ratio} accessibilityLabel={`Progreso de ${unit.title}`} />
            <AppText>
              {unit.total === 0
                ? 'Sin lecciones'
                : unit.studied === unit.total
                  ? 'Unidad completada'
                  : `Faltan ${unit.total - unit.studied} lecciones`}
            </AppText>
          </Card>
        ))}
        <AppText variant="title">Historial de cuestionarios</AppText>
        {!lessonsWithQuiz.length && <AppText>Aún no hay cuestionarios disponibles.</AppText>}
        {lessonsWithQuiz.map((lesson) => (
          <LessonAttemptHistory key={lesson.id} lesson={lesson} navigation={navigation} />
        ))}
      </ContentState>
    </Screen>
  );
}
