import { apiClient, setUnauthorizedHandler } from '../apiClient';
import { authService } from '../authService';
import { getUserMessage, toHttpError } from '../httpError';
import { getToken, saveToken } from '../tokenStorage';

const usuario = { id: 1, rol: 'ESTUDIANTE' };
const adapter = apiClient.defaults.adapter;

function respond(data, status = 200) {
  apiClient.defaults.adapter = jest.fn(async (config) => {
    if (status < 400) return { status, data, config };
    throw { isAxiosError: true, response: { status, data }, config };
  });
}

afterEach(() => {
  apiClient.defaults.adapter = adapter;
});

test('saves nested login token and restores both formats of the current user', async () => {
  respond({ data: { token: 'test-token', usuario } });
  await expect(authService.login('alumno1', 'test-password')).resolves.toEqual(usuario);
  expect(await getToken()).toBe('test-token');
  respond({ data: { usuario } });
  await expect(authService.restoreSession()).resolves.toEqual(usuario);
  expect(apiClient.defaults.adapter.mock.calls[0][0].headers.get('Authorization')).toBe(
    'Bearer test-token',
  );
  respond({ data: usuario });
  await expect(authService.restoreSession()).resolves.toEqual(usuario);
  await authService.logout();
  await expect(authService.restoreSession()).resolves.toBeNull();
});

test('rejects malformed login and shows the backend message for wrong credentials', async () => {
  respond({ data: { usuario } });
  await expect(authService.login('alumno1', 'bad')).rejects.toThrow(
    'Respuesta de autenticación no válida.',
  );
  respond({ message: 'Credenciales inválidas' }, 401);
  await expect(authService.login('alumno1', 'bad')).rejects.toThrow('Credenciales inválidas');
  expect(await getToken()).toBeNull();
});

test('clears expired sessions, preserves sessions on network errors and removes a registered handler', async () => {
  await saveToken('test-token');
  apiClient.defaults.adapter = async () => {
    throw { isAxiosError: true };
  };
  await expect(authService.restoreSession()).rejects.toMatchObject({ kind: 'NETWORK' });
  expect(await getToken()).toBe('test-token');
  const handler = jest.fn();
  const unsubscribe = setUnauthorizedHandler(handler);
  try {
    respond({}, 401);
    await expect(authService.getCurrentUser()).rejects.toMatchObject({ kind: 'UNAUTHORIZED' });
    expect(handler).toHaveBeenCalledTimes(1);
    unsubscribe();
    await expect(authService.restoreSession()).resolves.toBeNull();
    expect(handler).toHaveBeenCalledTimes(1);
    expect(await getToken()).toBeNull();
  } finally {
    unsubscribe();
  }
});

test.each([
  [400, 'BAD_REQUEST'],
  [401, 'UNAUTHORIZED'],
  [403, 'FORBIDDEN'],
  [404, 'NOT_FOUND'],
  [409, 'CONFLICT'],
  [500, 'SERVER'],
  [418, 'UNKNOWN'],
])('maps HTTP %i to %s and drops the request', (status, kind) => {
  const failure = toHttpError({
    response: { status, data: { message: ' texto ' } },
    config: { data: 'secret' },
  });
  expect(failure).toMatchObject({ kind, status, serverMessage: 'texto' });
  expect(failure).not.toHaveProperty('config');
});

test('maps timeouts to a readable message', () => {
  expect(getUserMessage({ isAxiosError: true, code: 'ETIMEDOUT' })).toMatch(/tardó demasiado/);
});
