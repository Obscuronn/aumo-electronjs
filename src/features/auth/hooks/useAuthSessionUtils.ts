import { setAccessToken as persistAccessToken } from '../AuthStorage';
import { DEFAULT_REDIRECT_PATH } from '../auth.constants';

export async function setAccessToken(token?: string): Promise<boolean> {
  return persistAccessToken(token);
}

export function normalizeRedirectTarget(redirectTo?: string | null): string {
  const raw = redirectTo?.trim();
  if (!raw) return DEFAULT_REDIRECT_PATH;

  if (raw.startsWith('#/')) {
    return raw.slice(1);
  }

  if (raw.startsWith('/')) {
    return raw;
  }

  return `/${raw}`;
}

export function finishAuthentication(onSuccess?: () => void, redirectTo?: string | null): void {
  if (onSuccess) {
    onSuccess();
    return;
  }

  const normalizedTarget = normalizeRedirectTarget(redirectTo);

  if (typeof window === 'undefined') return;

  const isHashMode =
    window.location.protocol === 'app:' ||
    window.location.protocol === 'file:' ||
    window.location.hash.startsWith('#');

  if (isHashMode) {
    const cleanHash = normalizedTarget.startsWith('/')
      ? `#${normalizedTarget}`
      : `#/${normalizedTarget}`;

    if (window.location.hash !== cleanHash) {
      window.location.hash = cleanHash;
    } else {
      window.dispatchEvent(new HashChangeEvent('hashchange'));
    }
    return;
  }

  window.location.replace(normalizedTarget);
}
