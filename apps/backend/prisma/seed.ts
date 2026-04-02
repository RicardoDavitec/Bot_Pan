import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  // senha padrão: "senha123"
  const passwordHash = await bcrypt.hash('senha123', 10);

  await prisma.user.upsert({
    where: { email: 'admin@botpan.local' },
    update: {
      name: 'Administrador Bot_Pan',
      role: 'ADMIN',
      active: true,
      passwordHash,
    },
    create: {
      email: 'admin@botpan.local',
      cpf: '00000000000',
      name: 'Administrador Bot_Pan',
      passwordHash,
      role: 'ADMIN',
      active: true,
      supportOnly: false,
    },
  });

  await prisma.user.upsert({
    where: { email: 'user@botpan.local' },
    update: {
      name: 'Usuario Padrao Bot_Pan',
      role: 'USER',
      active: true,
      passwordHash,
    },
    create: {
      email: 'user@botpan.local',
      cpf: '11111111111',
      name: 'Usuario Padrao Bot_Pan',
      passwordHash,
      role: 'USER',
      active: true,
      supportOnly: false,
    },
  });

  console.log('✅ Seed concluído: Admin e User criados com senha "senha123"');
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
