import { fireEvent, screen, waitFor } from '@testing-library/react-native';
import { renderWithNavigation } from '../../../test/renderWithNavigation';
import { dnaQuestions } from '../../modules/biologia/fixtures/dnaQuestions';
import { contentApi } from '../../shared/features/content/api/contentApi';
import { quizApi } from '../../shared/features/quiz/api/quizApi';
import { apiClient } from '../../shared/services/apiClient';
import { login } from '../../shared/services/authService';
import StudentNavigator from '../StudentNavigator';

jest.mock('../../config/fixtureMode', () => ({ biologyFixtureEnabled: true }));
jest.mock('@expo/vector-icons/Ionicons', () => () => null);
jest.mock('../../shared/context/AuthContext', () => ({
  useAuth: () => ({ usuario: { nombreCompleto: 'Estudiante de prueba', rol: 'ESTUDIANTE' } }),
}));

test('fixture runs the DNA wizard and updates history and progress without network requests', async () => {
  const remote = jest.spyOn(apiClient, 'request');
  await login('demo', 'demo');
  renderWithNavigation(<StudentNavigator />);

  fireEvent.press(screen.getByLabelText('Progreso'));
  expect(await screen.findByText('0 de 1 unidades estudiadas')).toBeTruthy();
  expect(await screen.findByText('Aún no hay intentos')).toBeTruthy();
  fireEvent.press(screen.getByLabelText('Inicio'));
  fireEvent.press(await screen.findByRole('button', { name: /Unidad 1: Genética/ }));
  fireEvent.press(await screen.findByRole('button', { name: /Lección 1: Estructura molecular/ }));
  fireEvent.press(await screen.findByText('Iniciar cuestionario'));
  expect(await screen.findByText('Tiempo límite: 60 segundos')).toBeTruthy();
  const begin = screen.getByRole('button', { name: 'Comenzar cuestionario' });
  await waitFor(() => expect(begin).toBeEnabled());
  fireEvent.press(begin);

  for (const question of dnaQuestions) {
    await screen.findByText(`Pregunta ${question.orden} de 5`);
    expect(screen.getByRole('button', { name: 'Confirmar respuesta' })).toBeDisabled();
    const selected = question.opciones.find(({ id }) =>
      question.orden === 5 ? id !== question.correctOptionId : id === question.correctOptionId,
    );
    fireEvent.press(screen.getByText(selected.texto));
    fireEvent.press(screen.getByText('Confirmar respuesta'));
    expect(await screen.findByText(question.explanation)).toBeTruthy();
    expect(screen.getByRole('button', { name: `Seleccionada: ${selected.texto}` })).toBeDisabled();
    fireEvent.press(
      screen.getByText(question.orden === 5 ? 'Ver resultado' : 'Siguiente pregunta'),
    );
  }

  expect(await screen.findByText('Aprobado')).toBeTruthy();
  fireEvent.press(screen.getByText('Revisar respuestas'));
  expect(screen.getByText(dnaQuestions[4].explanation)).toBeTruthy();
  fireEvent.press(screen.getByText('Regresar a la lección'));
  fireEvent.press(await screen.findByLabelText('Progreso'));
  expect(await screen.findByText('1 de 1 unidades estudiadas')).toBeTruthy();
  expect(await screen.findByText('4 de 5 aciertos · Calificación: 5.6')).toBeTruthy();
  expect(screen.getByText('Nota vigente')).toBeTruthy();

  const retry = await quizApi.start(1, Date.now());
  await quizApi.answer(retry.id, 1, 2);
  await expect(quizApi.answer(retry.id, 1, 1)).rejects.toMatchObject({ status: 409 });
  await expect(quizApi.finish(retry.id)).resolves.toMatchObject({
    correctCount: 1,
    passed: false,
  });
  await expect(quizApi.history(1)).resolves.toMatchObject([
    { id: retry.id, current: true },
    { id: 1, current: false, correctCount: 4 },
  ]);
  await expect(contentApi.getLesson(1)).resolves.toMatchObject({ status: 'ESTUDIADO' });
  expect(remote).not.toHaveBeenCalled();
  remote.mockRestore();
});
