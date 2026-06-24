import type { Meta, StoryObj } from '@storybook/react';
import { AdminAccessPage } from '../../pages/admin/admin-access-page';
import { withAdminMasterAccess, withAdminPanic, withLongScrollStory } from '../../storybook/decorators';

const meta = {
  title: 'Admin/CRUD/Acessos',
  component: AdminAccessPage,
  parameters: {
    docs: {
      description: {
        component: 'Gestao de perfis ADMIN e ADMIN_MASTER com acoes de ativacao e ramo.',
      },
    },
  },
  tags: ['autodocs'],
} satisfies Meta<typeof AdminAccessPage>;

export default meta;

type Story = StoryObj<typeof meta>;

export const MasterPodeEditar: Story = {
  decorators: [withAdminMasterAccess],
};

export const AdminPanicoLeitura: Story = {
  decorators: [withAdminPanic],
  parameters: {
    docs: {
      description: {
        story: 'Admin sem permissao MASTER ve alerta de somente leitura.',
      },
    },
  },
};

export const ListaLongaScroll: Story = {
  decorators: [withLongScrollStory('/admin/acessos')],
};
