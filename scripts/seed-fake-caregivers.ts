/**
 * Seed: 4 cuidadores fake (senha teste123) com CaregiverProfile + CaregiverScheduleSlot.
 * Uso (raiz Bot_Pan): npx ts-node --project apps/backend/tsconfig.json scripts/seed-fake-caregivers.ts
 */
import * as bcrypt from 'bcrypt';
import { PrismaClient, CaregiverWorkPeriod } from '@prisma/client';

const prisma = new PrismaClient();
const PASSWORD = 'teste123';

type SlotDef = {
  dayOfWeek: number;
  period: CaregiverWorkPeriod;
  startMinutes: number;
  endMinutes: number;
};

const CAREGIVERS: Array<{
  name: string;
  email: string;
  cpf: string;
  phone: string;
  notes: string;
  schedules: SlotDef[];
}> = [
  {
    name: 'Maria Silva (fake CO)',
    email: 'cuidador.fake1@homolog.botpan.local',
    cpf: '90000000001',
    phone: '16999990001',
    notes: 'Seed CO — turnos manhã/tarde seg–sex; base para overlap com João.',
    schedules: [
      ...weekdays([1, 2, 3, 4, 5], 'MORNING', 8 * 60, 12 * 60),
      ...weekdays([1, 2, 3, 4, 5], 'AFTERNOON', 13 * 60, 17 * 60),
    ],
  },
  {
    name: 'João Santos (fake CO)',
    email: 'cuidador.fake2@homolog.botpan.local',
    cpf: '90000000002',
    phone: '16999990002',
    notes: 'Seed CO — manhã 10–14 (coincide Maria 10–12); quarta tarde 13–18 (coincide Maria).',
    schedules: [
      ...weekdays([1, 2, 3, 4, 5], 'MORNING', 10 * 60, 14 * 60),
      ...weekdays([3], 'AFTERNOON', 13 * 60, 18 * 60),
      ...weekdays([6], 'MORNING', 9 * 60, 12 * 60),
    ],
  },
  {
    name: 'Ana Costa (fake CO)',
    email: 'cuidador.fake3@homolog.botpan.local',
    cpf: '90000000003',
    phone: '16999990003',
    notes: 'Seed CO — ter–qui manhã 9–13 (overlap João/Maria); sábado meio período.',
    schedules: [
      ...weekdays([2, 3, 4], 'MORNING', 9 * 60, 13 * 60),
      ...weekdays([6], 'MORNING', 9 * 60, 12 * 60),
      ...weekdays([6], 'AFTERNOON', 13 * 60, 15 * 60),
    ],
  },
  {
    name: 'Paulo Oliveira (fake CO)',
    email: 'cuidador.fake4@homolog.botpan.local',
    cpf: '90000000004',
    phone: '16999990004',
    notes: 'Seed CO — noites seg/qua/sex; domingo manhã; quarta manhã overlap Ana.',
    schedules: [
      ...weekdays([1, 3, 5], 'EVENING', 18 * 60, 22 * 60),
      ...weekdays([7], 'MORNING', 8 * 60, 12 * 60),
      ...weekdays([3], 'MORNING', 9 * 60, 13 * 60),
    ],
  },
];

function weekdays(days: number[], period: CaregiverWorkPeriod, start: number, end: number): SlotDef[] {
  return days.map((dayOfWeek) => ({ dayOfWeek, period, startMinutes: start, endMinutes: end }));
}

async function main() {
  const passwordHash = await bcrypt.hash(PASSWORD, 10);

  const healthTitulars = await prisma.user.findMany({
    where: { role: 'USER', service: { in: ['HEALTH', 'BOTH'] }, active: true },
    take: 4,
    orderBy: { createdAt: 'asc' },
    select: { id: true, name: true },
  });

  for (let i = 0; i < CAREGIVERS.length; i += 1) {
    const def = CAREGIVERS[i];
    const existing = await prisma.user.findUnique({ where: { email: def.email } });
    if (existing) {
      console.log(`SKIP (ja existe): ${def.email} id=${existing.id}`);
      continue;
    }

    const healthUserId = healthTitulars[i]?.id ?? healthTitulars[0]?.id;

    const profile = await prisma.$transaction(async (tx) => {
      const user = await tx.user.create({
        data: {
          name: def.name,
          email: def.email,
          cpf: def.cpf,
          phone: def.phone,
          passwordHash,
          role: 'CUIDADOR',
          accountStatus: 'ACTIVE',
          active: true,
          registrationSource: 'ASSISTED_PANEL',
          mustChangePassword: false,
        },
      });

      const caregiverProfile = await tx.caregiverProfile.create({
        data: {
          userId: user.id,
          notes: def.notes,
          active: true,
        },
      });

      await tx.caregiverScheduleSlot.createMany({
        data: def.schedules.map((slot) => ({
          caregiverProfileId: caregiverProfile.id,
          dayOfWeek: slot.dayOfWeek,
          period: slot.period,
          startMinutes: slot.startMinutes,
          endMinutes: slot.endMinutes,
          healthUserId: null,
          isOvernight: false,
        })),
      });

      if (healthUserId) {
        await tx.caregiverHealthUser.create({
          data: {
            caregiverProfileId: caregiverProfile.id,
            healthUserId,
          },
        });
      }

      return { userId: user.id, profileId: caregiverProfile.id, linked: healthUserId };
    });

    console.log(
      `OK ${def.email} userId=${profile.userId} profileId=${profile.profileId} slots=${def.schedules.length}` +
        (profile.linked ? ` titular=${healthTitulars[i]?.name}` : ' (sem titular HEALTH no banco)'),
    );
  }
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
