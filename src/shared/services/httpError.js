export const HTTP_ERROR_KIND = Object.freeze({
  NETWORK: 'NETWORK',
  TIMEOUT: 'TIMEOUT',
  BAD_REQUEST: 'BAD_REQUEST',
  UNAUTHORIZED: 'UNAUTHORIZED',
  FORBIDDEN: 'FORBIDDEN',
  NOT_FOUND: 'NOT_FOUND',
  CONFLICT: 'CONFLICT',
  SERVER: 'SERVER',
  UNKNOWN: 'UNKNOWN',
});

const kindsByStatus = {
  400: HTTP_ERROR_KIND.BAD_REQUEST,
  401: HTTP_ERROR_KIND.UNAUTHORIZED,
  403: HTTP_ERROR_KIND.FORBIDDEN,
  404: HTTP_ERROR_KIND.NOT_FOUND,
  409: HTTP_ERROR_KIND.CONFLICT,
};

export class HttpError extends Error {
  constructor({ kind, status = null, serverMessage = null, message }) {
    super(message ?? serverMessage ?? 'Ocurrió un error inesperado.');
    this.name = 'HttpError';
    this.kind = kind;
    this.status = status;
    this.serverMessage = serverMessage;
  }
}

export function toHttpError(error) {
  if (error instanceof HttpError) return error;
  const status = error?.response?.status ?? null;
  const message = error?.response?.data?.message;
  let kind = kindsByStatus[status] ?? HTTP_ERROR_KIND.UNKNOWN;
  if (status >= 500) kind = HTTP_ERROR_KIND.SERVER;
  if (!status && error?.isAxiosError) {
    kind = ['ECONNABORTED', 'ETIMEDOUT'].includes(error.code)
      ? HTTP_ERROR_KIND.TIMEOUT
      : HTTP_ERROR_KIND.NETWORK;
  }
  return new HttpError({
    kind,
    status,
    serverMessage: typeof message === 'string' ? message.trim() || null : null,
  });
}

export function getUserMessage(error, fallback) {
  const { kind, serverMessage } = toHttpError(error);
  switch (kind) {
    case HTTP_ERROR_KIND.NETWORK:
      return 'No hay conexión con el servidor. Revisa tu internet e inténtalo de nuevo.';
    case HTTP_ERROR_KIND.TIMEOUT:
      return 'El servidor tardó demasiado en responder. Inténtalo de nuevo.';
    case HTTP_ERROR_KIND.UNAUTHORIZED:
      return serverMessage || 'Tu sesión expiró. Inicia sesión nuevamente.';
    case HTTP_ERROR_KIND.FORBIDDEN:
      return serverMessage || 'No tienes permisos para ver este contenido.';
    case HTTP_ERROR_KIND.NOT_FOUND:
      return serverMessage || 'No encontramos lo que buscabas.';
    case HTTP_ERROR_KIND.BAD_REQUEST:
    case HTTP_ERROR_KIND.CONFLICT:
      return serverMessage || fallback || 'No se pudo completar la acción.';
    case HTTP_ERROR_KIND.SERVER:
      return 'El servidor tuvo un problema. Inténtalo más tarde.';
    default:
      return fallback || 'Ocurrió un error inesperado.';
  }
}
