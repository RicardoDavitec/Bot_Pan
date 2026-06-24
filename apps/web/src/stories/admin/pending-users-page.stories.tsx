import type { Meta, StoryObj } from '@storybook/react';
import { PendingUsersPage } from '../../pages/admin/pending-users-page';
import { withAdminMasterPending } from '../../storybook/decorators';

const meta = {
  title: 'Admin/CRUD/UsuariosPendentes',
  component: PendingUsersPage,
  parameters: {
    docs: {
      description: {
        component: 'Aprovacao ou rejeicao de cadastros com status PENDING.',
      },
    },
  },
  tags: ['autodocs'],
} satisfies Meta<typeof PendingUsersPage>;

export default meta;

type Story = StoryObj<typeof meta>;

export const MasterComPendentes: Story = {
  decorators: [withAdminMasterPending],
};
