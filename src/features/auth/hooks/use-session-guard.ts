import { authApi } from '#/features/auth/authApi';
import { useAppRouter } from '@/lib/router-compat';
import { useCallback, useEffect, useState } from 'react';

const TOKEN_KEY = 'access_token';

function isJwtExpired(token: string): boolean {
  try {
    const parts = token.split('.');
    if (parts.length !== 3) return true;

    const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
    const payload = JSON.parse(atob(base64)) as { exp?: number };

    if (!payload.exp) return false;
    return payload.exp <= Math.floor(Date.now() / 1000);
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
      const token = localStorage.getItem(TOKEN_KEY);
      if (!token || isJwtExpired(token)) {
        localStorage.removeItem(TOKEN_KEY);
        setIsAuthError(true);
        return;
      }

      const authResult = await refetchProfile();
      const profile = authResult.data;
      const isInvalid =
        authResult.isError || !profile || profile.success === false || !profile.data;

      if (isInvalid) {
        localStorage.removeItem(TOKEN_KEY);
      }
      setIsAuthError(isInvalid);
    } catch {
      setIsAuthError(true);
    } finally {
      setIsAuthLoading(false);
    }
  }, [refetchProfile]);

  useEffect(() => {
    verifySession();
  }, [verifySession]);

  useEffect(() => {
    if (!isAuthError) return;
    const timer = setTimeout(() => router.replace('/auth'), 800);
    return () => clearTimeout(timer);
  }, [isAuthError, router]);

  return { isAuthLoading, isAuthError };
}
