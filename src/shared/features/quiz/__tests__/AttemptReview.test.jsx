import { screen } from '@testing-library/react-native';
import { renderWithNavigation } from '../../../../../test/renderWithNavigation';
import AttemptReview, { formatAttemptDate } from '../components/AttemptReview';

test('reviews five questions, selected answers, solutions and execution date', () => {
  renderWithNavigation(
    <AttemptReview
      result={{
        date: '2026-11-30T12:00:00Z',
        review: Array.from({ length: 5 }, (_, index) => ({
          questionId: index,
          text: `Enunciado ${index}`,
          selectedText: index ? 'A' : null,
          correct: index > 1,
          correctText: 'B',
          explanation: 'Solución pedagógica',
        })),
      }}
    />,
  );
  expect(screen.getAllByText(/Enunciado/)).toHaveLength(5);
  expect(screen.getByText('Tu respuesta: Sin respuesta')).toBeTruthy();
  expect(screen.getAllByText('Respuesta correcta: B')).toHaveLength(2);
  expect(screen.getAllByText('Solución pedagógica')).toHaveLength(5);
  expect(screen.getByText(/Fecha del intento:/)).toBeTruthy();
  expect(formatAttemptDate(null)).toBe('Fecha no disponible');
  expect(formatAttemptDate('invalid')).toBe('Fecha no disponible');
});

test('does not fabricate a historical review when the backend only supplies a summary', () => {
  renderWithNavigation(<AttemptReview result={{}} />);
  expect(screen.getByText(/El detalle de respuestas no está disponible/)).toBeTruthy();
});
