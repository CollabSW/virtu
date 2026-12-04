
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
    id: 101,
    titulo: 'Función cuadrática',
    tematica: 'Funciones',
    definicion: 'Función de segundo grado.',
    renderizacion: 'f(x)=x^2',
  },
  {
    id: 102,
    titulo: 'Dominio',
    tematica: 'Funciones',
    definicion: 'Conjunto de valores permitidos.',
    renderizacion: null,
  },
];

const mappings = [
  {
    conceptId: '101',
    title: 'Función cuadrática',
    expression: 'x^2',
    xMin: -5,
    xMax: 5,
    validated: true,
  },
];

beforeEach(() => {
  jest.clearAllMocks();
});

async function setup(graphMappings = mappings) {
  const request = jest.fn().mockResolvedValue(entries);
  const onOpenGraph = jest.fn();

  useAuth.mockReturnValue({ request });

  await render(
    <CalculusGlossary
      close={jest.fn()}
      graphMappings={graphMappings}
      onOpenGraph={onOpenGraph}
    />
  );

  await screen.findByText('Función cuadrática');

  return { onOpenGraph };
}

test('T18 - Botón únicamente para funciones validadas', async () => {
  await setup();

  expect(
    screen.getByLabelText(
      'Ver gráfica de Función cuadrática'
    )
  ).toBeTruthy();

  expect(
    screen.queryByLabelText('Ver gráfica de Dominio')
  ).toBeNull();
});

test('T18 - Transfiere función e intervalo', async () => {
  const { onOpenGraph } = await setup();

  await fireEvent.press(
    screen.getByLabelText(
      'Ver gráfica de Función cuadrática'
    )
  );

  expect(onOpenGraph).toHaveBeenCalledTimes(1);

  expect(onOpenGraph).toHaveBeenCalledWith({
    expression: 'x^2',
    xMin: -5,
    xMax: 5,
  });
});

test('T18 - Rechaza asociación no validada', async () => {
  await setup([
    {
      ...mappings[0],
      validated: false,
    },
  ]);

  expect(
    screen.queryByLabelText(
      'Ver gráfica de Función cuadrática'
    )
  ).toBeNull();
});

test('T18 - Filtro de gráficas', async () => {
  await setup();

  await fireEvent.press(
    screen.getByText('Gráficas')
  );

  expect(
    screen.getByText('Función cuadrática')
  ).toBeTruthy();

  expect(
    screen.queryByText('Dominio')
  ).toBeNull();
});

test('T18 - Rechaza expresiones no permitidas', async () => {
  await setup([
    {
      ...mappings[0],
      expression: 'alert(1)',
    },
  ]);

  expect(
    screen.queryByLabelText(
      'Ver gráfica de Función cuadrática'
    )
  ).toBeNull();
});

test('T18 - Conserva la fórmula sin gráfica validada', async () => {
  await setup([]);

  expect(
    screen.getByText('f(x)=x^2')
  ).toBeTruthy();

  expect(
    screen.queryByLabelText(
      'Ver gráfica de Función cuadrática'
    )
  ).toBeNull();
});
