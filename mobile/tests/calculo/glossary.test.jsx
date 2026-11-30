
import {
  render,
  screen,
  fireEvent,
} from '@testing-library/react-native';

import CalculusGlossary from '@/modules/calculo/screens/CalculusGlossary';
import { useAuth } from '@/shared/context/AuthContext';

jest.mock('@/shared/context/AuthContext', () => ({
  useAuth: jest.fn(),
}));

jest.mock('@/shared/components/MathFormula', () => {
  const React = require('react');
  const { Text } = require('react-native');

  return {
    __esModule: true,
    default: ({ expression }) =>
      React.createElement(Text, null, expression),
  };
});

const entries = [
  {
    id: 17,
    titulo: 'Derivada',
    tematica: 'Cálculo diferencial',
    definicion: 'Razón de cambio instantánea.',
    renderizacion: "f'(x)",
  },
  {
    id: 18,
    titulo: 'Función cuadrática',
    tematica: 'Funciones',
    definicion: 'Función de segundo grado.',
    renderizacion: 'f(x)=x^2',
  },
  {
    id: 19,
    titulo: 'Dominio',
    tematica: 'Funciones',
    definicion: 'Conjunto de valores permitidos.',
    renderizacion: null,
  },
];

beforeEach(() => {
  jest.clearAllMocks();
});

async function setup(request) {
  useAuth.mockReturnValue({ request });

  await render(
    <CalculusGlossary close={jest.fn()} />
  );
}

test('T20 - Carga inicial del glosario', async () => {
  const request = jest.fn().mockResolvedValue(entries);

  await setup(request);

  expect(
    await screen.findByText('Derivada')
  ).toBeTruthy();

  expect(
    request
  ).toHaveBeenCalledWith('/glosarios/calculo');
});

test('T20 - Muestra la definición', async () => {
  await setup(jest.fn().mockResolvedValue(entries));

  expect(
    await screen.findByText(
      'Razón de cambio instantánea.'
    )
  ).toBeTruthy();
});

test('T20 - Envía el parámetro q', async () => {
  const request = jest.fn().mockResolvedValue(entries);

  await setup(request);

  await screen.findByText('Derivada');

  await fireEvent.changeText(
    screen.getByLabelText('Buscar en el glosario'),
    'derivada'
  );

  await screen.findByText('Derivada');

  expect(request).toHaveBeenCalledWith(
    '/glosarios/calculo?q=derivada'
  );
});

test('T20 - Búsqueda sin distinguir mayúsculas', async () => {
  const request = jest.fn().mockResolvedValue(entries);

  await setup(request);

  await screen.findByText('Derivada');

  await fireEvent.changeText(
    screen.getByLabelText('Buscar en el glosario'),
    'DERIVADA'
  );

  expect(
    await screen.findByText('Derivada')
  ).toBeTruthy();

  expect(
    screen.queryByText('Dominio')
  ).toBeNull();

  expect(request).toHaveBeenCalledWith(
    '/glosarios/calculo?q=derivada'
  );
});

test('T20 - Sin coincidencias', async () => {
  await setup(jest.fn().mockResolvedValue(entries));

  await screen.findByText('Derivada');

  await fireEvent.changeText(
    screen.getByLabelText('Buscar en el glosario'),
    'xyz123'
  );

  expect(
    await screen.findByText('No hay resultados')
  ).toBeTruthy();
});

test('T20 - Entrega LaTeX al componente matemático', async () => {
  await setup(jest.fn().mockResolvedValue(entries));

  expect(
    await screen.findByText("f'(x)")
  ).toBeTruthy();
});

test('T20 - Estado de carga', async () => {
  await setup(
    jest.fn().mockImplementation(
      () => new Promise(() => {})
    )
  );

  expect(
    screen.getByText('Cargando glosario...')
  ).toBeTruthy();
});

test('T20 - Error de conexión', async () => {
  await setup(
    jest.fn().mockRejectedValue(
      new Error('Error de conexión')
    )
  );

  expect(
    await screen.findByText('Error de conexión')
  ).toBeTruthy();

  expect(
    screen.getByText('Reintentar glosario')
  ).toBeTruthy();
});

test('T20 - Reintenta correctamente', async () => {
  const request = jest.fn()
    .mockRejectedValueOnce(
      new Error('Error de conexión')
    )
    .mockResolvedValueOnce(entries);

  await setup(request);

  await fireEvent.press(
    await screen.findByText('Reintentar glosario')
  );

  expect(
    await screen.findByText('Derivada')
  ).toBeTruthy();

  expect(request).toHaveBeenCalledTimes(2);
});

test('T20 - Respuesta inválida', async () => {
  await setup(
    jest.fn().mockResolvedValue({ invalid: true })
  );

  expect(
    await screen.findByText(
      'El servidor devolvió un glosario inválido.'
    )
  ).toBeTruthy();
});

test('T20 - Filtro de fórmulas', async () => {
  await setup(jest.fn().mockResolvedValue(entries));

  await screen.findByText('Dominio');

  await fireEvent.press(
    screen.getByText('Fórmulas')
  );

  expect(
    screen.queryByText('Dominio')
  ).toBeNull();

  expect(
    screen.getByText('Función cuadrática')
  ).toBeTruthy();
});

test('T20 - Limpia la búsqueda', async () => {
  await setup(jest.fn().mockResolvedValue(entries));

  await screen.findByText('Derivada');

  await fireEvent.changeText(
    screen.getByLabelText('Buscar en el glosario'),
    'xyz123'
  );

  await fireEvent.press(
    await screen.findByText('Limpiar búsqueda')
  );

  expect(
    await screen.findByText('Dominio')
  ).toBeTruthy();
});
