import type { AuthMode } from '../types/auth-form.types';
import { finishAuthentication, setAccessToken } from './auth-session.utils';

interface FinalizeAuthenticationParams {
  token?: string | null;
  mode: AuthMode;
  email?: string;
  keepMe?: boolean;
  missingTokenMessage: string;
  onSuccess?: () => void;
  redirectTo?: string | null;
  persistEmailPreference?: (email: string, keepMe?: boolean) => void;
  onSuccessThrottle?: () => void;
}

export function finalizeAuthentication({
  token,
  mode,
  email,
  keepMe,
  missingTokenMessage,
  onSuccess,
  redirectTo,
  persistEmailPreference,
  onSuccessThrottle,
}: FinalizeAuthenticationParams): string | null {
  if (!setAccessToken(token ?? undefined)) {
    return missingTokenMessage;
  }

  if (mode === 'login') {
    onSuccessThrottle?.();
  }

  if (email !== undefined) {
    persistEmailPreference?.(email, keepMe);
  }

  finishAuthentication(onSuccess, redirectTo);
  return null;
}
