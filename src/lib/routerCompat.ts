import { useMemo } from 'react';
import { useLocation, useNavigate } from 'react-router';

export function useSearchParams(): URLSearchParams {
  const searchStr = useLocation().search;
  return useMemo(() => new URLSearchParams(searchStr), [searchStr]);
}

export function useAppRouter() {
  const navigate = useNavigate();
  return useMemo(
    () => ({
      push: (href: string) => navigate(href),
      replace: (href: string) => navigate(href, { replace: true }),
      back: () => navigate(-1),
    }),
    [navigate]
  );
}
