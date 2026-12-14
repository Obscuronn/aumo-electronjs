import { TOKEN_EXPIRATION_SECONDS } from '#/features/auth/auth.constants';
import { authApi } from '#/features/auth/authApi';
import { useAppRouter } from '@/lib/router-compat';
import { useCallback, useEffect, useState } from 'react';
import { clearAccessToken, getAccessToken } from '../authStorage';

interface JwtPayload {
  exp?: number;
  iat?: number;
}

function isJwtExpired(token: string): boolean {
  try {
    const parts = token.split('.');
    if (parts.length !== 3) return true;

    const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
    const payload = JSON.parse(atob(base64)) as JwtPayload;
    const nowSeconds = Math.floor(Date.now() / 1000);

    if (typeof payload.exp === 'number') {
      const maxAllowedExp =
        typeof payload.iat === 'number'
          ? payload.iat + TOKEN_EXPIRATION_SECONDS
          : nowSeconds + TOKEN_EXPIRATION_SECONDS;

      return payload.exp <= nowSeconds || payload.exp > maxAllowedExp;
    }

    if (typeof payload.iat === 'number') {
      return payload.iat + TOKEN_EXPIRATION_SECONDS <= nowSeconds;
    }

    return false;
  } catch {
    return true;
  }
}

export function useSessionGuard() {
  const [refetchProfile] = authApi.useLazyGetProfileQuery();
  const router = useAppRouter();

  const [isAuthLoading, setIsAuthLoading] = useState(true);
  const [isAuthError, setIsAuthError] = useState(false);

  const verifySession = useCallback(async () => {
    setIsAuthLoading(true);
    try {
      const token = await getAccessToken();
      if (!token || isJwtExpired(token)) {
        await clearAccessToken();
        setIsAuthError(true);
        return;
      }

      const authResult = await refetchProfile();
      const profile = authResult.data;
      const isInvalid =
        authResult.isError || !profile || profile.success === false || !profile.data;

      if (isInvalid) {
        await clearAccessToken();
      }
      setIsAuthError(isInvalid);
    } catch {
      setIsAuthError(true);
    } finally {
      setIsAuthLoading(false);
    }
  }, [refetchProfile]);

  useEffect(() => {
    void verifySession();
  }, [verifySession]);

  useEffect(() => {
    if (!isAuthError) return;
    const timer = setTimeout(() => router.replace('/auth'), 800);
    return () => clearTimeout(timer);
  }, [isAuthError, router]);

  return { isAuthLoading, isAuthError };
}
