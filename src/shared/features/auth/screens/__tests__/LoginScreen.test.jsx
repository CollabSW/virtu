import { fireEvent, screen, waitFor } from '@testing-library/react-native';
import { renderWithNavigation } from '../../../../../../test/renderWithNavigation';
import { useAuth } from '../../../../context/AuthContext';
import LoginScreen from '../LoginScreen';

jest.mock('../../../../context/AuthContext', () => ({ useAuth: jest.fn() }));

test('validates both required fields, toggles visibility, and submits once when filled', async () => {
  const login = jest.fn().mockRejectedValue(new Error('Credenciales incorrectas'));
  useAuth.mockReturnValue({ login });
  renderWithNavigation(<LoginScreen />);
  fireEvent.press(screen.getByRole('button', { name: 'Iniciar sesión' }));
  expect(screen.getByText('Ingresa tu usuario.')).toBeTruthy();
  expect(screen.getByText('Ingresa tu contraseña.')).toBeTruthy();
  expect(login).not.toHaveBeenCalled();
  fireEvent.changeText(screen.getByLabelText('Usuario'), ' alumno1 ');
  fireEvent.changeText(screen.getByLabelText('Contraseña'), 'bad');
  fireEvent.press(screen.getByRole('button', { name: 'Mostrar contraseña' }));
  expect(screen.getByLabelText('Contraseña')).toHaveProp('secureTextEntry', false);
  fireEvent.press(screen.getByRole('button', { name: 'Iniciar sesión' }));
  fireEvent.press(screen.getByRole('button', { name: 'Iniciar sesión' }));
  await waitFor(() => expect(screen.getByText('Credenciales incorrectas')).toBeTruthy());
  expect(login).toHaveBeenCalledTimes(1);
  expect(login).toHaveBeenCalledWith('alumno1', 'bad');
  expect(screen.getByLabelText('Contraseña')).toHaveProp('value', '');
});
