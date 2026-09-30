import type { AccountStatus, AuthUser, UserRole, UserService } from '../auth/types';

export const mockAdminMaster: AuthUser = {
  id: 'admin-master-1',
  name: 'Ana Master Silva',
  email: 'master@vitaguard.local',
  cpf: '11122233344',
  role: 'ADMIN_MASTER',
  accountStatus: 'ACTIVE',
  service: null,
  createdAt: '2026-01-10T10:00:00.000Z',
};

export const mockAdminPanic: AuthUser = {
  id: 'admin-panic-1',
  name: 'Bruno Admin Panico',
  email: 'panico@vitaguard.local',
  cpf: '22233344455',
  role: 'OPERADOR',
  accountStatus: 'ACTIVE',
  service: 'PANIC',
  createdAt: '2026-02-15T14:30:00.000Z',
};

export const mockPortalUser: AuthUser = {
  id: 'user-titular-1',
  name: 'Carlos Eduardo Mendes de Souza',
  email: 'carlos.mendes@email.exemplo',
  cpf: '33344455566',
  role: 'TITULAR',
  accountStatus: 'ACTIVE',
  service: 'PANIC',
  createdAt: '2026-03-01T08:00:00.000Z',
};

export type MockUser = {
  id: string;
  name: string;
  email: string;
  cpf: string;
  phone?: string;
  role: UserRole;
  accountStatus: AccountStatus;
  service?: UserService | null;
  contact?: boolean;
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
  endReason?: string | null;
  endedAt?: string | null;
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

export type MockCaregiverHealthUser = {
  id: string;
  name: string;
  email: string;
  cpf: string;
  phone?: string | null;
  service?: 'PANIC' | 'HEALTH' | 'BOTH';
  active: boolean;
};

export type MockCaregiver = {
  id: string;
  userId: string;
  name: string;
  email: string;
  cpf: string;
  phone?: string | null;
  active: boolean;
  userActive: boolean;
  accountStatus: string;
  notes?: string | null;
  healthUsers: MockCaregiverHealthUser[];
  schedules: { dayOfWeek: number; period: string; startMinutes: number; endMinutes: number }[];
  createdAt: string;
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
  gpsTrackingEnabled?: boolean;
  gpsSendIntervalSeconds?: number;
  gpsMinDistanceMeters?: number;
  gpsMaxAccuracyMeters?: number;
  gpsGeofenceRadiusMeters?: number;
  gpsStopMinDurationSeconds?: number;
  gpsStopMaxSpeedKmh?: number;
  gpsOfflineQueueMaxItems?: number;
  gpsBackgroundTrackingEnabled?: boolean;
  gpsSnapToRoadsEnabled?: boolean;
  mapsPoiBusiness?: boolean;
  mapsPoiGovernment?: boolean;
  mapsPoiMedical?: boolean;
  mapsPoiSchool?: boolean;
  mapsPoiPark?: boolean;
  mapsPoiTransit?: boolean;
  mapsTrailGapMinutes?: number;
  mapsTrailMaxPoints?: number;
  mapsTrailLimitRecentWindow?: boolean;
  mapsTrailMaxMinutes?: number;
};

export type MockAppRelease = {
  id: string;
  platform: string;
  variant: string;
  artifactKind: 'DISTRIBUTABLE' | 'STORE_ARCHIVE';
  format: string;
  storeTarget?: string | null;
  version: string;
  buildNumber: number;
  fileName: string;
  fileSize: number;
  sha256: string;
  releaseNotes?: string | null;
  storeUploadStatus?: string | null;
  audienceRoles: string[];
  audienceContacts: boolean;
  published: boolean;
  publishedAt?: string | null;
  source: string;
  createdAt: string;
};

export type MockStoreData = {
  users: MockUser[];
  pendingUsers: MockUser[];
  contactsByOwner: Record<string, MockContact[]>;
  caregivers: MockCaregiver[];
  deviceTokens: MockDeviceToken[];
  appSettings: MockAppSettings;
  appReleases: MockAppRelease[];
};

function toMockUser(user: AuthUser): MockUser {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    cpf: user.cpf,
    role: user.role,
    accountStatus: user.accountStatus ?? 'ACTIVE',
    service: user.service,
    contact: user.contact,
    active: user.accountStatus !== 'INACTIVE',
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
    role: 'TITULAR',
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
    role: 'TITULAR',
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
    role: 'CONTATO',
    contact: true,
    accountStatus: 'ACTIVE',
    active: true,
    registrationSource: 'SELF_REGISTERED',
    createdAt: '2026-04-02T16:45:00.000Z',
  };

  const pendingUser: MockUser = {
    id: 'user-pending-1',
    name: 'Fabiana Nova Cadastro',
    email: 'fabiana.nova@email.exemplo',
    cpf: '66677788899',
    phone: '16997654321',
    role: 'TITULAR',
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
        role: 'TITULAR',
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

  const weekdaySchedules = [1, 2, 3, 4, 5].flatMap((dayOfWeek) => [
    { dayOfWeek, period: 'MORNING', startMinutes: 8 * 60, endMinutes: 12 * 60 },
    { dayOfWeek, period: 'AFTERNOON', startMinutes: 13 * 60, endMinutes: 18 * 60 },
  ]);

  const caregivers: MockCaregiver[] = [
    {
      id: 'caregiver-1',
      userId: 'user-caregiver-1',
      name: 'Helena Martins Cuidadora',
      email: 'helena.cuidadora@vitaguard.local',
      cpf: '88899900011',
      phone: '16991112233',
      active: true,
      userActive: true,
      accountStatus: 'ACTIVE',
      notes: 'Plantão diurno seg–sex.',
      healthUsers: [
        {
          id: titular2.id,
          name: titular2.name,
          email: titular2.email,
          cpf: titular2.cpf,
          phone: titular2.phone,
          service: 'HEALTH',
          active: true,
        },
      ],
      schedules: weekdaySchedules,
      createdAt: '2026-05-01T09:00:00.000Z',
    },
    {
      id: 'caregiver-2',
      userId: 'user-caregiver-2',
      name: 'Igor Souza Plantonista',
      email: 'igor.plantao@vitaguard.local',
      cpf: '99900011122',
      phone: '16993334455',
      active: false,
      userActive: true,
      accountStatus: 'ACTIVE',
      healthUsers: [],
      schedules: [
        { dayOfWeek: 6, period: 'MORNING', startMinutes: 9 * 60, endMinutes: 12 * 60 },
        { dayOfWeek: 6, period: 'AFTERNOON', startMinutes: 13 * 60, endMinutes: 15 * 60 },
        { dayOfWeek: 7, period: 'MORNING', startMinutes: 9 * 60, endMinutes: 12 * 60 },
        { dayOfWeek: 7, period: 'AFTERNOON', startMinutes: 13 * 60, endMinutes: 15 * 60 },
      ],
      createdAt: '2026-05-18T14:20:00.000Z',
    },
  ];

  return {
    users: [titular1, titular2, toMockUser(mockAdminPanic), toMockUser(mockAdminMaster), contactUser],
    pendingUsers: [pendingUser],
    contactsByOwner: {
      [titular1.id]: contacts,
      [titular2.id]: [],
    },
    caregivers,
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
      gpsTrackingEnabled: true,
      gpsSendIntervalSeconds: 30,
      gpsMinDistanceMeters: 15,
      gpsMaxAccuracyMeters: 80,
      gpsGeofenceRadiusMeters: 120,
      gpsStopMinDurationSeconds: 120,
      gpsStopMaxSpeedKmh: 8,
      gpsOfflineQueueMaxItems: 200,
      gpsBackgroundTrackingEnabled: true,
      gpsSnapToRoadsEnabled: false,
      mapsTrailGapMinutes: 10,
      mapsTrailMaxPoints: 200,
      mapsTrailLimitRecentWindow: true,
      mapsTrailMaxMinutes: 120,
    },
    appReleases: createDefaultAppReleases(),
  };
}

