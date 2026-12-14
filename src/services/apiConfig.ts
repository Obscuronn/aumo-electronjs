const AUTH_EXEMPT_PATHS = new Set(['/auth/login', '/auth/google-login']);

export function isDesktopProtocol(protocol?: string): boolean {
  const current = protocol ?? (typeof window !== 'undefined' ? window.location.protocol : '');
  return current === 'file:' || current === 'app:';
}

export function getBackendTarget(): string {
  if (
    typeof window !== 'undefined' &&
    (window.location.protocol === 'http:' || window.location.protocol === 'https:')
  ) {
    return '';
  }

  const target =
    import.meta.env.VITE_BACKEND_URL ||
    import.meta.env.VITE_WEB_API_URL ||
    import.meta.env.VITE_INTERNAL_API_URL ||
    'http://127.0.0.1:5000';

  return target.replace(/\/+$/, '');
}

export function buildApiV1BaseUrl(): string {
  const origin = getBackendTarget();
  return origin ? `${origin}/api/v1` : '/api/v1';
}

export const API_BASE_URL = getBackendTarget();
export const getApiBaseUrl = getBackendTarget;

export function normalizeRequestPath(requestUrl: string): string {
  const cleanUrl = requestUrl.split('?')[0]?.split('#')[0] || '';
  return cleanUrl.replace(/^\/api\/v1(?=\/|$)/, '') || '/';
}

export function isAuthExemptEndpoint(requestUrl: string, method: string): boolean {
  const path = normalizeRequestPath(requestUrl);
  return AUTH_EXEMPT_PATHS.has(path) && method.toUpperCase() === 'POST';
}
