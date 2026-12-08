import { fireEvent, render, screen } from '@testing-library/react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import AuthNavigator from '@/navigation/AuthNavigator';
import { API_BASE_URL } from '@/config/apiConfig';

jest.mock('@/shared/context/AuthContext', () => ({
  useAuth: () => ({ user: null, restoring: false, restoreError: '', notice: '' }),
}));

const originalFetch = global.fetch;
afterEach(() => { global.fetch = originalFetch; });

test('validates the course, handles duplicate usernames and returns to login after registration', async () => {
  global.fetch = jest.fn()
    .mockResolvedValueOnce({ ok: false, status: 409, json: async () => ({ message: 'El nombre de usuario ya está en uso' }) })
    .mockResolvedValueOnce({ ok: true, status: 201, json: async () => ({ status: 'success', data: {} }) });
  await render(
    <SafeAreaProvider initialMetrics={{
      frame: { x: 0, y: 0, width: 360, height: 800 },
      insets: { top: 0, right: 0, bottom: 0, left: 0 },
    }}>
      <AuthNavigator />
    </SafeAreaProvider>,
  );

  await fireEvent.press(screen.getByRole('button', { name: 'Crear cuenta' }));
  expect(screen.getByText('Crear cuenta de estudiante')).toBeTruthy();
  expect(screen.getByText('Pide a tu colegio los ID numéricos de colegio y curso.')).toBeTruthy();
  expect(screen.getByPlaceholderText('Ej. Sofía Morales Ruiz')).toBeTruthy();
  expect(screen.getByPlaceholderText('usuario.virtu')).toBeTruthy();
  expect(screen.getAllByPlaceholderText('ID numérico')).toHaveLength(2);
  expect(screen.queryByText(/materias/i)).toBeNull();
  expect(screen.getByLabelText('Contraseña').props.secureTextEntry).toBe(true);
  await fireEvent.press(screen.getByRole('button', { name: 'Mostrar contraseña' }));
  expect(screen.getByLabelText('Contraseña').props.secureTextEntry).toBe(false);
  await fireEvent.press(screen.getByRole('button', { name: 'Ocultar contraseña' }));
  expect(screen.getByLabelText('Contraseña').props.secureTextEntry).toBe(true);

  await fireEvent.changeText(screen.getByLabelText('Nombre completo'), 'Nombre de prueba');
  await fireEvent.changeText(screen.getByLabelText('Usuario'), 'usuario_prueba');
  await fireEvent.changeText(screen.getByLabelText('Contraseña'), 'test-only-password');
  await fireEvent.changeText(screen.getByLabelText('ID de colegio'), '12');
  await fireEvent.press(screen.getByRole('button', { name: 'Registrarme' }));
  expect(screen.getByText('Verifica tu código de ID')).toBeTruthy();
  expect(global.fetch).not.toHaveBeenCalled();

  await fireEvent.changeText(screen.getByLabelText('ID de curso'), '3.5');
  await fireEvent.press(screen.getByRole('button', { name: 'Registrarme' }));
  expect(screen.getByText('Verifica tu código de ID')).toBeTruthy();
  expect(global.fetch).not.toHaveBeenCalled();

  await fireEvent.changeText(screen.getByLabelText('ID de curso'), '35');
  await fireEvent.press(screen.getByRole('button', { name: 'Registrarme' }));
  expect(await screen.findByText('El nombre de usuario ya está en uso')).toBeTruthy();
  const [[url, { method, body }]] = global.fetch.mock.calls;
  expect(url).toBe(API_BASE_URL + '/auth/register');
  expect(method).toBe('POST');
  expect(JSON.parse(body)).toEqual({
    rol: 'ESTUDIANTE', nombreCompleto: 'Nombre de prueba', username: 'usuario_prueba',
    password: 'test-only-password', colegioId: 12, cursoId: 35,
  });

  await fireEvent.changeText(screen.getByLabelText('Usuario'), 'usuario_nuevo');
  await fireEvent.press(screen.getByRole('button', { name: 'Registrarme' }));
  expect(await screen.findByText('Cuenta creada. Ya puedes iniciar sesión.')).toBeTruthy();
  expect(screen.getByLabelText('Usuario').props.value).toBe('usuario_nuevo');
  expect(screen.getByLabelText('Contraseña').props.value).toBe('');
});

test('allows returning to login from registration header or secondary button', async () => {
  await render(
    <SafeAreaProvider initialMetrics={{
      frame: { x: 0, y: 0, width: 360, height: 800 },
      insets: { top: 0, right: 0, bottom: 0, left: 0 },
    }}>
      <AuthNavigator />
    </SafeAreaProvider>,
  );

  await fireEvent.press(screen.getByRole('button', { name: 'Crear cuenta' }));
  expect(screen.getByText('Crear cuenta de estudiante')).toBeTruthy();
  await fireEvent.press(screen.getByRole('button', { name: 'Volver' }));
  expect(screen.getByText('Bienvenido a Virtu')).toBeTruthy();

  await fireEvent.press(screen.getByRole('button', { name: 'Crear cuenta' }));
  await fireEvent.press(screen.getByRole('button', { name: 'Volver a iniciar sesión' }));
  expect(screen.getByText('Bienvenido a Virtu')).toBeTruthy();
});

