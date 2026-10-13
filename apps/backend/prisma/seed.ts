import { PrismaClient, type UserRole, type UserService } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

function getEnv(name: string, defaultValue?: string): string {
  const value = process.env[name]?.trim();
  if (value && value.length > 0) return value;
  if (typeof defaultValue === 'string') return defaultValue;
  throw new Error(`Variavel obrigatoria ausente: ${name}`);
}

function parseBoolean(value: string | undefined, defaultValue: boolean): boolean {
  if (typeof value !== 'string') return defaultValue;
  return value.trim().toLowerCase() === 'true';
}

async function seedDefaultMaster() {
  const adminEmail = getEnv('SEED_DEFAULT_ADMIN_EMAIL', 'admin@admin.admin');
  const adminName = (process.env.SEED_DEFAULT_ADMIN_NAME ?? 'Administrador Master Bot_Pan').trim();
  const adminCpf = (process.env.SEED_DEFAULT_ADMIN_CPF ?? '00000000000').trim();
  const adminActive = parseBoolean(process.env.SEED_DEFAULT_ADMIN_ACTIVE, true);

  const providedHash = process.env.SEED_DEFAULT_ADMIN_PASSWORD_HASH?.trim() || undefined;
  const providedPassword = process.env.SEED_DEFAULT_ADMIN_PASSWORD?.trim() || undefined;
  const explicitHash =
    providedHash ?? (providedPassword ? await bcrypt.hash(providedPassword, 10) : undefined);

  const data = {
    name: adminName,
    role: 'ADMIN_MASTER' as const,
    service: null,
    contact: false,
    accountStatus: adminActive ? ('ACTIVE' as const) : ('INACTIVE' as const),
  };

  const existing =
    (await prisma.user.findUnique({ where: { email: adminEmail } })) ??
    (await prisma.user.findUnique({ where: { cpf: adminCpf } }));
  if (existing) {
    // Senha do master existente só muda se informada no .env.
    await prisma.user.update({
      where: { id: existing.id },
      data: { ...data, email: adminEmail, ...(explicitHash ? { passwordHash: explicitHash } : {}) },
    });
  } else {
    await prisma.user.create({
      data: {
        ...data,
        passwordHash: explicitHash ?? (await bcrypt.hash('admin', 10)),
        email: adminEmail,
        cpf: adminCpf,
        mustChangePassword: true,
        registrationSource: 'ASSISTED_PANEL',
      },
    });
  }

  console.log(`Seed concluido: usuario padrao ${adminEmail} criado/atualizado (ADMIN_MASTER).`);
}

async function seedServiceClient() {
  const samuClientId = process.env.SERVICE_CLIENT_SAMU_OPERACIONAL_ID?.trim();
  const samuClientSecret = process.env.SERVICE_CLIENT_SAMU_OPERACIONAL_SECRET?.trim();
  if (!samuClientId || !samuClientSecret) return;

  const scopesRaw = process.env.SERVICE_CLIENT_SAMU_OPERACIONAL_SCOPES?.trim();
  const scopes = scopesRaw
    ? scopesRaw.split(',').map((s) => s.trim()).filter(Boolean)
    : ['events:read', 'stations:read', 'events:ack'];
  const secretHash = await bcrypt.hash(samuClientSecret, 10);
  await prisma.serviceClient.upsert({
    where: { clientId: samuClientId },
    create: { clientId: samuClientId, secretHash, scopes, active: true },
    update: { secretHash, scopes, active: true },
  });
  console.log(`Seed concluido: cliente M2M ${samuClientId} criado/atualizado.`);
}

type TestProfile = {
  key: string;
  name: string;
  role: UserRole;
  service: UserService | null;
  contact: boolean;
  sigsMatricula?: string;
};

const TEST_DOMAIN = 'bot-pan.teste';

/** Perfis e combinações do roteiro PF7 (anexo PF0). */
const TEST_PROFILES: TestProfile[] = [
  { key: 'titular.panico', name: 'Titular Panico', role: 'TITULAR', service: 'PANIC', contact: false },
  { key: 'titular.saude', name: 'Titular Saude', role: 'TITULAR', service: 'HEALTH', contact: false, sigsMatricula: '900001' },
  { key: 'titular.ambos', name: 'Titular Ambos', role: 'TITULAR', service: 'BOTH', contact: true, sigsMatricula: '900002' },
  { key: 'contato', name: 'Contato Apoio', role: 'CONTATO', service: null, contact: true },
  { key: 'contato.pendente', name: 'Contato Pendente', role: 'CONTATO', service: null, contact: true },
  { key: 'cuidador', name: 'Cuidador Teste', role: 'CUIDADOR', service: null, contact: true },
  { key: 'operador.panico', name: 'Operador Panico', role: 'OPERADOR', service: 'PANIC', contact: false },
  { key: 'operador.saude', name: 'Operador Saude', role: 'OPERADOR', service: 'HEALTH', contact: false },
  { key: 'operador.ambos', name: 'Operador Ambos', role: 'OPERADOR', service: 'BOTH', contact: false },
  { key: 'master', name: 'Master Teste', role: 'ADMIN_MASTER', service: null, contact: false },
  // S0.P3 (SUG-034): nomes reais para o aceite da busca por similaridade ("jose silva" -> "José da Silva").
  { key: 'contato.jose', name: 'José da Silva', role: 'CONTATO', service: null, contact: true },
  { key: 'titular.joseneto', name: 'José Silva Neto', role: 'TITULAR', service: 'PANIC', contact: false },
];

