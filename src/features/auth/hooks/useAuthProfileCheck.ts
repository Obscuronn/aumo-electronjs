'use client';

import { useAppRouter } from '@/lib/routerCompat';
import { store } from '@/lib/store';
import { useEffect, useRef, useState } from 'react';
import { DEFAULT_REDIRECT_PATH } from '../auth.constants';
import { authApi } from '../authApi';

interface UseAuthProfileCheckParams {
  onSuccess?: () => void;
  redirectTo?: string | null;
}

export function useAuthProfileCheck({ onSuccess, redirectTo }: UseAuthProfileCheckParams): {
  isCheckingProfile: boolean;
} {
  const router = useAppRouter();
  const [isCheckingProfile, setIsCheckingProfile] = useState(false);

  const onSuccessRef = useRef(onSuccess);
  const redirectToRef = useRef(redirectTo);
  onSuccessRef.current = onSuccess;
  redirectToRef.current = redirectTo;

  useEffect(() => {
    let isMounted = true;

    async function checkAuthProfile() {
      setIsCheckingProfile(true);
      try {
        const result = await store.dispatch(
          authApi.endpoints.getProfile.initiate(undefined, {
            subscribe: false,
          })
        );

        if (isMounted && !result.isError && !result.error && result.data?.success) {
          if (onSuccessRef.current) {
            onSuccessRef.current();
          } else {
            const target = redirectToRef.current || DEFAULT_REDIRECT_PATH;
            router.replace(target);
          }
        }
      } catch {
        // Biarkan form tetap tampil jika pengecekan profil gagal
      } finally {
        if (isMounted) setIsCheckingProfile(false);
      }
    }

    void checkAuthProfile();

    return () => {
      isMounted = false;
    };
  }, [router]);

  return { isCheckingProfile };
}
