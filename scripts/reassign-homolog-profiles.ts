/**
 * Homolog: senha teste123 em todos os User; redistribui role=USER
 * entre titular e operador (pânico / saúde / misto).
 * Contatos de emergência e cuidadores mantêm o papel funcional.
 */
import * as bcrypt from 'bcrypt';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();
const PASSWORD = 'teste123';

const CYCLE = [
  { label: 'Usuário pânico', role: 'USER', service: 'PANIC', supportOnly: false, sigs: false },
  { label: 'Usuário saúde', role: 'USER', service: 'HEALTH', supportOnly: false, sigs: true },
  { label: 'Usuário pânico & saúde', role: 'USER', service: 'BOTH', supportOnly: false, sigs: true },
  { label: 'Operador pânico', role: 'ADMIN', service: 'PANIC', supportOnly: false, sigs: false },
  { label: 'Operador saúde', role: 'ADMIN', service: 'HEALTH', supportOnly: false, sigs: false },
  { label: 'Operador pânico & saúde', role: 'ADMIN', service: 'BOTH', supportOnly: false, sigs: false },
] as const;

async function main() {
  const passwordHash = await bcrypt.hash(PASSWORD, 10);

  const passwordResult = await prisma.user.updateMany({
    data: { passwordHash, mustChangePassword: false },
  });
  console.log(`Senhas atualizadas: ${passwordResult.count}`);

  const contactRows = await prisma.emergencyContact.findMany({
    where: { leftAt: null, contactUserId: { not: null } },
    select: { contactUserId: true },
  });
  const contactIds = new Set(contactRows.map((row) => row.contactUserId).filter(Boolean) as string[]);

  const healthRows = await prisma.caregiverHealthUser.findMany({ select: { healthUserId: true } });
  const healthTitularIds = new Set(healthRows.map((row) => row.healthUserId));

  const users = await prisma.user.findMany({
    where: { role: 'USER' },
    orderBy: { createdAt: 'asc' },
    select: { id: true, name: true, email: true, sigsMatricula: true },
  });

  let cycle = 0;
  let seq = 910001;

  for (const user of users) {
    if (contactIds.has(user.id) && !healthTitularIds.has(user.id)) {
      await prisma.user.update({
        where: { id: user.id },
        data: { role: 'USER', service: 'PANIC', supportOnly: true, sigsMatricula: null },
      });
      console.log(`CONTATO  ${user.email} -> Usuário pânico (contato)`);
      continue;
    }

    if (healthTitularIds.has(user.id)) {
      const matricula = user.sigsMatricula?.trim() || String(seq++);
      await prisma.user.update({
        where: { id: user.id },
        data: {
          role: 'USER',
          service: 'HEALTH',
          supportOnly: false,
          sigsMatricula: matricula,
          accountStatus: 'ACTIVE',
          active: true,
        },
      });
      console.log(`TITULAR  ${user.email} -> Usuário saúde (vínculo cuidador) SIGS=${matricula}`);
      continue;
    }

    const profile = CYCLE[cycle % CYCLE.length];
    cycle += 1;
    const sigsMatricula = profile.sigs ? user.sigsMatricula?.trim() || String(seq++) : null;
    await prisma.user.update({
      where: { id: user.id },
      data: {
        role: profile.role,
        service: profile.service,
        supportOnly: profile.supportOnly,
        sigsMatricula,
        accountStatus: 'ACTIVE',
        active: true,
      },
    });
    console.log(`PERFIL   ${user.email} -> ${profile.label}${sigsMatricula ? ` SIGS=${sigsMatricula}` : ''}`);
  }

  const summary = await prisma.user.groupBy({
    by: ['role', 'service'],
    _count: { _all: true },
  });
  console.log('Resumo role+service:', JSON.stringify(summary));
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
