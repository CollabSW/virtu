import AppText from '../../../components/AppText';
import Card from '../../../components/Card';

export default function QuizResult({ result }) {
  return (
    <Card>
      <AppText variant="subtitle">Resultado del cuestionario</AppText>
      <AppText>{`${result.correctCount ?? '—'} de 5 respuestas correctas`}</AppText>
      <AppText>{`Calificación: ${result.grade ?? 'Pendiente'}`}</AppText>
      <AppText color={result.passed ? 'success' : 'error'}>
        {result.grade == null
          ? 'Sin calificación registrada'
          : result.passed
            ? 'Aprobado'
            : 'Reprobado'}
      </AppText>
      {result.lessonCompleted && <AppText>La lección se marcó como estudiada.</AppText>}
    </Card>
  );
}
