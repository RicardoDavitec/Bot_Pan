import type { Decorator, Meta, StoryObj } from '@storybook/react';
import { MemoryRouter } from 'react-router-dom';
import { AdminUsersPage } from '../../pages/admin/admin-users-page';
import { createLongDataMockStore, mockAdminMaster, mockAdminPanic } from '../../storybook/fixtures';
import { MockStore } from '../../storybook/mock-store';
import { withAdminMaster, withAdminPanic, withLongScrollStory } from '../../storybook/decorators';
import { StorybookAuthProvider } from '../../storybook/storybook-auth-provider';

const withLongUserData: Decorator = (Story) => (
  <MemoryRouter initialEntries={['/admin/usuarios']}>
    <StorybookAuthProvider user={mockAdminMaster} store={new MockStore(createLongDataMockStore())}>
      <div className="admin-shell">
        <main className="admin-main">
          <Story />
        </main>
      </div>
    </StorybookAuthProvider>
  </MemoryRouter>
);

const meta = {
  title: 'Admin/CRUD/Usuarios',
  component: AdminUsersPage,
  parameters: {
    docs: {
      description: {
        component:
          'Painel CRUD de usuarios: listagem, filtros, cadastro assistido, edicao inline e tokens de dispositivo.',
      },
    },
  },
  tags: ['autodocs'],
} satisfies Meta<typeof AdminUsersPage>;

export default meta;

type Story = StoryObj<typeof meta>;

export const MasterComDados: Story = {
  decorators: [withAdminMaster],
};

export const MasterComDadosLongos: Story = {
  decorators: [withLongUserData],
  parameters: {
    docs: {
      description: {
        story: 'Nomes, emails e tokens extensos para revisao visual (7.1.d).',
      },
    },
  },
};

export const ListaLongaScroll: Story = {
  decorators: [withLongScrollStory('/admin/usuarios')],
  parameters: {
    docs: {
      description: {
        story: 'Dezenas de usuarios — validar area de scroll e barra horizontal espelhada.',
      },
    },
  },
};

export const AdminPanicoSomenteLeituraParcial: Story = {
  decorators: [withAdminPanic],
  parameters: {
    docs: {
      description: {
        story: 'Perfil Admin Panico — validar permissoes de edicao por ramo.',
      },
    },
  },
};
