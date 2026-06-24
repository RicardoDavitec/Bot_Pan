import type { Meta, StoryObj } from '@storybook/react';
import { AdminConfigPage } from '../../pages/admin/admin-config-page';
import { withAdminMasterConfig } from '../../storybook/decorators';

const meta = {
  title: 'Admin/CRUD/Configuracoes',
  component: AdminConfigPage,
  parameters: {
    docs: {
      description: {
        component: 'Parametros tecnicos do sistema e preferencias locais de alarme.',
      },
    },
  },
  tags: ['autodocs'],
} satisfies Meta<typeof AdminConfigPage>;

export default meta;

type Story = StoryObj<typeof meta>;

export const MasterComSettings: Story = {
  decorators: [withAdminMasterConfig],
};
