import React, { createContext, useContext, useMemo, useState } from 'react';
import { ApiClient } from '../lib/api-client';
import type { AuthTokens, AuthUser } from './types';

type AuthContextValue = {
  user: AuthUser | null;
  accessToken: string | null;
  loading: boolean;
  apiClient: ApiClient;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (payload: Record<string, unknown>) => Promise<void>;
  signOut: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

const REFRESH_STORAGE_KEY = 'bp.refreshToken';

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const onUnauthorized = () => {
    setAccessToken(null);
    setUser(null);
    localStorage.removeItem(REFRESH_STORAGE_KEY);
  };

  const refreshAccessToken = async () => {
    const refreshToken = localStorage.getItem(REFRESH_STORAGE_KEY);
    if (!refreshToken) return false;

    try {
      const tokens = await fetch('/api/auth/refresh', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refreshToken }),
      });

      if (!tokens.ok) return false;

      const body = (await tokens.json()) as AuthTokens;
      setAccessToken(body.accessToken);
      localStorage.setItem(REFRESH_STORAGE_KEY, body.refreshToken);
      return true;
    } catch {
      return false;
    }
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

  const signIn = async (email: string, password: string) => {
    setLoading(true);
    try {
      const tokens = await fetch('/api/auth/login', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      if (!tokens.ok) {
        const message = await tokens.text();
        throw new Error(message || 'Falha no login');
      }

      const tokenData = (await tokens.json()) as AuthTokens;
      setAccessToken(tokenData.accessToken);
      localStorage.setItem(REFRESH_STORAGE_KEY, tokenData.refreshToken);

      const me = await fetch('/api/auth/me', {
        headers: { Authorization: `Bearer ${tokenData.accessToken}` },
      });
      if (!me.ok) throw new Error('Falha ao carregar usuario');
      setUser((await me.json()) as AuthUser);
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
        const message = await response.text();
        throw new Error(message || 'Falha no cadastro');
      }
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

  return (
    <AuthContext.Provider
      value={{
        user,
        accessToken,
        loading,
        apiClient,
        signIn,
        signUp,
        signOut,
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
