import { render, screen } from '@testing-library/react-native';

import GraphFunction from '@/modules/calculo/components/GraphFunction';
import { graphFunction } from '@/modules/calculo/services/graphEngine';

test('renderiza la grafica con su etiqueta accesible', async () => {
  const result = graphFunction('x^2', { min: -2, max: 2, samples: 5 });

  await render(<GraphFunction result={result} width={320} height={200} />);

  expect(screen.getByLabelText(/gráfica/i)).toBeTruthy();
  expect(screen.getByTestId('rama-0')).toBeTruthy();
  expect(screen.queryByTestId('asintota')).toBeNull();
});

test('anuncia la asintota cuando existe', async () => {
  const result = graphFunction('1/x', { min: -1, max: 1, samples: 5 });

  await render(<GraphFunction result={result} width={320} height={200} />);

  expect(screen.getByLabelText(/asíntota/i)).toBeTruthy();
  expect(screen.getByTestId('asintota')).toBeTruthy();
  expect(screen.getByTestId('punto-abierto')).toBeTruthy();
  expect(screen.getAllByTestId(/rama-/)).toHaveLength(result.branches.length);
});

test('muestra la leyenda de ramas y asintota', async () => {
  const result = graphFunction('1/x', { min: -1, max: 1, samples: 5 });

  await render(<GraphFunction result={result} width={320} height={200} />);

  expect(screen.getByText('Ramas de f(x)')).toBeTruthy();
  expect(screen.getByText('Asíntota vertical (no definida)')).toBeTruthy();

  // La posición de la asíntota la decide el motor; el componente la muestra tal cual.
  const [{ x: discontinuityX }] = result.discontinuities;
  expect(screen.getByText(`Asíntota: x = ${discontinuityX}`)).toBeTruthy();
  expect(screen.getByText(`x = ${discontinuityX} no pertenece`)).toBeTruthy();
});
