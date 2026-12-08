import { fireEvent, render, screen } from '@testing-library/react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import AuthNavigator from '@/navigation/AuthNavigator';
import AppNavigator from '@/navigation/AppNavigator';
import { useAuth } from '@/shared/context/AuthContext';

jest.mock('@/shared/context/AuthContext', () => ({ useAuth: jest.fn() }));
jest.mock('expo-router', () => {
  const React = require('react');
  const { View } = require('react-native');
  const Stack = ({ children }) => React.createElement(React.Fragment, null, children);
  Stack.Screen = ({ name }) => <View testID={`route-${name}`} />;
  Stack.Protected = ({ guard, children }) => guard ? <>{children}</> : null;
  return {
    Stack,
    useFocusEffect: callback => React.useEffect(callback, [callback]),
  };
});

function page() {
  return <SafeAreaProvider initialMetrics={{ frame: { x: 0, y: 0, width: 360, height: 800 },
    insets: { top: 0, left: 0, right: 0, bottom: 0 } }}><AuthNavigator /></SafeAreaProvider>;
}

test.each(['ESTUDIANTE', 'DOCENTE'])('opens the correct home for %s without fetching the subject catalog', async rol => {
  const request = jest.fn().mockResolvedValue(rol === 'ESTUDIANTE' ? { slug: 'calculo', unidades: [] } : []);
  useAuth.mockReturnValue({ user: { rol, nombreCompleto: 'Prueba' }, request, logout: jest.fn() });
  await render(page());
  expect(await screen.findByText(rol === 'ESTUDIANTE' ? 'Inicio de Cálculo' : 'Panel docente')).toBeTruthy();
  expect(screen.getAllByRole('button', { name: 'Cerrar sesión' })).toHaveLength(1);
  expect(request).toHaveBeenCalledWith(rol === 'ESTUDIANTE' ? '/contenidos/calculo' : '/docente/cursos');
  expect(request).not.toHaveBeenCalledWith('/contenidos');
  expect(screen.queryByText('Elige una materia')).toBeNull();
  expect(screen.queryByText('Volver a materias')).toBeNull();
});

test('student logout is available only at Home and returns to login after the session clears', async () => {
  const content = { slug: 'calculo', unidades: [] };
  const auth = {
    user: { rol: 'ESTUDIANTE', nombreCompleto: 'Prueba' },
    request: jest.fn(path => Promise.resolve(path === '/glosarios/calculo' ? [] : content)),
    login: jest.fn(),
    logout: jest.fn(async () => { auth.user = null; }),
    restoring: false,
    restoreError: '',
    notice: '',
  };
  useAuth.mockImplementation(() => auth);
  const view = await render(page());
  expect(await screen.findByText('Inicio de Cálculo')).toBeTruthy();
  expect(screen.getAllByRole('button', { name: 'Cerrar sesión' })).toHaveLength(1);

  await fireEvent.press(screen.getByRole('button', { name: 'Glosario de Cálculo' }));
  expect(await screen.findByRole('button', { name: 'Volver a Cálculo' })).toBeTruthy();
  expect(screen.queryByRole('button', { name: 'Cerrar sesión' })).toBeNull();
  await fireEvent.press(screen.getByRole('button', { name: 'Volver a Cálculo' }));

  await fireEvent.press(screen.getByRole('button', { name: 'Mi progreso' }));
  expect(await screen.findByText('Mi progreso en Cálculo')).toBeTruthy();
  expect(screen.queryByRole('button', { name: 'Cerrar sesión' })).toBeNull();
  await fireEvent.press(screen.getByRole('button', { name: 'Volver al inicio' }));

  await fireEvent.press(await screen.findByRole('button', { name: 'Cerrar sesión' }));
  expect(auth.logout).toHaveBeenCalledTimes(1);
  view.rerender(page());
  expect(await screen.findByText('Bienvenido a Virtu')).toBeTruthy();
  expect(screen.queryByRole('button', { name: 'Cerrar sesión' })).toBeNull();
});

test('protected route history is removed when the authenticated user logs out', async () => {
  useAuth.mockReturnValue({ user: { rol: 'ESTUDIANTE', nombreCompleto: 'Prueba' } });
  const navigator = await render(<AppNavigator />);
  expect(navigator.getByTestId('route-index')).toBeTruthy();
  expect(navigator.getByTestId('route-calculo')).toBeTruthy();
  expect(navigator.getByTestId('route-calculo/leccion/[id]')).toBeTruthy();
  expect(navigator.getByTestId('route-glosario')).toBeTruthy();
  expect(navigator.getByTestId('route-pruebas')).toBeTruthy();

  useAuth.mockReturnValue({ user: null });
  await navigator.rerender(<AppNavigator />);
  expect(navigator.getByTestId('route-index')).toBeTruthy();
  expect(navigator.queryByTestId('route-calculo')).toBeNull();
  expect(navigator.queryByTestId('route-calculo/leccion/[id]')).toBeNull();
  expect(navigator.queryByTestId('route-glosario')).toBeNull();
  expect(navigator.queryByTestId('route-pruebas')).toBeNull();
});
