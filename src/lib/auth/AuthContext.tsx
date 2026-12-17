import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';

import { ApiError, api, setOnSessionExpired } from '../api/client';
import { mapUser } from '../api/mappers';
import type { User } from '../api/types';
import { clearTokens, getTokens, saveTokens } from './tokenStorage';

/** Extract access/refresh tokens from an auth response, tolerating shape drift. */
function extractTokens(data: any): { accessToken?: string; refreshToken?: string } {
  const t = data?.tokens ?? data ?? {};
  return {
    accessToken: t.accessToken ?? t.token ?? t.access_token,
    refreshToken: t.refreshToken ?? t.refresh_token,
  };
}

type AuthState = {
  /** undefined = still restoring session from SecureStore */
  user: User | null | undefined;
  isAuthenticated: boolean;
  isRestoring: boolean;
  signIn: (identifier: string, password: string) => Promise<void>;
  signUp: (payload: SignUpPayload) => Promise<void>;
  signOut: () => Promise<void>;
  setUser: (user: User) => void;
};

export type SignUpPayload = {
  name: string;
  phone: string;
  email?: string;
  password: string;
  /** 'player' by default — venue-owner onboarding is out of scope for this app. */
  userType?: 'player' | 'venue_owner' | 'both';
};

const AuthContext = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUserState] = useState<User | null | undefined>(undefined);

  // Restore session on cold start: token present -> fetch /me.
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const tokens = await getTokens();
        if (!tokens) {
          if (!cancelled) setUserState(null);
          return;
        }
        const me = await api.get<any>('/users/me');
        if (!cancelled) setUserState(mapUser(me?.user ?? me));
      } catch {
        if (!cancelled) setUserState(null);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  // Refresh failure anywhere in the app -> drop to signed-out state.
  useEffect(() => {
    setOnSessionExpired(() => setUserState(null));
    return () => setOnSessionExpired(null);
  }, []);

  const applyAuth = useCallback(async (raw: any) => {
    // Client already unwraps the `{ data, meta }` envelope; tolerate both here.
    const data = raw?.data ?? raw;
    const { accessToken, refreshToken } = extractTokens(data);
    if (!accessToken) {
      throw new ApiError(
        0,
        `Auth response had no access token (keys: ${Object.keys(data ?? {}).join(', ')}).`,
        'NO_TOKEN',
        raw,
      );
    }
    await saveTokens({ accessToken, refreshToken });

    const rawUser = data?.user;
    if (rawUser) {
      setUserState(mapUser(rawUser));
    } else {
      const me = await api.get<any>('/users/me');
      setUserState(mapUser(me?.user ?? me));
    }
  }, []);

  const signIn = useCallback(
    async (identifier: string, password: string) => {
      const res = await api.post<any>(
        '/auth/login',
        { identifier, password },
        { anonymous: true },
      );
      await applyAuth(res);
    },
    [applyAuth],
  );

  const signUp = useCallback(
    async (payload: SignUpPayload) => {
      // Map to the backend contract: fullName, userType, acceptedTerms.
      const body = {
        fullName: payload.name,
        phone: payload.phone,
        email: payload.email,
        password: payload.password,
        userType: payload.userType ?? 'player',
        acceptedTerms: true,
      };
      const res = await api.post<any>('/auth/register', body, { anonymous: true });
      await applyAuth(res);
    },
    [applyAuth],
  );

  const signOut = useCallback(async () => {
    try {
      const tokens = await getTokens();
      // Backend revokes the session by refresh token.
      await api.post('/auth/logout', { refreshToken: tokens?.refreshToken });
    } catch {
      // best effort — clear local session regardless
    }
    await clearTokens();
    setUserState(null);
  }, []);

  const value = useMemo<AuthState>(
    () => ({
      user,
      isAuthenticated: !!user,
      isRestoring: user === undefined,
      signIn,
      signUp,
      signOut,
      setUser: setUserState,
    }),
    [user, signIn, signUp, signOut],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthState {
  const ctx = useContext(AuthContext);


  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
