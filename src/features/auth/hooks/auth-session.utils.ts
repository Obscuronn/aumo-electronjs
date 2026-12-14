import { ACCESS_TOKEN_KEY, DEFAULT_REDIRECT_PATH } from '../auth.constants';

export function setAccessToken(token?: string): boolean {
  const normalizedToken = token?.trim();
  if (!normalizedToken) {
    return false;
  }

  localStorage.setItem(ACCESS_TOKEN_KEY, normalizedToken);
  return true;
}

export function finishAuthentication(onSuccess?: () => void, redirectTo?: string | null): void {
  if (onSuccess) {
    onSuccess();
    return;
  }

  const target = redirectTo || DEFAULT_REDIRECT_PATH;
  window.location.replace(target);
}
