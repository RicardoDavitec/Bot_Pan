import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

function requireEnv(name: string): string {
  const value = process.env[name]?.trim();
  if (!value) {
    throw new Error(`Variavel obrigatoria ausente: ${name}`);
  }
  return value;
}

function parseBoolean(value: string | undefined, defaultValue: boolean): boolean {
  if (typeof value !== 'string') return defaultValue;
  return value.trim().toLowerCase() === 'true';
}

async function main() {
  const adminEmail = requireEnv('SEED_DEFAULT_ADMIN_EMAIL');
  const adminRole = (process.env.SEED_DEFAULT_ADMIN_ROLE ?? 'ADMIN_MASTER').trim();
  const adminName = (process.env.SEED_DEFAULT_ADMIN_NAME ?? 'Administrador Master Bot_Pan').trim();
  const adminCpf = (process.env.SEED_DEFAULT_ADMIN_CPF ?? '00000000000').trim();
  const adminActive = parseBoolean(process.env.SEED_DEFAULT_ADMIN_ACTIVE, true);
  const adminSupportOnly = parseBoolean(process.env.SEED_DEFAULT_ADMIN_SUPPORT_ONLY, false);

  if (adminRole !== 'ADMIN_MASTER') {
    throw new Error('SEED_DEFAULT_ADMIN_ROLE deve ser ADMIN_MASTER para o usuario padrao.');
  }

  const providedHash = process.env.SEED_DEFAULT_ADMIN_PASSWORD_HASH?.trim();
  const providedPassword = process.env.SEED_DEFAULT_ADMIN_PASSWORD?.trim();

  if (!providedHash && !providedPassword) {
    throw new Error(
      'Informe SEED_DEFAULT_ADMIN_PASSWORD ou SEED_DEFAULT_ADMIN_PASSWORD_HASH no .env para criar o usuario padrao.',
    );
  }

  const passwordHash = providedHash ?? (await bcrypt.hash(providedPassword as string, 10));

  await prisma.user.upsert({
    where: { email: adminEmail },
    update: {
      name: adminName,
      role: adminRole,
      active: adminActive,
      supportOnly: adminSupportOnly,
      passwordHash,
    },
    create: {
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

  console.log(`Seed concluido: usuario padrao ${adminEmail} criado/atualizado com role ${adminRole}.`);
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
