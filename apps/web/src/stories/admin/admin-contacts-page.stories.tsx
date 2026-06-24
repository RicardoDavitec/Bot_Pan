import type { Meta, StoryObj } from '@storybook/react';
import { AdminContactsPage } from '../../pages/admin/admin-contacts-page';
import { withAdminMasterContacts, withLongScrollStory } from '../../storybook/decorators';

const meta = {
  title: 'Admin/CRUD/Contatos',
  component: AdminContactsPage,
  parameters: {
    docs: {
      description: {
        component:
          'Painel CRUD de contatos de emergencia por titular. Email e telefone sao obrigatorios no convite/cadastro.',
      },
    },
  },
  tags: ['autodocs'],
} satisfies Meta<typeof AdminContactsPage>;

export default meta;

type Story = StoryObj<typeof meta>;

export const MasterComTitularesEContatos: Story = {
  decorators: [withAdminMasterContacts],
};

export const ComFiltrosCompostos: Story = {
  decorators: [withAdminMasterContacts],
  parameters: {
    docs: {
      description: {
        story:
          'Selecione um titular, use os 4 campos de busca (Enter aplica), vínculo/ordem compactos e usuario vinculado com busca dinamica.',
      },
    },
  },
};

export const ListaLongaScroll: Story = {
  decorators: [withLongScrollStory('/admin/contatos')],
  parameters: {
    docs: {
      description: {
        story: 'Titular com dezenas de contatos — validar scroll vertical e barra horizontal sticky (7.1.d).',
      },
    },
  },
};
