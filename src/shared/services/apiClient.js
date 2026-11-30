import axios from 'axios';
import { API_BASE_URL, REQUEST_TIMEOUT_MS } from '../../config/apiConfig';
import { biologyFixtureEnabled } from '../../config/fixtureMode';
import { runBiologyFixtureRequest } from '../../modules/biologia/fixtures/biologyFixture';
import { HTTP_ERROR_KIND, toHttpError } from './httpError';
import { getToken } from './tokenStorage';

// Use the default Axios instance factory for compatibility with Metro.
// eslint-disable-next-line import/no-named-as-default-member
export const apiClient = axios.create({ baseURL: API_BASE_URL, timeout: REQUEST_TIMEOUT_MS });
let unauthorizedHandler;

apiClient.interceptors.request.use(async (config) => {
  if (config.url !== '/auth/login') {
    const token = await getToken();
    if (token) config.headers.set('Authorization', `Bearer ${token}`);
  }
  return config;
});

export function setUnauthorizedHandler(handler) {
  unauthorizedHandler = handler;
  return () => {
    if (unauthorizedHandler === handler) unauthorizedHandler = undefined;
  };
}

async function request(config, { skipUnauthorizedHandler = false } = {}) {
  if (biologyFixtureEnabled) return runBiologyFixtureRequest(config, await getToken());
  try {
    const { data: body } = await apiClient.request(config);
    return { data: body?.data, message: body?.message ?? null };
  } catch (error) {
    const failure = toHttpError(error);
    if (failure.kind === HTTP_ERROR_KIND.UNAUTHORIZED && !skipUnauthorizedHandler) {
      // A response from an old session must not log out a newer session.
      const bearer = error.config?.headers?.get?.('Authorization');
      const current = await getToken().catch(() => null);
      if (current && bearer === `Bearer ${current}`) await unauthorizedHandler?.();
    }
    throw failure;
  }
}

export const api = {
  get: (url, params, options) => request({ method: 'get', url, params }, options),
  post: (url, data, options) => request({ method: 'post', url, data }, options),
};
