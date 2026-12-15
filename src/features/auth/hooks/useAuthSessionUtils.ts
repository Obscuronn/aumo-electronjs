import { ACCESS_TOKEN_KEY, DEFAULT_REDIRECT_PATH } from '../auth.constants';

interface DesktopAuthBridge {
  setToken?: (token: string) => Promise<void> | void;
}

function getDesktopAuth(): DesktopAuthBridge | undefined {
  if (typeof window === 'undefined') return undefined;
  const win = window as unknown as { desktopAuth?: DesktopAuthBridge };
  return win.desktopAuth;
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

export function setAccessToken(token?: string): boolean {
  const normalizedToken = token?.trim();
  if (!normalizedToken) {
    return false;
  }

  try {
    localStorage.setItem(ACCESS_TOKEN_KEY, normalizedToken);
  } catch {
    // Abaikan jika storage terbatas
  }

  const desktopAuth = getDesktopAuth();
  if (desktopAuth?.setToken) {
    void desktopAuth.setToken(normalizedToken);
  }

  return true;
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
