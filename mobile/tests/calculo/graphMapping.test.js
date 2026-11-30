
import {
  getValidatedGraph,
  canShowGraph,
} from '@/modules/calculo/utils/calculusGraphMapping';

const concept = {
  id: 'test-1',
  title: 'Función cuadrática',
  rendering: 'f(x)=x^2',
};

const mappings = [
  {
    conceptId: 'test-1',
    title: 'Función cuadrática',
    expression: 'x^2',
    xMin: -5,
    xMax: 5,
    validated: true,
  },
];

test('T18 - Obtiene una asociación validada', () => {
  expect(
    getValidatedGraph(concept, mappings)
  ).toEqual({
    expression: 'x^2',
    xMin: -5,
    xMax: 5,
  });
});

test('T18 - Rechaza conceptos desconocidos', () => {
  expect(
    getValidatedGraph(
      { id: 'unknown', title: 'Derivada' },
      mappings
    )
  ).toBeNull();
});

test('T18 - No utiliza LaTeX como función evaluable', () => {
  expect(
    getValidatedGraph(concept)
  ).toBeNull();
});

test('T18 - Rechaza asociaciones no validadas', () => {
  expect(
    getValidatedGraph(concept, [
      { ...mappings[0], validated: false },
    ])
  ).toBeNull();
});

test('T18 - Rechaza intervalos invertidos', () => {
  expect(
    getValidatedGraph(concept, [
      { ...mappings[0], xMin: 5, xMax: -5 },
    ])
  ).toBeNull();
});

test('T18 - Rechaza límites no finitos', () => {
  expect(
    getValidatedGraph(concept, [
      { ...mappings[0], xMax: Infinity },
    ])
  ).toBeNull();
});

test('T18 - Rechaza expresiones vacías', () => {
  expect(
    getValidatedGraph(concept, [
      { ...mappings[0], expression: '' },
    ])
  ).toBeNull();
});

test('T18 - Oculta gráficas sin asociación oficial', () => {
  expect(canShowGraph(concept)).toBe(false);
});

test('T18 - Controla conceptos nulos', () => {
  expect(
    getValidatedGraph(null, mappings)
  ).toBeNull();
});
