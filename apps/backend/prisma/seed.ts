import { PrismaClient } from '@prisma/client';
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

async function main() {
  const adminEmail = getEnv('SEED_DEFAULT_ADMIN_EMAIL', 'admin@admin.admin');
  const adminRole = (process.env.SEED_DEFAULT_ADMIN_ROLE ?? 'ADMIN_MASTER').trim();
  const adminName = (process.env.SEED_DEFAULT_ADMIN_NAME ?? 'Administrador Master Bot_Pan').trim();
  const adminCpf = (process.env.SEED_DEFAULT_ADMIN_CPF ?? '00000000000').trim();
  const adminActive = parseBoolean(process.env.SEED_DEFAULT_ADMIN_ACTIVE, true);
  const adminSupportOnly = parseBoolean(process.env.SEED_DEFAULT_ADMIN_SUPPORT_ONLY, false);

  if (adminRole !== 'ADMIN_MASTER') {
    throw new Error('SEED_DEFAULT_ADMIN_ROLE deve ser ADMIN_MASTER para o usuario padrao.');
  }

  const providedHash = process.env.SEED_DEFAULT_ADMIN_PASSWORD_HASH?.trim();
  const providedPassword = process.env.SEED_DEFAULT_ADMIN_PASSWORD?.trim() ?? 'admin';

  // Se não houver hash fornecido, usamos a senha (ou o default 'admin') e geramos o hash
  const passwordHash = providedHash ?? (await bcrypt.hash(providedPassword as string, 10));

  // Evitar conflito de unique constraint por CPF: procurar por email ou cpf primeiro
  const existingByEmail = await prisma.user.findUnique({ where: { email: adminEmail } });
  if (existingByEmail) {
    await prisma.user.update({
      where: { id: existingByEmail.id },
      data: {
        name: adminName,
        role: adminRole,
        active: adminActive,
        supportOnly: adminSupportOnly,
        passwordHash,
      },
    });
  } else {
    const existingByCpf = await prisma.user.findUnique({ where: { cpf: adminCpf } });
    if (existingByCpf) {
      // Atualiza o usuario existente identificado pelo CPF e ajusta o email para o padrao
      await prisma.user.update({
        where: { id: existingByCpf.id },
        data: {
          email: adminEmail,
          name: adminName,
          role: adminRole,
          active: adminActive,
          supportOnly: adminSupportOnly,
          passwordHash,
        },
      });
    } else {
      await prisma.user.create({
        data: {
          email: adminEmail,
          cpf: adminCpf,
          name: adminName,
          passwordHash,
          role: adminRole,
          active: adminActive,
          supportOnly: adminSupportOnly,
          mustChangePassword: true,
          registrationSource: 'ASSISTED_PANEL',
        },
      });
    }
  }

  console.log(`Seed concluido: usuario padrao ${adminEmail} criado/atualizado com role ${adminRole}.`);

  const samuClientId = process.env.SERVICE_CLIENT_SAMU_OPERACIONAL_ID?.trim();
  const samuClientSecret = process.env.SERVICE_CLIENT_SAMU_OPERACIONAL_SECRET?.trim();
  if (samuClientId && samuClientSecret) {
    const scopesRaw = process.env.SERVICE_CLIENT_SAMU_OPERACIONAL_SCOPES?.trim();
    const scopes = scopesRaw
      ? scopesRaw.split(',').map((s) => s.trim()).filter(Boolean)
      : ['events:read', 'stations:read']; // I0.P2: events:ack só na I3
    const secretHash = await bcrypt.hash(samuClientSecret, 10);
    await prisma.serviceClient.upsert({
      where: { clientId: samuClientId },
      create: { clientId: samuClientId, secretHash, scopes, active: true },
      update: { secretHash, scopes, active: true },
    });
    console.log(`Seed concluido: cliente M2M ${samuClientId} criado/atualizado.`);
  }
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
