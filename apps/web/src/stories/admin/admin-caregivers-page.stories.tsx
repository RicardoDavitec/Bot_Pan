import type { Meta, StoryObj } from '@storybook/react';
import { AdminCaregiversPage } from '../../pages/admin/admin-caregivers-page';
import { withAdminMasterCaregivers, withLongScrollStory } from '../../storybook/decorators';

const meta = {
  title: 'Admin/CRUD/Cuidadores',
  component: AdminCaregiversPage,
  parameters: {
    docs: {
      description: {
        component:
          'Painel CRUD de cuidadores com cadastro independente, horarios semanais e filtros compostos (fase 9.1).',
      },
    },
  },
  tags: ['autodocs'],
} satisfies Meta<typeof AdminCaregiversPage>;

export default meta;

type Story = StoryObj<typeof meta>;

export const MasterComCuidadores: Story = {
  decorators: [withAdminMasterCaregivers],
};

export const ComFiltrosCompostos: Story = {
  decorators: [withAdminMasterCaregivers],
  parameters: {
    docs: {
      description: {
        story:
          'Use os 4 campos de busca (Enter aplica), status/ordem compactos e edicao de horarios via details na tabela.',
      },
    },
  },
};

export const ListaLongaScroll: Story = {
  decorators: [withLongScrollStory('/admin/cuidadores')],
  parameters: {
    docs: {
      description: {
        story: 'Dezenas de cuidadores — validar scroll vertical e barra horizontal sticky (7.1 / 9.1).',
      },
    },
  },
};
