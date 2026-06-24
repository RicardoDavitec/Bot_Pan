import type { Decorator, Meta, StoryObj } from '@storybook/react';
import { MemoryRouter } from 'react-router-dom';
import { AdminDistributionPage } from '../../pages/admin/admin-distribution-page';
import { createLongScrollMockStore, mockAdminMaster } from '../../storybook/fixtures';
import { MockStore } from '../../storybook/mock-store';
import { StorybookAuthProvider } from '../../storybook/storybook-auth-provider';

const withLongScrollDistribution: Decorator = (Story) => (
  <MemoryRouter initialEntries={['/admin/distribuicao']}>
    <StorybookAuthProvider user={mockAdminMaster} store={new MockStore(createLongScrollMockStore())}>
      <div className="admin-shell">
        <main className="admin-main">
          <Story />
        </main>
      </div>
    </StorybookAuthProvider>
  </MemoryRouter>
);

const withDefaultDistribution: Decorator = (Story) => (
  <MemoryRouter initialEntries={['/admin/distribuicao']}>
    <StorybookAuthProvider user={mockAdminMaster}>
      <div className="admin-shell">
        <main className="admin-main">
          <Story />
        </main>
      </div>
    </StorybookAuthProvider>
  </MemoryRouter>
);

const meta = {
  title: 'Admin/Gestao/Distribuicao',
  component: AdminDistributionPage,
  parameters: {
    docs: {
      description: {
        component:
          'Centro de distribuicao: upload APK/AAB/IPA e tabelas de releases com scroll ergonomico.',
      },
    },
  },
  tags: ['autodocs'],
} satisfies Meta<typeof AdminDistributionPage>;

export default meta;

type Story = StoryObj<typeof meta>;

export const MasterComReleases: Story = {
  decorators: [withDefaultDistribution],
};

export const ListaLongaScroll: Story = {
  decorators: [withLongScrollDistribution],
  parameters: {
    docs: {
      description: {
        story: 'Dezenas de APKs mockados para validar scroll vertical e barra horizontal sticky.',
      },
    },
  },
};
