import AppText from '../../../components/AppText';
import Card from '../../../components/Card';

export function formatAttemptDate(date) {
  const value = new Date(date);
  return date && !Number.isNaN(value.getTime())
    ? value.toLocaleString('es-BO')
    : 'Fecha no disponible';
}

export default function AttemptReview({ result }) {
  return (
    <>
      <AppText variant="subtitle">Revisión de respuestas</AppText>
      <AppText>{`Fecha del intento: ${formatAttemptDate(result.date)}`}</AppText>
      {result.review?.length ? (
        result.review.map((item, index) => (
          <Card key={item.questionId}>
            <AppText variant="subtitle">{`Pregunta ${index + 1}`}</AppText>
            <AppText>{item.text}</AppText>
            <AppText>{`Tu respuesta: ${item.selectedText || 'Sin respuesta'}`}</AppText>
            <AppText color={item.correct ? 'success' : 'error'}>
              {item.correct ? 'Correcta' : 'Incorrecta'}
            </AppText>
            {!item.correct && (
              <AppText>{`Respuesta correcta: ${item.correctText || 'No disponible'}`}</AppText>
            )}
            <AppText>{item.explanation || 'No se proporcionó una explicación.'}</AppText>
          </Card>
        ))
      ) : (
        <AppText>
          El detalle de respuestas no está disponible. El servidor solo permite obtenerlo al
          finalizar el intento.
        </AppText>
      )}
      {result.review?.length > 0 && result.review.length < 5 && (
        <AppText>El servidor no devolvió el detalle de las cinco preguntas.</AppText>
      )}
    </>
  );
}
