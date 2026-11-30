import { screen } from '@testing-library/react-native';
import { renderWithNavigation } from '../../../test/renderWithNavigation';
import { useAuth } from '../../shared/context/AuthContext';
import RootNavigator from '../RootNavigator';

jest.mock('../../shared/context/AuthContext', () => ({ useAuth: jest.fn() }));
jest.mock('@expo/vector-icons/Ionicons', () => () => null);

test.each([
  [{ cargandoSesion: true }, 'Preparando tu sesión...'],
  [{ estaAutenticado: false }, 'Bienvenido a Virtu'],
  [{ estaAutenticado: true, rol: 'DOCENTE', usuario: { rol: 'DOCENTE' } }, 'Solo lectura'],
  [{ estaAutenticado: true, rol: 'ESTUDIANTE', usuario: { rol: 'ESTUDIANTE' } }, 'Inicio'],
])('renders the appropriate root flow', (auth, title) => {
  useAuth.mockReturnValue(auth);
  renderWithNavigation(<RootNavigator />);
  expect(screen.getAllByText(title).length).toBeGreaterThan(0);
});