function createDefaultAppReleases(): MockAppRelease[] {
  const now = Date.now();
  return [
    {
      id: 'release-apk-1',
      platform: 'android',
      variant: 'vitaguard',
      artifactKind: 'DISTRIBUTABLE',
      format: 'APK',
      version: '2.09',
      buildNumber: 39,
      fileName: 'bot_pan_vitaguard_v2.09_vc39_23-06-26_14-40.apk',
      fileSize: 28_400_000,
      sha256: 'a1b2c3d4e5f6789012345678901234567890abcdef1234567890abcdef123456',
      releaseNotes: 'Correcoes de push e fluxo de panico.',
      audienceRoles: [],
      audienceContacts: false,
      published: true,
      publishedAt: new Date(now - 86400000).toISOString(),
      source: 'PANEL_UPLOAD',
      createdAt: new Date(now - 86400000).toISOString(),
    },
    {
      id: 'release-apk-2',
      platform: 'android',
      variant: 'vitaguard',
      artifactKind: 'DISTRIBUTABLE',
      format: 'APK',
      version: '2.08',
      buildNumber: 35,
      fileName: 'bot_pan_vitaguard_v2.08_vc35_22-06-26_13-39.apk',
      fileSize: 27_900_000,
      sha256: 'fedcba0987654321fedcba0987654321fedcba0987654321fedcba0987654321',
      audienceRoles: ['TITULAR'],
      audienceContacts: false,
      published: false,
      source: 'PANEL_UPLOAD',
      createdAt: new Date(now - 172800000).toISOString(),
    },
    {
      id: 'release-apk-3',
      platform: 'android',
      variant: 'mainline',
      artifactKind: 'DISTRIBUTABLE',
      format: 'APK',
      version: '2.05',
      buildNumber: 17,
      fileName: 'bot_pan_mainline_v2.05_vc17_17-06-26_09-59.apk',
      fileSize: 26_500_000,
      sha256: '0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef',
      audienceRoles: ['CONTATO'],
      audienceContacts: true,
      published: true,
      publishedAt: new Date(now - 604800000).toISOString(),
      source: 'PANEL_UPLOAD',
      createdAt: new Date(now - 604800000).toISOString(),
    },
    {
      id: 'release-store-1',
      platform: 'android',
      variant: 'vitaguard',
      artifactKind: 'STORE_ARCHIVE',
      format: 'AAB',
      storeTarget: 'GOOGLE_PLAY',
      version: '2.09',
      buildNumber: 39,
      fileName: 'bot_pan_vitaguard_v2.09_vc39.aab',
      fileSize: 22_100_000,
      sha256: 'aaaabbbbccccddddeeeeffffaaaabbbbccccddddeeeeffffaaaabbbbccccdddd',
      storeUploadStatus: 'UPLOADED',
      audienceRoles: [],
      audienceContacts: false,
      published: false,
      source: 'PANEL_UPLOAD',
      createdAt: new Date(now - 43200000).toISOString(),
    },
    {
      id: 'release-store-2',
      platform: 'ios',
      variant: 'vitaguard',
      artifactKind: 'STORE_ARCHIVE',
      format: 'IPA',
      storeTarget: 'APP_STORE',
      version: '2.07',
      buildNumber: 30,
      fileName: 'bot_pan_vitaguard_v2.07_vc30.ipa',
      fileSize: 31_200_000,
      sha256: 'ffffeeeeddddccccbbbbaaaa9999888877776666555544443333222211110000',
      storeUploadStatus: 'PENDING',
      audienceRoles: [],
      audienceContacts: false,
      published: false,
      source: 'PANEL_UPLOAD',
      createdAt: new Date(now - 259200000).toISOString(),
    },
  ];
}

