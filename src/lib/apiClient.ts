import type { BaseQueryFn, FetchArgs, FetchBaseQueryError } from '@reduxjs/toolkit/query';
import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

export const AUTH_TOKEN_KEY = 'access_token';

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

export function getBackendTarget(): string {
  // Jika berjalan di browser (HTTP/HTTPS), gunakan relative path ""
  // agar otomatis memakai origin domain aktif dan diteruskan reverse proxy.
  if (
    typeof window !== 'undefined' &&
    (window.location.protocol === 'http:' || window.location.protocol === 'https:')
  ) {
    return '';
  }

  // Fallback khusus desktop app (file:// / Electron) atau SSR
  const target =
    import.meta.env.VITE_BACKEND_URL ||
    import.meta.env.VITE_WEB_API_URL ||
    import.meta.env.VITE_INTERNAL_API_URL ||
    'http://127.0.0.1:5000';

  return target.replace(/\/+$/, '');
}

function buildApiV1BaseUrl(): string {
  const origin = getBackendTarget();
  return origin ? `${origin}/api/v1` : '/api/v1';
}

export const API_BASE_URL = getBackendTarget();
export const getApiBaseUrl = getBackendTarget;

let isRedirecting = false;

const AUTH_EXEMPT_PATHS = new Set(['/auth/login', '/auth/google-login']);

function normalizeRequestPath(requestUrl: string): string {
  const withoutQuery = requestUrl.split('?')[0]?.split('#')[0] || '';
  return withoutQuery.replace(/^\/api\/v1(?=\/|$)/, '') || '/';
}

function isAuthExemptEndpoint(requestUrl: string, method: string): boolean {
  const normalizedPath = normalizeRequestPath(requestUrl);
  if (!AUTH_EXEMPT_PATHS.has(normalizedPath)) {
    return false;
  }
  return method.toUpperCase() === 'POST';
}

const baseQueryWithJwt: BaseQueryFn<string | FetchArgs, unknown, FetchBaseQueryError> = async (
  args,
  api,
  extraOptions
) => {
  const requestUrl = typeof args === 'string' ? args : args.url;
  const method = typeof args === 'string' ? 'GET' : args.method || 'GET';

  if (!requestUrl || !requestUrl.startsWith('/')) {
    throw new Error(
      `[RTK Query Route Error]: Route "${requestUrl}" wajib diawali dengan slash '/'.`
    );
  }

  const dynamicBaseQuery = fetchBaseQuery({
    baseUrl: buildApiV1BaseUrl(),
    prepareHeaders: (headers, { arg }) => {
      const token = getAccessToken();
      if (token && !isAuthExemptEndpoint(requestUrl, method)) {
        headers.set('Authorization', `Bearer ${token}`);
      }

      const body = (arg as FetchArgs)?.body;
      if (body instanceof FormData) {
        headers.delete('Content-Type');
        headers.delete('content-type');
      }

      return headers;
    },
  });

  const result = await dynamicBaseQuery(args, api, extraOptions);

  if (result.error) {
    console.warn(`⚠ [RTK Query ${result.error.status}]: ${method} ${requestUrl}`, result.error);
  }

  if (result.error?.status === 401 && !isAuthExemptEndpoint(requestUrl, method)) {
    clearAccessToken();

    if (typeof window !== 'undefined' && !isRedirecting) {
      const isFileProtocol = window.location.protocol === 'file:';
      const currentPath = isFileProtocol
        ? window.location.hash.replace(/^#/, '') || '/'
        : window.location.pathname;

      const isPublicPath = currentPath === '/' || currentPath.startsWith('/auth');

      if (!isPublicPath) {
        isRedirecting = true;
        const loginUrl = `/auth/login?redirectTo=${encodeURIComponent(currentPath)}`;

        if (isFileProtocol) {
          window.location.hash = `#${loginUrl}`;
        } else {
          window.location.replace(loginUrl);
        }

        setTimeout(() => {
          isRedirecting = false;
        }, 1500);
      }
    }
  }

  return result;
};

export const baseApi = createApi({
  reducerPath: 'api',
  baseQuery: baseQueryWithJwt,
  refetchOnFocus: false,
  refetchOnReconnect: false,
  refetchOnMountOrArgChange: false,
  keepUnusedDataFor: 300,
  tagTypes: [
    'AumoBackend',
    'Auth',
    'ChartOfAccounts',
    'Journals',
    'JournalEntry',
    'Periods',
    'Dashboard',
    'Reports',
    'Settings',
    'Notifications',
    'Summary',
    'FinancialStatements',
    'GeneralLedgers',
    'Worksheet',
    'MarketData',
    'Health',
  ],
  endpoints: () => ({}),
});
