export const AUTH_TOKEN_KEY = 'access_token';

export interface ElectronAuthAPI {
  getToken: () => Promise<string | null>;
  setToken: (token: string) => Promise<void>;
  clearToken: () => Promise<void>;
}

declare global {
  interface Window {
    electronAuth?: ElectronAuthAPI;
  }
}

function getElectronAuth(): ElectronAuthAPI | null {
  if (typeof window === 'undefined') return null;
  const auth = window.electronAuth;
  if (
    !auth ||
    typeof auth.getToken !== 'function' ||
    typeof auth.setToken !== 'function' ||
    typeof auth.clearToken !== 'function'
  ) {
    return null;
  }
  return auth;
}

export function isElectronAuthAvailable(): boolean {
  return getElectronAuth() !== null;
}

export async function getAccessToken(): Promise<string | null> {
  const electronAuth = getElectronAuth();
  if (electronAuth) {
    try {
      return await electronAuth.getToken();
    } catch {
      return null;
    }
  }

  if (typeof window === 'undefined') return null;
  try {
    return window.localStorage.getItem(AUTH_TOKEN_KEY);
  } catch {
    return null;
  }
}

export async function setAccessToken(token: string): Promise<void> {
  const electronAuth = getElectronAuth();
  if (electronAuth) {
    await electronAuth.setToken(token);
    return;
  }

  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(AUTH_TOKEN_KEY, token);
  } catch {
    // Abaikan jika storage tidak tersedia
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
    return;
  }

  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(AUTH_TOKEN_KEY);
  } catch {
    // Abaikan jika storage tidak tersedia
  }
}
