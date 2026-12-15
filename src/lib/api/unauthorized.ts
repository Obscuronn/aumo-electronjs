import { clearAccessToken } from '#/features/auth/AuthStorage';
import { isDesktopProtocol } from './url';

let isRedirecting = false;
let redirectResetTimer: ReturnType<typeof setTimeout> | null = null;

function resetRedirectGuard(): void {
  isRedirecting = false;
  if (redirectResetTimer !== null) {
    clearTimeout(redirectResetTimer);
    redirectResetTimer = null;
  }
}

export function handleUnauthorizedError(): void {
  void clearAccessToken();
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
