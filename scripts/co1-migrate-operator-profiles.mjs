#!/usr/bin/env node
/**
 * CO1.P4 — normaliza operadores legado (supportOnly → service HEALTH, supportOnly false).
 * Uso: node scripts/co1-migrate-operator-profiles.mjs [--dry-run]
 * Requer DATABASE_URL no ambiente (mesmo do backend).
 */
import { PrismaClient } from '@prisma/client';

const dryRun = process.argv.includes('--dry-run');
const prisma = new PrismaClient();

async function main() {
  const admins = await prisma.user.findMany({
    where: { role: 'ADMIN' },
    select: { id: true, email: true, service: true, supportOnly: true },
  });

  const updates = [];
  for (const row of admins) {
    if (row.supportOnly) {
      updates.push({
        id: row.id,
        email: row.email,
        patch: { supportOnly: false, service: row.service === 'PANIC' ? 'HEALTH' : row.service ?? 'HEALTH' },
      });
    }
  }

  console.log(`Encontrados ${updates.length} admin(s) com supportOnly=true`);
  for (const u of updates) {
    console.log(`  ${u.email} ->`, u.patch);
    if (!dryRun) {
      await prisma.user.update({ where: { id: u.id }, data: u.patch });
    }
  }

  if (dryRun) console.log('Dry-run: nenhuma linha alterada.');
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
