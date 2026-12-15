import type { AuthMode } from '../types/authForm.types';
import { finishAuthentication, setAccessToken } from './useAuthSessionUtils';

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

export async function finalizeAuthentication({
  token,
  mode,
  email,
  keepMe,
  missingTokenMessage,
  onSuccess,
  redirectTo,
  persistEmailPreference,
  onSuccessThrottle,
}: FinalizeAuthenticationParams): Promise<string | null> {
  if (!(await setAccessToken(token ?? undefined))) {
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
