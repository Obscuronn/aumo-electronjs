export const AUTH_TOKEN_KEY = 'access_token';
const AUTH_EXEMPT_PATHS = new Set(['/auth/login', '/auth/google-login']);

let isRedirecting = false;
let redirectResetTimer: ReturnType<typeof setTimeout> | null = null;

export function getAccessToken(): string | null {
  if (typeof window === 'undefined') return null;
  try {
    return window.localStorage.getItem(AUTH_TOKEN_KEY);
  } catch {
    return null;
  }
}

export function setAccessToken(token: string): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(AUTH_TOKEN_KEY, token);
  } catch {
    // Abaikan jika storage tidak tersedia
  }
}

export function clearAccessToken(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(AUTH_TOKEN_KEY);
  } catch {
    // Abaikan jika storage tidak tersedia
  }
}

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

export function isAuthExemptEndpoint(requestUrl: string, method = 'GET'): boolean {
  const path = normalizeRequestPath(requestUrl);
  return AUTH_EXEMPT_PATHS.has(path) && method.toUpperCase() === 'POST';
}

function resetRedirectGuard(): void {
  isRedirecting = false;
  if (redirectResetTimer !== null) {
    clearTimeout(redirectResetTimer);
    redirectResetTimer = null;
  }
}

export function handleUnauthorizedError(): void {
  clearAccessToken();
  if (typeof window === 'undefined' || isRedirecting) return;

  const desktopMode = isDesktopProtocol();
  const currentPath = desktopMode
    ? window.location.hash.replace(/^#/, '') || '/'
    : `${window.location.pathname}${window.location.search}` || '/';

  const routeOnly = currentPath.split('?')[0] || '/';
  if (routeOnly === '/' || routeOnly.startsWith('/auth')) return;

  isRedirecting = true;
  const loginUrl = `/auth/login?redirectTo=${encodeURIComponent(currentPath)}`;

  const settle = () => {
    window.removeEventListener('hashchange', settle);
    window.removeEventListener('popstate', settle);
    resetRedirectGuard();
  };

  window.addEventListener('hashchange', settle, { once: true });
  window.addEventListener('popstate', settle, { once: true });
  redirectResetTimer = setTimeout(settle, 1500);

  if (desktopMode) {
    window.location.hash = `#${loginUrl}`;
  } else {
    window.location.replace(loginUrl);
  }
}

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
