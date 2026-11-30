import { fireEvent, screen, waitFor } from '@testing-library/react-native';
import { renderWithNavigation } from '../../../../../test/renderWithNavigation';
import { quizApi } from '../api/quizApi';
import QuizScreen from '../screens/QuizScreen';

jest.mock('../hooks/useQuizExitGuard', () => ({ useQuizExitGuard: jest.fn() }));

jest.mock('../api/quizApi', () => ({
  quizApi: { start: jest.fn(), answer: jest.fn(), finish: jest.fn(), history: jest.fn() },
}));

beforeEach(() => {
  quizApi.history.mockResolvedValue([]);
  quizApi.start.mockImplementation(async () => ({
    id: 1,
    number: 1,
    deadline: Date.now() + 300000,
    questions: Array.from({ length: 5 }, (_, index) => ({
      id: index + 1,
      text: `Enunciado ${index + 1}`,
      options: [1, 2, 3, 4].map((id) => ({ id, text: `Opción ${id}` })),
    })),
  }));
  quizApi.answer.mockResolvedValue({ correct: true, explanation: 'Explicación de la respuesta' });
});

test.each([true, false])('completes the real five-question wizard, passed=%s', async (passed) => {
  quizApi.finish.mockResolvedValue({
    correctCount: passed ? 4 : 3,
    grade: passed ? 5.8 : 4.6,
    passed,
    lessonCompleted: passed,
  });
  const goBack = jest.fn();
  renderWithNavigation(
    <QuizScreen
      navigation={{ goBack }}
      route={{ params: { quizId: 2, lessonTitle: 'Genética', timeLimitSeconds: 300 } }}
    />,
  );
  await waitFor(() =>
    expect(screen.getByRole('button', { name: 'Comenzar cuestionario' })).toBeEnabled(),
  );
  expect(screen.getByText('Próximo intento estimado: 1')).toBeTruthy();
  fireEvent.press(screen.getByText('Comenzar cuestionario'));
  for (let index = 1; index <= 5; index++) {
    expect(await screen.findByText(`Pregunta ${index} de 5`)).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Confirmar respuesta' })).toBeDisabled();
    fireEvent.press(screen.getByText('Opción 1'));
    fireEvent.press(screen.getByText('Confirmar respuesta'));
    expect(await screen.findByText('Explicación de la respuesta')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Opción 2' })).toBeDisabled();
    fireEvent.press(screen.getByText(index === 5 ? 'Ver resultado' : 'Siguiente pregunta'));
  }
  expect(await screen.findByText(passed ? 'Aprobado' : 'Reprobado')).toBeTruthy();
  expect(quizApi.answer).toHaveBeenCalledTimes(5);
  expect(quizApi.finish).toHaveBeenCalledTimes(1);
  fireEvent.press(screen.getByText('Regresar a la lección'));
  expect(goBack).toHaveBeenCalledTimes(1);
});
