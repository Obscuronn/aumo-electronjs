import { RATE_LIMIT_LOCK_SECONDS } from '../auth.constants';
import type { AuthErrorPayload, AuthMode } from '../types/auth-form.types';
import { lockedMessage } from './use-login-throttle';

interface ThrottleController {
  attemptsLeft: number;
  lockNow: () => void;
  registerFailure: (lockoutEnd?: string) => void;
}

export function resolveLoginErrorMessage(
  error: unknown,
  mode: AuthMode,
  throttle: ThrottleController
): string {
  const errorData = error as AuthErrorPayload | undefined;
  const status = errorData?.status;

  let message =
    errorData?.data?.message ||
    errorData?.data?.title ||
    (status === 'FETCH_ERROR'
      ? 'Gagal terhubung ke server backend.'
      : 'Email atau password salah.');

  if (mode !== 'login') {
    return message;
  }

  if (status === 429) {
    throttle.lockNow();
    return lockedMessage(RATE_LIMIT_LOCK_SECONDS);
  }

  if (status !== 'FETCH_ERROR') {
    const nextAttempts = throttle.attemptsLeft - 1;
    throttle.registerFailure(errorData?.data?.lockoutEnd);
    message =
      nextAttempts > 0
        ? `${message} Sisa percobaan: ${nextAttempts}.`
        : `Terlalu banyak percobaan gagal. Silakan istirahat dulu selama ${RATE_LIMIT_LOCK_SECONDS} detik.`;
  }

  return message;
}
