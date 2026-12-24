import { useQuery } from '@tanstack/react-query';
import { api } from '../api/client';
import { unwrap } from '../api/http';

/** What this server offers on the sign-in page; they do not change while the page is open. */
export function useAuthOptions() {
  return useQuery({
    queryKey: ['authOptions'],
    queryFn: () => unwrap(api.GET('/api/v1/auth/options')),
    staleTime: Infinity,
  });
}
