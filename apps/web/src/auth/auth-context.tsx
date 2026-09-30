import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { ApiClient } from '../lib/api-client';
import type { AuthTokens, AuthUser } from './types';
import { readHttpErrorMessage } from '../lib/http-error';

type AuthContextValue = {
  user: AuthUser | null;
  accessToken: string | null;
  loading: boolean;
  apiClient: ApiClient;
  signIn: (email: string, password: string) => Promise<AuthUser>;
  signUp: (payload: Record<string, unknown>) => Promise<{ accountStatus?: string; message?: string }>;
  signOut: () => Promise<void>;
  reloadUser: () => Promise<void>;
};

export const AuthContext = createContext<AuthContextValue | null>(null);

const REFRESH_STORAGE_KEY = 'bp.refreshToken';

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [bootstrapped, setBootstrapped] = useState(false);

  const onUnauthorized = () => {
    setAccessToken(null);
    setUser(null);
    localStorage.removeItem(REFRESH_STORAGE_KEY);
  };

  const fetchMe = async (token: string) => {
    const me = await fetch('/api/auth/me', {
      headers: { Authorization: `Bearer ${token}` },
      credentials: 'include',
    });

    if (!me.ok) {
      throw new Error('Falha ao carregar usuario');
    }

    setUser((await me.json()) as AuthUser);
  };

  const refreshAccessTokenInternal = async (): Promise<string | null> => {
    const refreshToken = localStorage.getItem(REFRESH_STORAGE_KEY);
    if (!refreshToken) return null;

    try {
      const tokens = await fetch('/api/auth/refresh', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refreshToken }),
      });

      if (!tokens.ok) return null;

      const body = (await tokens.json()) as AuthTokens;
      setAccessToken(body.accessToken);
      localStorage.setItem(REFRESH_STORAGE_KEY, body.refreshToken);
      return body.accessToken;
    } catch {
      return null;
    }
  };

  const refreshAccessToken = async () => {
    const token = await refreshAccessTokenInternal();
    return Boolean(token);
  };

  const apiClient = useMemo(
    () =>
      new ApiClient({
        getAccessToken: () => accessToken,
        refreshAccessToken,
        onUnauthorized,
      }),
    [accessToken],
  );

  const signIn = async (email: string, password: string): Promise<AuthUser> => {
    setLoading(true);
    try {
      const tokens = await fetch('/api/auth/login', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      if (!tokens.ok) {
        const message = await readHttpErrorMessage(tokens, 'Falha no login');
        throw new Error(message || 'Falha no login');
      }

      const tokenData = (await tokens.json()) as AuthTokens;
      setAccessToken(tokenData.accessToken);
      localStorage.setItem(REFRESH_STORAGE_KEY, tokenData.refreshToken);

      const me = await fetch('/api/auth/me', {
        headers: { Authorization: `Bearer ${tokenData.accessToken}` },
        credentials: 'include',
      });

      if (!me.ok) {
        throw new Error('Falha ao carregar usuario');
      }

      const userData = (await me.json()) as AuthUser;
      setUser(userData);
      return userData;
    } finally {
      setLoading(false);
    }
  };

  const signUp = async (payload: Record<string, unknown>) => {
    setLoading(true);
    try {
      const response = await fetch('/api/auth/register', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const message = await readHttpErrorMessage(response, 'Falha no cadastro');
        throw new Error(message || 'Falha no cadastro');
      }
      const text = await response.text();
      return text ? (JSON.parse(text) as { accountStatus?: string; message?: string }) : {};
    } finally {
      setLoading(false);
    }
  };

  const signOut = async () => {
    try {
      if (accessToken) {
        await fetch('/api/auth/logout', {
          method: 'POST',
          headers: { Authorization: `Bearer ${accessToken}` },
          credentials: 'include',
        });
      }
    } finally {
      onUnauthorized();
    }
  };

  const reloadUser = async () => {
    if (accessToken) await fetchMe(accessToken);
  };

  useEffect(() => {
    let mounted = true;

    async function bootstrapSession() {
      const token = await refreshAccessTokenInternal();
      if (!token || !mounted) {
        if (mounted) setBootstrapped(true);
        return;
      }

      try {
        await fetchMe(token);
      } catch {
        onUnauthorized();
      } finally {
        if (mounted) setBootstrapped(true);
      }
    }

    void bootstrapSession();

    return () => {
      mounted = false;
    };
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        accessToken,
        loading: loading || !bootstrapped,
        apiClient,
        signIn,
        signUp,
        signOut,
        reloadUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth deve ser usado dentro de AuthProvider');
  return context;
}
