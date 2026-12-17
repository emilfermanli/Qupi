import { usePathname, useRouter } from 'expo-router';
import { useEffect, type ReactNode } from 'react';

import { useAuth } from './AuthContext';

/** Routes reachable without a session. */
const PUBLIC_ROUTES = new Set([
  '/',
  '/sign-up',
  '/verify',
  '/forgot-password',
  '/reset-password',
]);

/**
 * Redirects based on auth state: signed-out users are sent to sign-in,
 * signed-in users skip the auth screens.
 */
export function AuthGate({ children }: { children: ReactNode }) {
  const { isAuthenticated, isRestoring } = useAuth();
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    if (isRestoring) return;
    const onPublicRoute = PUBLIC_ROUTES.has(pathname);
    if (!isAuthenticated && !onPublicRoute) {
      router.replace('/');
    } else if (isAuthenticated && pathname === '/') {
      router.replace('/home');
    }
  }, [isAuthenticated, isRestoring, pathname, router]);

  return <>{children}</>;
}
