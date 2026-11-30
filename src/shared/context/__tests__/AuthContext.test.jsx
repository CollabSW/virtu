import { act, renderHook, waitFor } from '@testing-library/react-native';
import { authService } from '../../services/authService';
import { setUnauthorizedHandler } from '../../services/apiClient';
import { AuthProvider, useAuth } from '../AuthContext';

jest.mock('../../services/authService', () => ({
  authService: { restoreSession: jest.fn(), login: jest.fn(), logout: jest.fn() },
}));
jest.mock('../../services/apiClient', () => ({ setUnauthorizedHandler: jest.fn(() => jest.fn()) }));

const usuario = { id: 1, rol: 'ESTUDIANTE' };

test('allows startup retry after a temporary failure and clears a session on logout failure', async () => {
  const startupError = new Error('Sin conexión');
  authService.restoreSession.mockRejectedValueOnce(startupError).mockResolvedValueOnce(usuario);
  authService.logout.mockRejectedValueOnce(new Error('No pudimos borrar la sesión'));
  const { result } = renderHook(useAuth, { wrapper: AuthProvider });
  await waitFor(() => expect(result.current.errorSesion).toBe(startupError));
  await act(() => result.current.reintentarSesion());
  expect(result.current).toMatchObject({ usuario, estaAutenticado: true, rol: 'ESTUDIANTE' });
  await act(async () => {
    await expect(result.current.logout()).rejects.toThrow('No pudimos borrar');
  });
  expect(result.current.estaAutenticado).toBe(false);
});

test('sets the user on login, then returns to sign-in if the session expires', async () => {
  authService.restoreSession.mockResolvedValueOnce(null);
  authService.login.mockResolvedValueOnce(usuario);
  authService.logout.mockResolvedValueOnce(undefined);
  const { result } = renderHook(useAuth, { wrapper: AuthProvider });
  await waitFor(() => expect(result.current.cargandoSesion).toBe(false));
  await act(() => result.current.login('alumno1', 'test-password'));
  expect(result.current.rol).toBe('ESTUDIANTE');
  await act(() => setUnauthorizedHandler.mock.calls[0][0]());
  expect(result.current.usuario).toBeNull();
});
