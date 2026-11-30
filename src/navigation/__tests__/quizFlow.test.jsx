import { fireEvent, screen, waitFor } from '@testing-library/react-native';
import { renderWithNavigation } from '../../../test/renderWithNavigation';
import { contentApi } from '../../shared/features/content/api/contentApi';
import { quizApi } from '../../shared/features/quiz/api/quizApi';
import StudentNavigator from '../StudentNavigator';

jest.mock('@expo/vector-icons/Ionicons', () => () => null);
jest.mock('../../shared/context/AuthContext', () => ({
  useAuth: () => ({ usuario: { nombreCompleto: 'Sofía', rol: 'ESTUDIANTE' } }),
}));
jest.mock('../../shared/features/content/api/contentApi', () => ({
  contentApi: { getSubject: jest.fn(), getLesson: jest.fn(), markLessonStudied: jest.fn() },
}));
jest.mock('../../shared/features/quiz/api/quizApi', () => ({
  quizApi: { start: jest.fn(), answer: jest.fn(), finish: jest.fn(), history: jest.fn() },
}));

test('lesson → quiz → review → lesson → refreshed progress → historical review', async () => {
  let completed = false;
  const lesson = {
    id: 1,
    title: 'El ADN',
    order: 1,
    hasQuiz: true,
    quizId: 2,
    timeLimitSeconds: 300,
  };
  const result = {
    id: 9,
    number: 1,
    correctCount: 5,
    grade: 7,
    passed: true,
    lessonCompleted: true,
    current: true,
    date: '2026-11-30',
    review: Array.from({ length: 5 }, (_, index) => ({
      questionId: index + 1,
      text: `Enunciado ${index + 1}`,
      selectedText: 'A',
      correctText: 'A',
      correct: true,
      explanation: 'Explicación del ADN',
    })),
  };
  contentApi.getSubject.mockImplementation(async () => ({
    name: 'Biología',
    units: [
      {
        id: 1,
        title: 'Genética',
        order: 1,
        lessons: [{ ...lesson, status: completed ? 'ESTUDIADO' : 'PENDIENTE' }],
      },
    ],
  }));
  contentApi.getLesson.mockImplementation(async () => ({
    ...lesson,
    definition: 'Contenido de genética',
    status: completed ? 'ESTUDIADO' : 'PENDIENTE',
  }));
  quizApi.history.mockImplementation(async () => (completed ? [result] : []));
  quizApi.start.mockImplementation(async () => ({
    id: 9,
    number: 1,
    deadline: Date.now() + 300000,
    questions: Array.from({ length: 5 }, (_, index) => ({
      id: index + 1,
      text: `Enunciado ${index + 1}`,
      options: [1, 2, 3, 4].map((id) => ({ id, text: `Opción ${id}` })),
    })),
  }));
  quizApi.answer.mockResolvedValue({ correct: true, explanation: 'Explicación del ADN' });
  quizApi.finish.mockImplementation(async () => {
    completed = true;
    return result;
  });

  renderWithNavigation(<StudentNavigator />);
  fireEvent.press(screen.getByLabelText('Progreso'));
  expect(await screen.findByText('0 de 1 unidades estudiadas')).toBeTruthy();
  expect(await screen.findByText('Aún no hay intentos')).toBeTruthy();
  fireEvent.press(screen.getByLabelText('Inicio'));
  fireEvent.press(await screen.findByRole('button', { name: /Unidad 1: Genética/ }));
  fireEvent.press(await screen.findByRole('button', { name: /Lección 1: El ADN/ }));
  fireEvent.press(await screen.findByText('Iniciar cuestionario'));
  await waitFor(() =>
    expect(screen.getByRole('button', { name: 'Comenzar cuestionario' })).toBeEnabled(),
  );
  fireEvent.press(screen.getByText('Comenzar cuestionario'));
  for (let index = 1; index <= 5; index++) {
    await screen.findByText(`Pregunta ${index} de 5`);
    fireEvent.press(screen.getByText('Opción 1'));
    fireEvent.press(screen.getByText('Confirmar respuesta'));
    await screen.findByText('¡Respuesta correcta!');
    fireEvent.press(screen.getByText(index === 5 ? 'Ver resultado' : 'Siguiente pregunta'));
  }
  expect(await screen.findByText('Aprobado')).toBeTruthy();
  fireEvent.press(screen.getByText('Revisar respuestas'));
  expect(screen.getAllByText('Tu respuesta: A')).toHaveLength(5);
  fireEvent.press(screen.getByText('Regresar a la lección'));
  await screen.findByText('Contenido de genética');
  fireEvent.press(screen.getByLabelText('Progreso'));
  expect(await screen.findByText('1 de 1 unidades estudiadas')).toBeTruthy();
  expect(await screen.findByText('Nota vigente')).toBeTruthy();
  fireEvent.press(screen.getByText('Ver intento 1'));
  expect(await screen.findByText('Revisión de respuestas')).toBeTruthy();
  expect(screen.getAllByText('Tu respuesta: A')).toHaveLength(5);
  expect(contentApi.markLessonStudied).not.toHaveBeenCalled();
});
