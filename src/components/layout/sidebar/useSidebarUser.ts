import { useGetProfileQuery, useLogoutMutation } from '#/features/auth/authApi';
import { getAccessToken } from '#/features/auth/AuthStorage';
import { baseApi } from '#/lib/api/baseApi';
import { store } from '@/lib/store';
import * as React from 'react';

export type SidebarUserProfile = {
  fullName?: string;
  userName?: string;
  email?: string;
  avatarUrl?: string;
};

export function useSidebarUser() {
  const [isMounted, setIsMounted] = React.useState(false);
  const [hasToken, setHasToken] = React.useState(false);

  React.useEffect(() => {
    setIsMounted(true);
    setHasToken(Boolean(getAccessToken()));
  }, []);

  const {
    data: profileResponse,
    isLoading: isUserLoading,
    isFetching: isUserFetching,
  } = useGetProfileQuery(undefined, {
    skip: !isMounted || !hasToken,
  });

  const [logout] = useLogoutMutation();

  const rawProfile =
    (profileResponse as { data?: SidebarUserProfile } | undefined)?.data ?? profileResponse;
  const user = hasToken ? (rawProfile as SidebarUserProfile | undefined) : undefined;

  const handleSignOut = React.useCallback(async () => {
    try {
      await logout(undefined).unwrap();
    } catch (e) {
      console.error(e);
    } finally {
      setHasToken(false);
      store.dispatch(baseApi.util.resetApiState());
      document.cookie = 'AumoFinance.Session=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;';
      window.location.replace('/');
    }
  }, [logout]);

  return {
    user,
    hasToken,
    isLoading: !isMounted || (hasToken && (isUserLoading || isUserFetching)),
    handleSignOut,
  };
}