async function seedTestProfiles() {
  if (!parseBoolean(process.env.SEED_TEST_PROFILES, false)) return;
  const password = process.env.SEED_DEFAULT_PASSWORD?.trim();
  if (!password) {
    console.warn('SEED_TEST_PROFILES=true sem SEED_DEFAULT_PASSWORD: perfis de teste ignorados.');
    return;
  }
  const passwordHash = await bcrypt.hash(password, 10);

  const ids = new Map<string, string>();
  for (const [index, p] of TEST_PROFILES.entries()) {
    const seq = String(index + 1).padStart(2, '0');
    const email = `${p.key}@${TEST_DOMAIN}`;
    const data = {
      name: p.name,
      passwordHash,
      passwordChangedAt: new Date(),
      role: p.role,
      service: p.service,
      contact: p.contact,
      accountStatus: 'ACTIVE' as const,
      registrationSource: 'ASSISTED_PANEL' as const,
      mustChangePassword: false,
      phone: `169900000${seq}`,
      city: 'Franca',
      state: 'SP',
      sigsMatricula: p.sigsMatricula ?? null,
    };
    const cpf = `900000000${seq}`;
    // Upsert manual: se o e-mail nao existe mas o CPF sim (residuo de teste manual na base
    // descartavel), adota a linha existente — preserva o id e os vinculos ja criados no UAT.
    const byEmail = await prisma.user.findUnique({ where: { email } });
    const byCpf = byEmail ? null : await prisma.user.findUnique({ where: { cpf } });
    if (byCpf) {
      console.warn(`[seed] cpf ${cpf} em uso por ${byCpf.email}: adotando como ${email}`);
    }
    const user = byEmail
      ? await prisma.user.update({ where: { id: byEmail.id }, data })
      : byCpf
        ? await prisma.user.update({ where: { id: byCpf.id }, data: { ...data, email } })
        : await prisma.user.create({ data: { ...data, email, cpf } });
    ids.set(p.key, user.id);
    if (p.role === 'CUIDADOR') {
      await prisma.caregiverProfile.upsert({ where: { userId: user.id }, create: { userId: user.id }, update: {} });
    }
  }
  const id = (key: string) => ids.get(key)!;

  await prisma.emergencyContact.deleteMany({ where: { userId: { in: [...ids.values()] } } });
  await prisma.contactInvite.deleteMany({ where: { ownerUserId: { in: [...ids.values()] } } });

  const now = new Date();
  const links: { owner: string; contact: string; status: 'PENDENTE' | 'ATIVO' | 'ENCERRADO'; displayName?: string }[] = [
    { owner: 'titular.panico', contact: 'contato', status: 'ATIVO', displayName: 'Apoio' },
    { owner: 'titular.panico', contact: 'titular.ambos', status: 'ATIVO' },
    { owner: 'titular.panico', contact: 'contato.pendente', status: 'PENDENTE' },
    { owner: 'titular.saude', contact: 'contato', status: 'ATIVO' },
    { owner: 'titular.ambos', contact: 'cuidador', status: 'ATIVO' },
    { owner: 'titular.saude', contact: 'titular.ambos', status: 'ENCERRADO' },
  ];
  for (const link of links) {
    await prisma.emergencyContact.create({
      data: {
        userId: id(link.owner),
        contactUserId: id(link.contact),
        status: link.status,
        displayName: link.displayName ?? null,
        acceptedAt: link.status === 'PENDENTE' ? null : now,
        ...(link.status === 'ENCERRADO'
          ? { endedAt: now, endedBy: 'CONTATO' as const, endReason: 'Vinculo de teste encerrado' }
          : {}),
      },
    });
  }

  await prisma.contactInvite.create({
    data: {
      ownerUserId: id('titular.panico'),
      name: 'Convidado Sem Conta',
      phone: '16990000099',
      code: 'TESTE1',
      expiresAt: new Date(now.getTime() + 7 * 24 * 3600 * 1000),
    },
  });

  const caregiverProfile = await prisma.caregiverProfile.findUniqueOrThrow({ where: { userId: id('cuidador') } });
  await prisma.caregiverHealthUser.upsert({
    where: {
      caregiverProfileId_healthUserId: {
        caregiverProfileId: caregiverProfile.id,
        healthUserId: id('titular.saude'),
      },
    },
    create: { caregiverProfileId: caregiverProfile.id, healthUserId: id('titular.saude') },
    update: {},
  });

  console.log(`Seed concluido: ${TEST_PROFILES.length} perfis de teste @${TEST_DOMAIN} e ${links.length} vinculos.`);
}

async function main() {
  await seedDefaultMaster();
  await seedServiceClient();
  await seedTestProfiles();
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (err: unknown) => {
    console.error(err);
    await prisma.$disconnect();
    process.exit(1);
  });
