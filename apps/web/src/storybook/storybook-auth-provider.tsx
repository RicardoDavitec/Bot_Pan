import React, { useEffect, useMemo } from 'react';
import { AuthContext } from '../auth/auth-context';
import type { AuthUser } from '../auth/types';
import { createDefaultMockStore } from './fixtures';
import { MockStore } from './mock-store';
import { installStorybookFetch, StorybookApiClient } from './storybook-api-client';

type StorybookAuthProviderProps = {
  children: React.ReactNode;
  user?: AuthUser;
  store?: MockStore;
};

export function StorybookAuthProvider({
  children,
  user,
  store: externalStore,
}: StorybookAuthProviderProps) {
  const store = useMemo(() => externalStore ?? new MockStore(createDefaultMockStore()), [externalStore]);
  const apiClient = useMemo(() => new StorybookApiClient(store), [store]);
  const authUser = user ?? {
    id: 'admin-master-1',
    name: 'Ana Master Silva',
    email: 'master@vitaguard.local',
    cpf: '11122233344',
    role: 'ADMIN_MASTER' as const,
    accountStatus: 'ACTIVE' as const,
    active: true,
  };

  useEffect(() => installStorybookFetch(store), [store]);

  return (
    <AuthContext.Provider
      value={{
        user: authUser,
        accessToken: 'storybook-access-token',
        loading: false,
        apiClient,
        signIn: async () => authUser,
        signUp: async () => ({}),
        signOut: async () => {},
        reloadUser: async () => {},
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
