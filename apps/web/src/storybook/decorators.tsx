import type { Decorator } from '@storybook/react';
import { MemoryRouter } from 'react-router-dom';
import type { AuthUser } from '../auth/types';
import { mockAdminPanic, mockAdminMaster } from './fixtures';
import { StorybookAuthProvider } from './storybook-auth-provider';

type AdminStoryOptions = {
  user?: AuthUser;
  route?: string;
};

export function withAdminCrudStory(options: AdminStoryOptions = {}): Decorator {
  const { user = mockAdminMaster, route = '/admin/usuarios' } = options;

  return (Story) => (
    <MemoryRouter initialEntries={[route]}>
      <StorybookAuthProvider user={user}>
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
