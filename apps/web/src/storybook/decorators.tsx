import type { Decorator } from '@storybook/react';
import { MemoryRouter } from 'react-router-dom';
import type { AuthUser } from '../auth/types';
import { createLongScrollMockStore, mockAdminPanic, mockAdminMaster, mockPortalUser } from './fixtures';
import { MockStore } from './mock-store';
import { StorybookAuthProvider } from './storybook-auth-provider';

type AdminStoryOptions = {
  user?: AuthUser;
  route?: string;
  store?: MockStore;
};

export function withAdminCrudStory(options: AdminStoryOptions = {}): Decorator {
  const { user = mockAdminMaster, route = '/admin/usuarios', store } = options;

  return (Story) => (
    <MemoryRouter initialEntries={[route]}>
      <StorybookAuthProvider user={user} store={store}>
        <div className="admin-shell">
          <main className="admin-main">
            <Story />
          </main>
        </div>
      </StorybookAuthProvider>
    </MemoryRouter>
  );
}

export const withAdminMaster = withAdminCrudStory();

export const withAdminPanic = withAdminCrudStory({ user: mockAdminPanic });

export const withAdminMasterContacts = withAdminCrudStory({ route: '/admin/contatos' });

export const withAdminMasterAccess = withAdminCrudStory({ route: '/admin/acessos' });

export const withAdminMasterConfig = withAdminCrudStory({ route: '/admin/config' });

export const withAdminMasterPending = withAdminCrudStory({ route: '/admin/usuarios-pendentes' });

export const withAdminMasterDistribution = withAdminCrudStory({ route: '/admin/distribuicao' });

export const withAdminMasterCaregivers = withAdminCrudStory({ route: '/admin/cuidadores' });

export function withPortalDownloadStory(): Decorator {
  return withAdminCrudStory({ user: mockPortalUser, route: '/portal/app' });
}

export function withLongScrollStory(route = '/admin/usuarios'): Decorator {
  return withAdminCrudStory({
    route,
    store: new MockStore(createLongScrollMockStore()),
  });
}
