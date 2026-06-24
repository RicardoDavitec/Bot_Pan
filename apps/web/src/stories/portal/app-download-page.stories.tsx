import type { Decorator, Meta, StoryObj } from '@storybook/react';
import { MemoryRouter } from 'react-router-dom';
import { AppDownloadPage } from '../../pages/portal/app-download-page';
import { createLongScrollMockStore, mockPortalUser } from '../../storybook/fixtures';
import { MockStore } from '../../storybook/mock-store';
import { StorybookAuthProvider } from '../../storybook/storybook-auth-provider';

const withPortalUser: Decorator = (Story) => (
  <MemoryRouter initialEntries={['/portal/app']}>
    <StorybookAuthProvider user={mockPortalUser}>
      <div className="admin-shell portal-shell">
        <main className="admin-main">
          <Story />
        </main>
      </div>
    </StorybookAuthProvider>
  </MemoryRouter>
);

const withManyVersions: Decorator = (Story) => (
  <MemoryRouter initialEntries={['/portal/app']}>
    <StorybookAuthProvider user={mockPortalUser} store={new MockStore(createLongScrollMockStore())}>
      <div className="admin-shell portal-shell">
        <main className="admin-main">
          <Story />
        </main>
      </div>
    </StorybookAuthProvider>
  </MemoryRouter>
);

const meta = {
  title: 'Portal/DownloadApp',
  component: AppDownloadPage,
  parameters: {
    docs: {
      description: {
        component: 'Portal de download do APK publicado para titulares e contatos (textos em PT-BR).',
      },
    },
  },
  tags: ['autodocs'],
} satisfies Meta<typeof AppDownloadPage>;

export default meta;

type Story = StoryObj<typeof meta>;

export const VersaoRecomendada: Story = {
  decorators: [withPortalUser],
};

export const VariasVersoesScroll: Story = {
  decorators: [withManyVersions],
  parameters: {
    docs: {
      description: {
        story: 'Várias versões publicadas — tabela "Outras versões" com scroll ergonômico.',
      },
    },
  },
};
