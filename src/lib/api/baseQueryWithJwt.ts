import type {
  BaseQueryFn,
  FetchArgs,
  FetchBaseQueryError,
} from '@reduxjs/toolkit/query';
import { fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import {
  buildApiV1BaseUrl,
  clearAccessToken,
  getAccessToken,
  handleUnauthorizedError,
  isAuthExemptEndpoint,
} from './index';

function normalizeUrlPath(url: string): string {
  try {
    if (url.startsWith('http://') || url.startsWith('https://')) {
      return new URL(url).pathname;
    }
  } catch {
    // Fallback ke string asli bila parsing URL gagal
  }
  return url;
}

function sanitizeToken(rawToken: unknown): string | null {
  if (typeof rawToken !== 'string') return null;
  const trimmed = rawToken.trim();
  if (!trimmed || trimmed === 'null' || trimmed === 'undefined') {
    return null;
  }
  return trimmed.startsWith('Bearer ') ? trimmed.slice(7).trim() : trimmed;
}

const rawBaseQuery = fetchBaseQuery({
  prepareHeaders: async (headers, { arg, endpoint }) => {
    const rawUrl = typeof arg === 'string' ? arg : arg.url;
    const method = (typeof arg === 'string' ? 'GET' : arg.method || 'GET').toUpperCase();
    const normalizedPath = rawUrl ? normalizeUrlPath(rawUrl) : '';

    const rawToken = await getAccessToken();
    const token = sanitizeToken(rawToken);

    const isExempt =
      !normalizedPath ||
      isAuthExemptEndpoint(normalizedPath, method) ||
      (rawUrl ? isAuthExemptEndpoint(rawUrl, method) : false);

    if (token && !isExempt) {
      headers.set('Authorization', `Bearer ${token}`);
    }

    const body = (arg as FetchArgs)?.body;
    if (body instanceof FormData || endpoint === undefined) {
      headers.delete('Content-Type');
      headers.delete('content-type');
    }

    return headers;
  },
});

export const baseQueryWithJwt: BaseQueryFn<
  string | FetchArgs,
  unknown,
  FetchBaseQueryError
> = async (args, api, extraOptions) => {
  const requestUrl = typeof args === 'string' ? args : args.url;
  const method = (typeof args === 'string' ? 'GET' : args.method || 'GET').toUpperCase();

  if (!requestUrl || !requestUrl.startsWith('/')) {
    throw new Error(
      `[RTK Query Route Error]: Route "${requestUrl}" wajib diawali dengan slash '/'.`
    );
  }

  const baseUrl = buildApiV1BaseUrl().replace(/\/+$/, '');
  const resolvedArgs: string | FetchArgs =
    typeof args === 'string'
      ? `${baseUrl}${requestUrl}`
      : { ...args, url: `${baseUrl}${requestUrl}` };

  const result = await rawBaseQuery(resolvedArgs, api, extraOptions);

  if (result.error) {
    console.warn(
      `⚠ [RTK Query ${result.error.status}]: ${method} ${requestUrl}`,
      result.error
    );
  }

  const isExempt = isAuthExemptEndpoint(requestUrl, method);
  const isMeCheck = requestUrl === '/auth/me' || requestUrl.endsWith('/auth/me');

  if (result.error?.status === 401 && !isExempt) {
    // Jika /auth/me gagal 401 saat awal masuk/redirect, jangan langsung memicu logout loop
    // bila memang belum ada token valid atau sedang dalam proses transisi login.
    const currentToken = sanitizeToken(await getAccessToken());
    if (currentToken && !isMeCheck) {
      await clearAccessToken();
      handleUnauthorizedError();
    } else if (!currentToken && !isMeCheck) {
      handleUnauthorizedError();
    }
  }

  return result;
};
