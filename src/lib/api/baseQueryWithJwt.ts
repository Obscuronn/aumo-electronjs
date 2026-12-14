import type { BaseQueryFn, FetchArgs, FetchBaseQueryError } from '@reduxjs/toolkit/query';
import { fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import {
  buildApiV1BaseUrl,
  clearAccessToken,
  getAccessToken,
  handleUnauthorizedError,
  isAuthExemptEndpoint,
} from '../apiClient';

const rawBaseQuery = fetchBaseQuery({
  prepareHeaders: async (headers, { arg, endpoint }) => {
    const rawUrl = typeof arg === 'string' ? arg : arg.url;
    const method = typeof arg === 'string' ? 'GET' : arg.method || 'GET';
    const token = await getAccessToken();

    if (token && rawUrl && !isAuthExemptEndpoint(rawUrl, method)) {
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
  const method = typeof args === 'string' ? 'GET' : args.method || 'GET';

  if (!requestUrl || !requestUrl.startsWith('/')) {
    throw new Error(
      `[RTK Query Route Error]: Route "${requestUrl}" wajib diawali dengan slash '/'.`
    );
  }

  const baseUrl = buildApiV1BaseUrl();
  const resolvedArgs: string | FetchArgs =
    typeof args === 'string' ? `${baseUrl}${args}` : { ...args, url: `${baseUrl}${args.url}` };

  const result = await rawBaseQuery(resolvedArgs, api, extraOptions);

  if (result.error) {
    console.warn(`⚠ [RTK Query ${result.error.status}]: ${method} ${requestUrl}`, result.error);
  }

  if (result.error?.status === 401 && !isAuthExemptEndpoint(requestUrl, method)) {
    await clearAccessToken();
    handleUnauthorizedError();
  }

  return result;
};
