import { clearAccessToken } from '../features/auth/AuthStorage';
import { isDesktopProtocol } from './ApiConfig';

let isRedirecting = false;
let resetTimer: ReturnType<typeof setTimeout> | null = null;

function resetGuard(): void {
  isRedirecting = false;
  if (resetTimer !== null) {
    clearTimeout(resetTimer);
    resetTimer = null;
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
    resetGuard();
  };

  window.addEventListener('hashchange', settle, { once: true });
  window.addEventListener('popstate', settle, { once: true });
  resetTimer = setTimeout(settle, 1500);

  if (desktopMode) {
    window.location.hash = `#${loginUrl}`;
  } else {
    window.location.replace(loginUrl);
  }
}
