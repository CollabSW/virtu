import { fireEvent, screen } from '@testing-library/react-native';
import { renderWithNavigation } from '../../../../../test/renderWithNavigation';
import { ROUTES } from '../../../../navigation/routes';
import { HttpError, HTTP_ERROR_KIND } from '../../../services/httpError';
import { contentApi } from '../api/contentApi';
import LessonScreen from '../screens/LessonScreen';
import SubjectHomeScreen from '../screens/SubjectHomeScreen';
import UnitDetailScreen from '../screens/UnitDetailScreen';

jest.mock('../../../context/AuthContext', () => ({
  useAuth: () => ({ usuario: { rol: 'ESTUDIANTE', nombreCompleto: 'Sofía' } }),
}));
jest.mock('../api/contentApi', () => ({
  contentApi: { getSubject: jest.fn(), getLesson: jest.fn(), markLessonStudied: jest.fn() },
}));

const dna = { id: 1, title: 'Estructura molecular del ADN', order: 1, status: 'PENDIENTE' };
const quizLesson = {
  id: 2,
  title: 'Características de los animales',
  order: 1,
  status: 'ESTUDIADO',
  hasQuiz: true,
  quizId: 19,
  timeLimitSeconds: 300,
};
const subject = {
  name: 'Biología',
  units: [
    { id: 1, title: 'Fundamentos de Genética', order: 1, lessons: [dna] },
    { id: 2, title: 'El Reino Animal', order: 2, lessons: [quizLesson], totalLessons: 3 },
  ],
};

beforeEach(() => {
  contentApi.getSubject.mockResolvedValue(subject);
  contentApi.getLesson.mockImplementation(async (id) => ({
    ...(id === 1 ? dna : quizLesson),
    definition: 'Definición completa',
    example: 'Ejemplo completo',
  }));
});

test('starts with loading then shows unit progress and opens the unit', async () => {
  const navigate = jest.fn();
  renderWithNavigation(<SubjectHomeScreen navigation={{ navigate }} />);
  expect(screen.getByText('Cargando unidades...')).toBeTruthy();
  fireEvent.press(await screen.findByRole('button', { name: /El Reino Animal/ }));
  expect(screen.getByText('1 de 3 lecciones estudiadas')).toBeTruthy();
  expect(navigate).toHaveBeenCalledWith(ROUTES.UNIT_DETAIL, { unitId: 2 });
});

test('after a network failure retry can display the empty state', async () => {
  contentApi.getSubject
    .mockRejectedValueOnce(new HttpError({ kind: HTTP_ERROR_KIND.NETWORK }))
    .mockResolvedValueOnce({ units: [] });
  renderWithNavigation(<SubjectHomeScreen navigation={{ navigate: jest.fn() }} />);
  fireEvent.press(await screen.findByText('Reintentar'));
  expect(await screen.findByText('Aún no hay unidades disponibles')).toBeTruthy();
});

test('lists a unit’s quiz lesson and opens it', async () => {
  const navigation = { setOptions: jest.fn(), navigate: jest.fn() };
  renderWithNavigation(
    <UnitDetailScreen navigation={navigation} route={{ params: { unitId: 2 } }} />,
  );
  fireEvent.press(await screen.findByRole('button', { name: /Con cuestionario/ }));
  expect(navigation.setOptions).toHaveBeenLastCalledWith({ title: 'Unidad 2' });
  expect(navigation.navigate).toHaveBeenCalledWith(ROUTES.LESSON, { lessonId: 2 });
});

test('reads the whole lesson, marks it studied and can advance to the next unit', async () => {
  contentApi.markLessonStudied.mockResolvedValueOnce({ status: 'ESTUDIADO' });
  const replace = jest.fn();
  renderWithNavigation(
    <LessonScreen navigation={{ replace }} route={{ params: { lessonId: 1 } }} />,
  );
  expect(await screen.findByText('Definición completa')).toBeTruthy();
  expect(screen.getByText('Ejemplo completo')).toBeTruthy();
  expect(screen.getByRole('button', { name: 'Anterior' })).toBeDisabled();
  fireEvent.press(screen.getByText('Marcar como estudiado'));
  expect(await screen.findByText('¡Lección marcada como estudiada!')).toBeTruthy();
  expect(screen.getByRole('button', { name: 'Lección estudiada' })).toBeDisabled();
  expect(contentApi.markLessonStudied).toHaveBeenCalledWith(1);
  fireEvent.press(screen.getByText('Siguiente'));
  expect(replace).toHaveBeenCalledWith(ROUTES.LESSON, { lessonId: 2 });
});

test('blocks duplicate save actions and shows the backend error', async () => {
  contentApi.markLessonStudied.mockRejectedValueOnce(
    new HttpError({
      kind: HTTP_ERROR_KIND.BAD_REQUEST,
      serverMessage: 'No se pudo marcar esta lección',
    }),
  );
  renderWithNavigation(<LessonScreen navigation={{}} route={{ params: { lessonId: 1 } }} />);
  const button = await screen.findByRole('button', { name: 'Marcar como estudiado' });
  fireEvent.press(button);
  fireEvent.press(button);
  expect(await screen.findByText('No se pudo marcar esta lección')).toBeTruthy();
  expect(contentApi.markLessonStudied).toHaveBeenCalledTimes(1);
});

test.each([false, true])(
  'handles quiz entry when the Sprint 2 route is registered: %s',
  async (registered) => {
    const navigate = jest.fn();
    const navigation = {
      navigate,
      getParent: () => undefined,
      getState: () => ({ routeNames: registered ? [ROUTES.QUIZ] : [ROUTES.LESSON] }),
    };
    renderWithNavigation(
      <LessonScreen navigation={navigation} route={{ params: { lessonId: 2 } }} />,
    );
    fireEvent.press(await screen.findByText('Iniciar cuestionario'));
    if (registered) {
      expect(navigate).toHaveBeenCalledWith(ROUTES.QUIZ, {
        quizId: 19,
        lessonId: 2,
        lessonTitle: quizLesson.title,
        timeLimitSeconds: 300,
      });
    } else {
      expect(
        screen.getByText('El cuestionario aún no está disponible en esta versión.'),
      ).toBeTruthy();
      expect(navigate).not.toHaveBeenCalled();
    }
  },
);
