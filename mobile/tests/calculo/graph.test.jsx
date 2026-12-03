import { fireEvent, render, screen } from '@testing-library/react-native';
import LessonScreen from '@/modules/calculo/screens/LessonScreen';
import { useAuth } from '@/shared/context/AuthContext';

jest.mock('@/shared/context/AuthContext', () => ({ useAuth: jest.fn() }));
jest.mock('expo-router', () => ({
  useFocusEffect: callback => require('react').useEffect(callback, [callback]),
}));

const lesson = {
  id: 22,
  titulo: 'La regla',
  unidad: { materiaSlug: 'calculo' },
  definicion: 'Teoría',
  ejemplo: 'Ejemplo',
  estadoEstudiante: 'PENDIENTE',
  tieneCuestionario: false,
  cuestionarioId: null,
};

async function renderLesson() {
  const request = jest.fn().mockResolvedValue(lesson);
  useAuth.mockReturnValue({ request });
  await render(<LessonScreen id={22} close={jest.fn()} onProgressChanged={jest.fn()} />);
  return request;
}

async function openGraph() {
  await screen.findByText('La regla');
  await fireEvent.press(screen.getByLabelText(/ver gráfica/i));
}

function alertMessage() {
  const { children } = screen.getByRole('alert').props;
  return (Array.isArray(children) ? children.join('') : String(children ?? '')).trim();
}

test('abre la graficadora desde la leccion', async () => {
  await renderLesson();
  await openGraph();
  expect(screen.getByText('Graficadora de funciones')).toBeTruthy();
  expect(screen.getByLabelText('Función f(x)').props.value).toBe('');
  expect(screen.getByLabelText('x mínimo').props.value).toBe('-10');
  expect(screen.getByLabelText('x máximo').props.value).toBe('10');
  await fireEvent.press(screen.getByText('sin(x)'));
  expect(screen.getByLabelText('Función f(x)').props.value).toBe('sin(x)');
});

test('grafica x^2 al pulsar Graficar', async () => {
  await renderLesson();
  await openGraph();
  await fireEvent.changeText(screen.getByLabelText('Función f(x)'), 'x^2');
  await fireEvent.press(screen.getByText('Graficar'));
  expect(screen.getByLabelText(/gráfica/i)).toBeTruthy();
});

test('muestra un error comprensible para una funcion invalida', async () => {
  await renderLesson();
  await openGraph();
  await fireEvent.changeText(screen.getByLabelText('Función f(x)'), '2x');
  await fireEvent.press(screen.getByText('Graficar'));
  expect(alertMessage().length).toBeGreaterThan(0);
});

test('explica cuando el dominio no tiene minimo menor que maximo', async () => {
  await renderLesson();
  await openGraph();
  await fireEvent.changeText(screen.getByLabelText('Función f(x)'), 'x^2');
  await fireEvent.changeText(screen.getByLabelText('x mínimo'), '10');
  await fireEvent.changeText(screen.getByLabelText('x máximo'), '5');
  await fireEvent.press(screen.getByText('Graficar'));
  expect(alertMessage()).toBe('x mínimo debe ser menor que x máximo.');
});

test('no llama al backend para graficar', async () => {
  const request = await renderLesson();
  await openGraph();
  request.mockClear();
  await fireEvent.changeText(screen.getByLabelText('Función f(x)'), 'x^2');
  await fireEvent.press(screen.getByText('Graficar'));
  expect(request).not.toHaveBeenCalled();
});

test('vuelve a la leccion', async () => {
  await renderLesson();
  await openGraph();
  await fireEvent.press(screen.getByText('Volver a la lección'));
  expect(screen.getByText('La regla')).toBeTruthy();
});
