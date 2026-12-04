import { fireEvent, render, screen } from '@testing-library/react-native';
import LessonScreen from '@/modules/calculo/screens/LessonScreen';
import UnitsScreen from '@/modules/calculo/screens/UnitsScreen';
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
  await fireEvent.press(screen.getByLabelText('Abrir graficadora de funciones'));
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
  expect(screen.getByLabelText('Graficar ejemplo x^2')).toBeTruthy();
  expect(screen.getByLabelText('Graficar ejemplo sin(x)')).toBeTruthy();
  expect(screen.getByLabelText('Graficar ejemplo 1/x')).toBeTruthy();
});

test.each(['x^2', 'sin(x)', '1/x'])('grafica la función escrita %s', async expression => {
  await renderLesson();
  await openGraph();
  await fireEvent.changeText(screen.getByLabelText('Función f(x)'), expression);
  await fireEvent.press(screen.getByText('Graficar'));
  expect(screen.getByLabelText(`Expresión actual: f de x igual a ${expression}`)).toBeTruthy();
  expect(screen.getByLabelText(/gráfica/i)).toBeTruthy();
});

test('grafica 2x usando multiplicacion implicita', async () => {
  await renderLesson();
  await openGraph();
  await fireEvent.changeText(screen.getByLabelText('Función f(x)'), '2x');
  await fireEvent.press(screen.getByText('Graficar'));
  expect(screen.getByLabelText(/gráfica/i)).toBeTruthy();
});

test.each(['x^2', 'sin(x)', '1/x'])('grafica el ejemplo rápido %s al tocarlo', async expression => {
  await renderLesson();
  await openGraph();
  await fireEvent.press(screen.getByLabelText(`Graficar ejemplo ${expression}`));
  expect(screen.getByLabelText(`Expresión actual: f de x igual a ${expression}`)).toBeTruthy();
  expect(screen.getByLabelText(/gráfica cartesiana/i)).toBeTruthy();
});

test('muestra un error comprensible para una funcion invalida', async () => {
  await renderLesson();
  await openGraph();
  await fireEvent.changeText(screen.getByLabelText('Función f(x)'), '2@x');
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

test.each([
  ['4', '4'],
  ['no es número', '10'],
])('muestra error para un dominio inválido (%s, %s)', async (min, max) => {
  await renderLesson();
  await openGraph();
  await fireEvent.changeText(screen.getByLabelText('Función f(x)'), 'x^2');
  await fireEvent.changeText(screen.getByLabelText('x mínimo'), min);
  await fireEvent.changeText(screen.getByLabelText('x máximo'), max);
  await fireEvent.press(screen.getByText('Graficar'));
  expect(alertMessage()).toMatch(/números válidos|menor que x máximo/i);
});

test('muestra ayuda de sintaxis compatible con el motor', async () => {
  await renderLesson();
  await openGraph();
  expect(screen.getByText(/Operadores:.*paréntesis.*sin, cos, tan/)).toBeTruthy();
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
  const request = await renderLesson();
  await openGraph();
  await fireEvent.press(screen.getByText('Volver a la lección'));
  expect(screen.getByText('La regla')).toBeTruthy();
  expect(request).toHaveBeenCalledTimes(1);
});

test('abre y cierra la graficadora desde Cálculo sin perder el progreso cargado', async () => {
  const request = jest.fn().mockResolvedValue({
    slug: 'calculo',
    unidades: [{
      id: 10,
      titulo: 'Derivadas',
      estadoUnidad: 'PENDIENTE',
      lecciones: [{
        id: 20,
        titulo: 'Regla de la cadena',
        estado: 'PENDIENTE',
        tieneCuestionario: false,
        cuestionarioId: null,
      }],
    }],
  });
  useAuth.mockReturnValue({ request });

  await render(<UnitsScreen />);
  expect(await screen.findByText('Regla de la cadena · PENDIENTE')).toBeTruthy();
  await fireEvent.press(screen.getByLabelText('Abrir graficadora de funciones'));
  expect(screen.getByText('Graficadora de funciones')).toBeTruthy();
  await fireEvent.press(screen.getByLabelText('Volver a Cálculo'));
  expect(screen.getByText('Regla de la cadena · PENDIENTE')).toBeTruthy();
  expect(request).toHaveBeenCalledTimes(1);
});

test('permite usar el teclado matematico al tocar el campo de funcion', async () => {
  await renderLesson();
  await openGraph();
  expect(screen.queryByTestId('teclado-matematico')).toBeNull();
  await fireEvent(screen.getByLabelText('Función f(x)'), 'focus');
  expect(screen.getByTestId('teclado-matematico')).toBeTruthy();
  await fireEvent.press(screen.getByRole('button', { name: 'Insertar x' }));
  await fireEvent.press(screen.getByRole('button', { name: 'Insertar ^' }));
  await fireEvent.press(screen.getByRole('button', { name: 'Insertar 2' }));
  expect(screen.getByLabelText('Función f(x)').props.value).toBe('x^2');
  await fireEvent.press(screen.getByRole('button', { name: 'Ir y graficar función' }));
  expect(screen.queryByTestId('teclado-matematico')).toBeNull();
  expect(screen.getByLabelText(/gráfica/i)).toBeTruthy();
});

test('cambia a pestana de funciones, permite insertar x y borra con teclado matematico', async () => {
  await renderLesson();
  await openGraph();
  await fireEvent(screen.getByLabelText('Función f(x)'), 'focus');
  await fireEvent.press(screen.getByRole('tab', { name: /f\(x\)/i }));
  await fireEvent.press(screen.getByRole('button', { name: 'Insertar ln(' }));
  await fireEvent.press(screen.getByRole('button', { name: 'Insertar x' }));
  await fireEvent.press(screen.getByRole('button', { name: 'Insertar )' }));
  expect(screen.getByLabelText('Función f(x)').props.value).toBe('ln(x)');
  await fireEvent.press(screen.getByRole('button', { name: 'Borrar último símbolo' }));
  expect(screen.getByLabelText('Función f(x)').props.value).toBe('ln(x');
});

test('el boton x^2 inserta la x completa y permite 2x^2', async () => {
  await renderLesson();
  await openGraph();
  await fireEvent(screen.getByLabelText('Función f(x)'), 'focus');
  await fireEvent.press(screen.getByRole('button', { name: 'Insertar 2' }));
  await fireEvent.press(screen.getByRole('button', { name: 'Insertar x al cuadrado' }));
  expect(screen.getByLabelText('Función f(x)').props.value).toBe('2x^2');
  await fireEvent.press(screen.getByRole('button', { name: 'Ir y graficar función' }));
  expect(screen.getByLabelText(/gráfica/i)).toBeTruthy();
});
