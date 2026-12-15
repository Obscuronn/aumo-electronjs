'use client';

import { store } from '@/lib/store';
import { useState } from 'react';
import { authApi } from '../authApi';
import type { AuthErrorPayload, AuthMode } from '../types/authForm.types';
import { finalizeAuthentication } from './useAuthSessionFinalizer';

interface UseGoogleAuthParams {
  mode: AuthMode;
  onSuccess?: () => void;
  redirectTo?: string | null;
}

export function useGoogleAuth({ mode, onSuccess, redirectTo }: UseGoogleAuthParams) {
  const [googleErr, setGoogleErr] = useState('');
  const [isGooglePending, setIsGooglePending] = useState(false);

  const submitGoogleToken = async (idToken: string): Promise<void> => {
    setGoogleErr('');
    setIsGooglePending(true);

    try {
      const result = await store.dispatch(
        authApi.endpoints.googleLogin.initiate({
          idToken,
          isMobileClient: false,
        })
      );

      if (result.error || !result.data?.success) {
        const errorData = result.error as AuthErrorPayload | undefined;
        setGoogleErr(errorData?.data?.message || 'Gagal verifikasi Google.');
        return;
      }

      const tokenError = await finalizeAuthentication({
        token: result.data.token,
        mode,
        missingTokenMessage: 'Login Google gagal: token autentikasi tidak diterima dari server.',
        onSuccess,
        redirectTo,
      });

      if (tokenError) {
        setGoogleErr(tokenError);
      }
    } catch {
      setGoogleErr('Gagal verifikasi Google.');
    } finally {
      setIsGooglePending(false);
    }
  };

  return {
    googleErr,
    setGoogleErr,
    isGooglePending,
    submitGoogleToken,
  };
}
