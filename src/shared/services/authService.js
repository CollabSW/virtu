import { ROLES } from '../../config/roles';
import { api } from './apiClient';
import { HttpError, HTTP_ERROR_KIND } from './httpError';
import { clearToken, getToken, saveToken } from './tokenStorage';

const unauthenticatedRequest = { skipUnauthorizedHandler: true };
const isUser = (user) => user && Object.values(ROLES).includes(user.rol);
const invalidResponse = () =>
  new HttpError({
    kind: HTTP_ERROR_KIND.UNKNOWN,
    message: 'Respuesta de autenticación no válida.',
  });

export async function login(username, password) {
  let data;
  try {
    ({ data } = await api.post('/auth/login', { username, password }, unauthenticatedRequest));
  } catch (error) {
    if ([HTTP_ERROR_KIND.UNAUTHORIZED, HTTP_ERROR_KIND.BAD_REQUEST].includes(error.kind)) {
      throw new HttpError({
        kind: error.kind,
        status: error.status,
        serverMessage: error.serverMessage || 'Usuario o contraseña incorrectos.',
      });
    }
    throw error;
  }
  if (typeof data?.token !== 'string' || !data.token.trim() || !isUser(data.usuario)) {
    throw invalidResponse();
  }
  await saveToken(data.token);
  return data.usuario;
}

export async function getCurrentUser(options) {
  const { data } = await api.get('/auth/me', undefined, options);
  const user = data?.usuario ?? data;
  if (!isUser(user)) throw invalidResponse();
  return user;
}

export async function restoreSession() {
  if (!(await getToken())) return null;
  try {
    return await getCurrentUser(unauthenticatedRequest);
  } catch (error) {
    if (error.kind !== HTTP_ERROR_KIND.UNAUTHORIZED) throw error;
    await clearToken();
    return null;
  }
}

export async function logout() {
  await clearToken();
}

export const authService = { login, getCurrentUser, restoreSession, logout };
