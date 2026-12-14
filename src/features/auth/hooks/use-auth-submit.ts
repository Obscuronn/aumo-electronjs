'use client';

import { store } from '@/lib/store';
import { useState } from 'react';
import { ACCESS_TOKEN_KEY } from '../auth.constants';
import { authApi } from '../authApi';
import type { AuthMode } from '../types/auth-form.types';
import type { AuthFormData } from '../types/types';
import { resolveLoginErrorMessage } from './auth-error.utils';
import { finalizeAuthentication } from './auth-session-finalizer';
import { useGoogleAuth } from './use-google-auth';
import { lockedMessage, useLoginThrottle } from './use-login-throttle';

interface UseAuthSubmitParams {
  mode: AuthMode;
  onSuccess?: () => void;
  redirectTo?: string | null;
  persistEmailPreference: (email: string, keepMe?: boolean) => void;
}

function clearAccessToken(): void {
  localStorage.removeItem(ACCESS_TOKEN_KEY);
}

export function useAuthSubmit({
  mode,
  onSuccess,
  redirectTo,
  persistEmailPreference,
}: UseAuthSubmitParams) {
  const [credentialsErr, setCredentialsErr] = useState('');
  const [isCredentialsPending, setIsCredentialsPending] = useState(false);
  const [isLogoutPending, setIsLogoutPending] = useState(false);
  const throttle = useLoginThrottle();

  const { googleErr, setGoogleErr, isGooglePending, submitGoogleToken } = useGoogleAuth({
    mode,
    onSuccess,
    redirectTo,
  });

  const apiErr = credentialsErr || googleErr;
  const isPending = isCredentialsPending || isGooglePending || isLogoutPending;

  const setApiErr = (message: string) => {
    setCredentialsErr(message);
    setGoogleErr(message);
  };

  const submitCredentials = async (values: AuthFormData): Promise<void> => {
    if (mode === 'login' && throttle.isLocked) {
      setCredentialsErr(lockedMessage(throttle.remainingSeconds));
      return;
    }

    setCredentialsErr('');
    setGoogleErr('');
    setIsCredentialsPending(true);

    try {
      const result = await store.dispatch(
        authApi.endpoints.login.initiate({
          email: values.email,
          password: values.password,
          rememberMe: values.keepMe ?? false,
          isMobileClient: false,
        })
      );

      if (result.error || !result.data?.success) {
        setCredentialsErr(resolveLoginErrorMessage(result.error, mode, throttle));
        return;
      }

      const tokenError = finalizeAuthentication({
        token: result.data.token,
        mode,
        email: values.email,
        keepMe: values.keepMe,
        missingTokenMessage: 'Login gagal: token autentikasi tidak diterima dari server.',
        onSuccess,
        redirectTo,
        persistEmailPreference,
        onSuccessThrottle: throttle.registerSuccess,
      });

      if (tokenError) {
        setCredentialsErr(tokenError);
      }
    } catch {
      setCredentialsErr('Terjadi kesalahan sistem saat mencoba masuk.');
    } finally {
      setIsCredentialsPending(false);
    }
  };

  const logout = async (): Promise<void> => {
    setApiErr('');
    setIsLogoutPending(true);

    try {
      await store.dispatch(authApi.endpoints.logout.initiate());
    } catch {
      // Tetap lanjutkan pembersihan token lokal agar sesi di client tidak menggantung
    } finally {
      clearAccessToken();
      setIsLogoutPending(false);
    }
  };

  return {
    apiErr,
    setApiErr,
    isPending,
    throttle,
    submitCredentials,
    submitGoogleToken,
    logout,
  };
}
