import { fireEvent, screen } from '@testing-library/react-native';
import { renderWithNavigation } from '../../../../../test/renderWithNavigation';
import { ROUTES } from '../../../../navigation/routes';
import { quizApi } from '../api/quizApi';
import LessonAttemptHistory from '../components/LessonAttemptHistory';
import AttemptHistoryScreen from '../screens/AttemptHistoryScreen';

jest.mock('../api/quizApi', () => ({ quizApi: { history: jest.fn() } }));

test('retries history and identifies the current grade using the server flag', async () => {
  quizApi.history.mockRejectedValueOnce(new Error('offline')).mockResolvedValueOnce([
    { id: 1, number: 1, correctCount: 5, grade: 7, passed: true, current: false },
    { id: 2, number: 2, correctCount: 2, grade: 3.4, passed: false, current: true },
  ]);
  const navigate = jest.fn();
  renderWithNavigation(
    <LessonAttemptHistory
      lesson={{ id: 1, quizId: 3, title: 'Genética' }}
      navigation={{ navigate }}
    />,
  );
  fireEvent.press(await screen.findByText('Reintentar'));
  expect(await screen.findByText('Reprobado')).toBeTruthy();
  expect(screen.getAllByText('Nota vigente')).toHaveLength(1);
  fireEvent.press(screen.getByText('Ver intento 2'));
  expect(navigate).toHaveBeenCalledWith(ROUTES.ATTEMPT_HISTORY, {
    quizId: 3,
    attemptId: 2,
    lessonTitle: 'Genética',
  });
});

test('historical summary explicitly reports missing backend review', async () => {
  quizApi.history.mockResolvedValue([
    { id: 1, number: 1, correctCount: 3, grade: 4.6, passed: false },
  ]);
  renderWithNavigation(
    <AttemptHistoryScreen
      navigation={{ goBack: jest.fn() }}
      route={{ params: { quizId: 3, attemptId: 1, lessonTitle: 'Genética' } }}
    />,
  );
  expect(await screen.findByText('Reprobado')).toBeTruthy();
  expect(screen.getByText(/El detalle de respuestas no está disponible/)).toBeTruthy();
});