function createManyAppReleases(count: number): MockAppRelease[] {
  const base = createDefaultAppReleases().filter((r) => r.artifactKind === 'DISTRIBUTABLE');
  const releases = [...base];
  for (let i = base.length; i < count; i += 1) {
    const build = 40 + i;
    releases.push({
      id: `release-apk-bulk-${i}`,
      platform: 'android',
      variant: i % 3 === 0 ? 'mainline' : 'vitaguard',
      artifactKind: 'DISTRIBUTABLE',
      format: 'APK',
      version: `2.${String(Math.floor(build / 10)).padStart(2, '0')}`,
      buildNumber: build,
      fileName: `bot_pan_vitaguard_v2.${build}_vc${build}_bulk_${i}.apk`,
      fileSize: 27_000_000 + i * 120_000,
      sha256: `${String(i).padStart(64, '0')}`,
      releaseNotes: i % 4 === 0 ? 'Release de teste com notas extensas para validar quebra de linha na tabela.' : null,
      audienceRoles: i % 2 === 0 ? [] : ['TITULAR'],
      audienceContacts: false,
      published: i % 5 !== 0,
      publishedAt: i % 5 !== 0 ? new Date(Date.now() - i * 3600000).toISOString() : null,
      source: 'PANEL_UPLOAD',
      createdAt: new Date(Date.now() - i * 3600000).toISOString(),
    });
  }
  return releases;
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

/** Muitas linhas e colunas para validar scroll vertical/horizontal no Storybook. */
export function createLongScrollMockStore(): MockStoreData {
  const base = createLongDataMockStore();
  const titularId = base.users[0]?.id ?? 'user-titular-1';
  const extraUsers = Array.from({ length: 28 }, (_, index) => ({
    id: `user-scroll-${index}`,
    name: `Usuario Cadastro Scroll ${String(index + 1).padStart(2, '0')} Silva Santos Oliveira`,
    email: `usuario.scroll.${index + 1}.cadastro@instituicao.exemplo.br`,
    cpf: String(70000000000 + index),
    phone: `1699${String(100000 + index).slice(-7)}`,
    role: 'TITULAR' as const,
    accountStatus: 'ACTIVE' as const,
    active: true,
    service: index % 2 === 0 ? ('PANIC' as const) : ('HEALTH' as const),
    registrationSource: 'ASSISTED_PANEL',
    createdAt: new Date(Date.now() - index * 86400000).toISOString(),
  }));
  base.users = [...base.users, ...extraUsers];

  const extraContacts = Array.from({ length: 32 }, (_, index) => ({
    id: `contact-scroll-${index}`,
    userId: titularId,
    name: `Contato Emergencia Scroll ${String(index + 1).padStart(2, '0')} Pereira da Costa`,
    cpf: String(80000000000 + index),
    email: `contato.scroll.${index + 1}@emergencia.exemplo.br`,
    phone: `1698${String(200000 + index).slice(-7)}`,
    contactUserId: null,
    createdAt: new Date(Date.now() - index * 43200000).toISOString(),
    contactUser: null,
  }));
  base.contactsByOwner[titularId] = [...(base.contactsByOwner[titularId] ?? []), ...extraContacts];

  const extraPending = Array.from({ length: 24 }, (_, index) => ({
    id: `user-pending-scroll-${index}`,
    name: `Cadastro Pendente Scroll ${String(index + 1).padStart(2, '0')} Almeida Costa`,
    email: `pendente.scroll.${index + 1}@registro.exemplo.br`,
    cpf: String(60000000000 + index),
    phone: `1697${String(300000 + index).slice(-7)}`,
    role: 'TITULAR' as const,
    accountStatus: 'PENDING' as const,
    active: false,
    registrationSource: 'OPEN_APP',
    createdAt: new Date(Date.now() - index * 7200000).toISOString(),
  }));
  base.pendingUsers = [...base.pendingUsers, ...extraPending];

  const distributables = createManyAppReleases(28);
  const storeArchives = createDefaultAppReleases().filter((r) => r.artifactKind === 'STORE_ARCHIVE');
  base.appReleases = [...distributables, ...storeArchives];

  const extraCaregivers = Array.from({ length: 26 }, (_, index) => ({
    id: `caregiver-scroll-${index}`,
    userId: `user-caregiver-scroll-${index}`,
    name: `Cuidador Scroll ${String(index + 1).padStart(2, '0')} Oliveira Santos Pereira`,
    email: `cuidador.scroll.${index + 1}.plantao@instituicao.exemplo.br`,
    cpf: String(90000000000 + index),
    phone: `1696${String(400000 + index).slice(-7)}`,
    active: index % 4 !== 0,
    userActive: true,
    accountStatus: 'ACTIVE',
    healthUsers: [],
    schedules: [
      {
        dayOfWeek: (index % 7) + 1,
        period: 'MORNING',
        startMinutes: 8 * 60,
        endMinutes: 12 * 60,
      },
      {
        dayOfWeek: (index % 7) + 1,
        period: 'AFTERNOON',
        startMinutes: 13 * 60,
        endMinutes: 17 * 60,
      },
      {
        dayOfWeek: ((index + 3) % 7) + 1,
        period: 'MORNING',
        startMinutes: 9 * 60,
        endMinutes: 12 * 60,
      },
      {
        dayOfWeek: ((index + 3) % 7) + 1,
        period: 'EVENING',
        startMinutes: 19 * 60,
        endMinutes: 22 * 60,
      },
    ],
    createdAt: new Date(Date.now() - index * 5400000).toISOString(),
  }));
  base.caregivers = [...base.caregivers, ...extraCaregivers];

  return base;
}
