import { useAuthOptions } from './useAuthOptions';

/** Whether this server offers a demo sandbox; false until the options arrive. */
export function useDemoOffered(): boolean {
  return useAuthOptions().data?.demo ?? false;
}
