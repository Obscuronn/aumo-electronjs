import { getAccessToken } from './token';
import { handleUnauthorizedError } from './unauthorized';
import { buildApiV1BaseUrl, isAuthExemptEndpoint } from './url';

export async function apiRequest<T>(path: string, init: RequestInit = {}): Promise<T> {
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  const method = (init.method || 'GET').toUpperCase();
  const headers = new Headers(init.headers);
  const token = getAccessToken();

  if (token && !isAuthExemptEndpoint(normalizedPath, method)) {
    headers.set('Authorization', `Bearer ${token}`);
  }
  if (!(init.body instanceof FormData) && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  const response = await fetch(`${buildApiV1BaseUrl()}${normalizedPath}`, {
    ...init,
    method,
    headers,
  });

  if (response.status === 401 && !isAuthExemptEndpoint(normalizedPath, method)) {
    handleUnauthorizedError();
  }

  if (!response.ok) {
    throw new Error(`HTTP ${response.status} on ${method} ${normalizedPath}`);
  }

  return (await response.json()) as T;
}
