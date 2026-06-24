import type { AuthUser } from '../auth/types';

export const mockAdminMaster: AuthUser = {
  id: 'admin-master-1',
  name: 'Ana Master Silva',
  email: 'master@vitaguard.local',
  cpf: '11122233344',
  role: 'ADMIN_MASTER',
  accountStatus: 'ACTIVE',
  active: true,
  supportOnly: false,
  service: 'PANIC',
  createdAt: '2026-01-10T10:00:00.000Z',
};

export const mockAdminPanic: AuthUser = {
  id: 'admin-panic-1',
  name: 'Bruno Admin Panico',
  email: 'panico@vitaguard.local',
  cpf: '22233344455',
  role: 'ADMIN',
  accountStatus: 'ACTIVE',
  active: true,
  supportOnly: false,
  service: 'PANIC',
  createdAt: '2026-02-15T14:30:00.000Z',
};

export type MockUser = {
  id: string;
  name: string;
  email: string;
  cpf: string;
  phone?: string;
  role: 'USER' | 'ADMIN' | 'ADMIN_MASTER';
  accountStatus: 'PENDING' | 'ACTIVE' | 'REJECTED';
  supportOnly?: boolean;
  service?: 'PANIC' | 'HEALTH';
  active: boolean;
  registrationSource?: string;
  createdAt: string;
};

export type MockContact = {
  id: string;
  userId: string;
  name: string;
  cpf: string;
  email: string;
  phone: string;
  contactUserId: string | null;
  leaveJustification?: string | null;
  leftAt?: string | null;
  createdAt: string;
  contactUser?: {
    id: string;
    name: string;
    email: string;
    cpf: string;
    role: string;
    active: boolean;
  } | null;
};

export type MockDeviceToken = {
  id: string;
  userId: string;
  token: string;
  platform?: string;
};

export type MockAppSettings = {
  deviceSigninTokenExpirationDays?: number;
  refreshTokenExpirationDays?: number;
  passwordExpirationMonths?: number;
  passwordMinLength?: number;
  panicEscalationSlaSeconds?: number;
  healthEscalationSlaSeconds?: number;
  panicPushReminderEnabled?: boolean;
  panicPushReminderIntervalSeconds?: number;
  panicPushReminderMaxCount?: number;
};

export type MockStoreData = {
  users: MockUser[];
  pendingUsers: MockUser[];
  contactsByOwner: Record<string, MockContact[]>;
  deviceTokens: MockDeviceToken[];
  appSettings: MockAppSettings;
};

function toMockUser(user: AuthUser): MockUser {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    cpf: user.cpf,
    role: user.role,
    accountStatus: user.accountStatus ?? 'ACTIVE',
    supportOnly: user.supportOnly,
    service: user.service,
    active: user.active,
    createdAt: user.createdAt ?? new Date().toISOString(),
  };
}

export function createDefaultMockStore(): MockStoreData {
  const titular1: MockUser = {
    id: 'user-titular-1',
    name: 'Carlos Eduardo Mendes de Souza',
    email: 'carlos.mendes@email.exemplo',
    cpf: '33344455566',
    phone: '16991234567',
    role: 'USER',
    accountStatus: 'ACTIVE',
    active: true,
    service: 'PANIC',
    registrationSource: 'OPEN_APP',
    createdAt: '2026-03-01T08:00:00.000Z',
  };

  const titular2: MockUser = {
    id: 'user-titular-2',
    name: 'Daniela Ferreira Costa',
    email: 'daniela.costa@email.exemplo',
    cpf: '44455566677',
    phone: '16998765432',
    role: 'USER',
    accountStatus: 'ACTIVE',
    active: true,
    service: 'HEALTH',
    registrationSource: 'ASSISTED_PANEL',
    createdAt: '2026-03-12T11:20:00.000Z',
  };

  const contactUser: MockUser = {
    id: 'user-contact-1',
    name: 'Eduardo Contato Emergencia',
    email: 'eduardo.contato@email.exemplo',
    cpf: '55566677788',
    phone: '16999887766',
    role: 'USER',
    accountStatus: 'ACTIVE',
    active: true,
    registrationSource: 'INVITED',
    createdAt: '2026-04-02T16:45:00.000Z',
  };

  const pendingUser: MockUser = {
    id: 'user-pending-1',
    name: 'Fabiana Nova Cadastro',
    email: 'fabiana.nova@email.exemplo',
    cpf: '66677788899',
    phone: '16997654321',
    role: 'USER',
    accountStatus: 'PENDING',
    active: false,
    registrationSource: 'OPEN_APP',
    createdAt: '2026-06-10T09:15:00.000Z',
  };

  const contacts: MockContact[] = [
    {
      id: 'contact-1',
      userId: titular1.id,
      name: 'Eduardo Contato Emergencia',
      cpf: contactUser.cpf,
      email: contactUser.email,
      phone: '16999887766',
      contactUserId: contactUser.id,
      createdAt: '2026-04-05T10:00:00.000Z',
      contactUser: {
        id: contactUser.id,
        name: contactUser.name,
        email: contactUser.email,
        cpf: contactUser.cpf,
        role: 'USER',
        active: true,
      },
    },
    {
      id: 'contact-2',
      userId: titular1.id,
      name: 'Gisele Parente Sem App',
      cpf: '77788899900',
      email: 'gisele.parente@email.exemplo',
      phone: '16995544332',
      contactUserId: null,
      createdAt: '2026-05-20T18:30:00.000Z',
      contactUser: null,
    },
  ];

  return {
    users: [titular1, titular2, toMockUser(mockAdminPanic), toMockUser(mockAdminMaster), contactUser],
    pendingUsers: [pendingUser],
    contactsByOwner: {
      [titular1.id]: contacts,
      [titular2.id]: [],
    },
    deviceTokens: [
      {
        id: 'token-1',
        userId: titular1.id,
        token: 'expo-push-token-caracteres-longos-exemplo-001',
        platform: 'android',
      },
      {
        id: 'token-2',
        userId: titular2.id,
        token: 'expo-push-token-caracteres-longos-exemplo-002',
        platform: 'ios',
      },
    ],
    appSettings: {
      deviceSigninTokenExpirationDays: 30,
      refreshTokenExpirationDays: 14,
      passwordExpirationMonths: 6,
      passwordMinLength: 8,
      panicEscalationSlaSeconds: 120,
      healthEscalationSlaSeconds: 180,
      panicPushReminderEnabled: true,
      panicPushReminderIntervalSeconds: 45,
      panicPushReminderMaxCount: 3,
    },
  };
}

/** Dados longos para validar layout 7.1.d no Storybook. */
export function createLongDataMockStore(): MockStoreData {
  const base = createDefaultMockStore();
  base.users = base.users.map((user, index) => {
    if (index !== 0) return user;
    return {
      ...user,
      name: 'Carlos Eduardo Mendes de Souza Almeida Prado Neto Junior',
      email: 'carlos.eduardo.mendes.de.souza.almeida.prado@correio.instituicao.exemplo',
      phone: '169912345678',
    };
  });
  base.pendingUsers = base.pendingUsers.map((user) => ({
    ...user,
    name: 'Fabiana Nova Cadastro Pereira da Silva Santos Oliveira',
    email: 'fabiana.nova.cadastro.pereira.silva@registro.municipal.exemplo',
  }));
  base.deviceTokens = base.deviceTokens.map((token, index) =>
    index === 0
      ? {
          ...token,
          token:
            'ExponentPushToken[xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx]',
        }
      : token,
  );
  return base;
}