test('maps an invalid course response to the exact verification message', async () => {
  global.fetch = jest.fn().mockResolvedValue({
    ok: false,
    status: 422,
    json: async () => ({ message: 'El curso no existe' }),
  });
  await render(
    <SafeAreaProvider initialMetrics={{
      frame: { x: 0, y: 0, width: 360, height: 800 },
      insets: { top: 0, right: 0, bottom: 0, left: 0 },
    }}>
      <AuthNavigator />
    </SafeAreaProvider>,
  );
  await fireEvent.press(screen.getByRole('button', { name: 'Crear cuenta' }));
  await fireEvent.changeText(screen.getByLabelText('Nombre completo'), 'Nombre de prueba');
  await fireEvent.changeText(screen.getByLabelText('Usuario'), 'usuario_prueba');
  await fireEvent.changeText(screen.getByLabelText('Contraseña'), 'test-only-password');
  await fireEvent.changeText(screen.getByLabelText('ID de colegio'), '12');
  await fireEvent.changeText(screen.getByLabelText('ID de curso'), '35');
  await fireEvent.press(screen.getByRole('button', { name: 'Registrarme' }));

  expect(await screen.findByText('Verifica tu código de ID')).toBeTruthy();
  expect(screen.getByLabelText('Nombre completo').props.value).toBe('Nombre de prueba');
  expect(screen.getByLabelText('ID de curso').props.value).toBe('35');
});

test('preserves the form and succeeds when the user corrects a locally invalid course ID', async () => {
  global.fetch = jest.fn().mockResolvedValue({
    ok: true,
    status: 201,
    json: async () => ({ status: 'success', data: {} }),
  });
  await render(
    <SafeAreaProvider initialMetrics={{
      frame: { x: 0, y: 0, width: 360, height: 800 },
      insets: { top: 0, right: 0, bottom: 0, left: 0 },
    }}>
      <AuthNavigator />
    </SafeAreaProvider>,
  );
  await fireEvent.press(screen.getByRole('button', { name: 'Crear cuenta' }));
  await fireEvent.changeText(screen.getByLabelText('Nombre completo'), 'Nombre de prueba');
  await fireEvent.changeText(screen.getByLabelText('Usuario'), 'usuario_prueba');
  await fireEvent.changeText(screen.getByLabelText('Contraseña'), 'test-only-password');
  await fireEvent.changeText(screen.getByLabelText('ID de colegio'), '12');
  await fireEvent.changeText(screen.getByLabelText('ID de curso'), '3.5');
  await fireEvent.press(screen.getByRole('button', { name: 'Registrarme' }));
  expect(screen.getByText('Verifica tu código de ID')).toBeTruthy();
  expect(global.fetch).not.toHaveBeenCalled();

  await fireEvent.changeText(screen.getByLabelText('ID de curso'), '35');
  await fireEvent.press(screen.getByRole('button', { name: 'Registrarme' }));

  expect(await screen.findByText('Cuenta creada. Ya puedes iniciar sesión.')).toBeTruthy();
  expect(screen.getByLabelText('Usuario').props.value).toBe('usuario_prueba');
  expect(global.fetch).toHaveBeenCalledTimes(1);
});

test('shows a connectivity message on network failure and a separate message on server failure', async () => {
  global.fetch = jest.fn().mockRejectedValue(new Error('Network request failed'));
  await render(
    <SafeAreaProvider initialMetrics={{
      frame: { x: 0, y: 0, width: 360, height: 800 },
      insets: { top: 0, right: 0, bottom: 0, left: 0 },
    }}>
      <AuthNavigator />
    </SafeAreaProvider>,
  );
  await fireEvent.press(screen.getByRole('button', { name: 'Crear cuenta' }));
  await fireEvent.changeText(screen.getByLabelText('Nombre completo'), 'Nombre de prueba');
  await fireEvent.changeText(screen.getByLabelText('Usuario'), 'usuario_prueba');
  await fireEvent.changeText(screen.getByLabelText('Contraseña'), 'test-only-password');
  await fireEvent.changeText(screen.getByLabelText('ID de colegio'), '12');
  await fireEvent.changeText(screen.getByLabelText('ID de curso'), '35');
  await fireEvent.press(screen.getByRole('button', { name: 'Registrarme' }));

  const connectivityMessage = 'No pudimos conectarnos al servidor. Revisa tu conexión a internet e intenta nuevamente.';
  expect(await screen.findByText(connectivityMessage)).toBeTruthy();
  expect(screen.queryByText('Verifica tu código de ID')).toBeNull();

  global.fetch = jest.fn().mockResolvedValue({
    ok: false,
    status: 503,
    json: async () => ({ message: 'Service unavailable' }),
  });
  await fireEvent.press(screen.getByRole('button', { name: 'Registrarme' }));
  expect(await screen.findByText('El servicio está fallando temporalmente. Inténtalo de nuevo más tarde.')).toBeTruthy();
});
