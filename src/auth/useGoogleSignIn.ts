import { useAuthOptions } from './useAuthOptions';

/** Whether this server offers sign-in with Google. */
export function useGoogleSignIn(): boolean {
  return useAuthOptions().data?.googleSignIn ?? false;
}
