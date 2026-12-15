export const AUTH_TOKEN_KEY = 'access_token';

export interface ElectronAuthAPI {
  getToken: () => Promise<string | null>;
  setToken: (token: string) => Promise<void>;
  clearToken: () => Promise<void>;
}

declare global {
  interface Window {
    electronAuth?: ElectronAuthAPI;
    desktopAuth?: ElectronAuthAPI;
  }
}

function getElectronAuth(): ElectronAuthAPI | null {
  if (typeof window === 'undefined') return null;

  // Mendukung window.electronAuth maupun window.desktopAuth agar aman jika preload memakai salah satunya
  const candidates = [window.electronAuth, window.desktopAuth];
  const auth = candidates.find(
    (item): item is ElectronAuthAPI =>
      Boolean(item) &&
      typeof item?.getToken === 'function' &&
      typeof item?.setToken === 'function' &&
      typeof item?.clearToken === 'function'
  );

  return auth ?? null;
}

export function isElectronAuthAvailable(): boolean {
  return getElectronAuth() !== null;
}

function normalizeToken(token: string | null | undefined): string | null {
  if (typeof token !== 'string') return null;
  const trimmed = token.trim();
  return trimmed.length > 0 ? trimmed : null;
}

export async function getAccessToken(): Promise<string | null> {
  const electronAuth = getElectronAuth();
  if (electronAuth) {
    try {
      const token = await electronAuth.getToken();
      return normalizeToken(token);
    } catch {
      return null;
    }
  }

  if (typeof window === 'undefined') return null;
  try {
    return normalizeToken(window.localStorage.getItem(AUTH_TOKEN_KEY));
  } catch {
    return null;
  }
}

export async function setAccessToken(token: string | null | undefined): Promise<boolean> {
  const normalized = normalizeToken(token);
  if (!normalized) {
    return false;
  }

  const electronAuth = getElectronAuth();
  if (electronAuth) {
    try {
      await electronAuth.setToken(normalized);
      return true;
    } catch {
      return false;
    }
  }

  if (typeof window === 'undefined') return false;
  try {
    window.localStorage.setItem(AUTH_TOKEN_KEY, normalized);
    return true;
  } catch {
    return false;
  }
}

export async function clearAccessToken(): Promise<void> {
  const electronAuth = getElectronAuth();
  if (electronAuth) {
    try {
      await electronAuth.clearToken();
    } catch {
      // Abaikan jika gagal menghapus token di main process
    }
  }

  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(AUTH_TOKEN_KEY);
  } catch {
    // Abaikan jika storage tidak tersedia
  }
}
