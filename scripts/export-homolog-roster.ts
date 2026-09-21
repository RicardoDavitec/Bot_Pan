/**
 * Gera HTML A4 paisagem com usuários de homolog agrupados por perfil.
 * Uso: npx ts-node ... scripts/export-homolog-roster.ts > docs/05_progresso/geral/roster-homolog.html
 */
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const PROFILE_ORDER = [
  'ADMIN_MASTER',
  'ADMIN|PANIC',
  'ADMIN|HEALTH',
  'ADMIN|BOTH',
  'USER|PANIC',
  'USER|HEALTH',
  'USER|BOTH',
  'CUIDADOR',
] as const;

const PROFILE_LABEL: Record<string, string> = {
  ADMIN_MASTER: 'Admin master',
  'ADMIN|PANIC': 'Operador pânico',
  'ADMIN|HEALTH': 'Operador saúde',
  'ADMIN|BOTH': 'Operador pânico & saúde',
  'USER|PANIC': 'Usuário pânico',
  'USER|HEALTH': 'Usuário saúde',
  'USER|BOTH': 'Usuário pânico & saúde',
  CUIDADOR: 'Cuidador',
};

function profileKey(role: string, service: string): string {
  if (role === 'ADMIN_MASTER') return 'ADMIN_MASTER';
  if (role === 'CUIDADOR') return 'CUIDADOR';
  return `${role}|${service}`;
}

function esc(value: string | null | undefined): string {
  return (value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

async function main() {
  const users = await prisma.user.findMany({
    orderBy: [{ role: 'asc' }, { service: 'asc' }, { name: 'asc' }],
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      service: true,
      supportOnly: true,
      phone: true,
      sigsMatricula: true,
    },
  });

  const contacts = await prisma.emergencyContact.findMany({
    where: { leftAt: null },
    select: {
      userId: true,
      name: true,
      phone: true,
      contactUser: { select: { name: true, email: true } },
    },
  });

  const caregiverLinks = await prisma.caregiverHealthUser.findMany({
    select: {
      healthUserId: true,
      caregiverProfile: {
        select: { user: { select: { name: true, email: true } } },
      },
    },
  });

  const contactsByOwner = new Map<string, typeof contacts>();
  for (const row of contacts) {
    const list = contactsByOwner.get(row.userId) ?? [];
    list.push(row);
    contactsByOwner.set(row.userId, list);
  }

  const caregiversByTitular = new Map<string, { name: string; email: string }[]>();
  for (const row of caregiverLinks) {
    const list = caregiversByTitular.get(row.healthUserId) ?? [];
    list.push({
      name: row.caregiverProfile.user.name,
      email: row.caregiverProfile.user.email,
    });
    caregiversByTitular.set(row.healthUserId, list);
  }

  const groups = new Map<string, typeof users>();
  for (const user of users) {
    const key = profileKey(user.role, user.service);
    const list = groups.get(key) ?? [];
    list.push(user);
    groups.set(key, list);
  }

  const generatedAt = new Date().toLocaleString('pt-BR', { timeZone: 'America/Sao_Paulo' });

  const sections = PROFILE_ORDER.filter((key) => (groups.get(key)?.length ?? 0) > 0)
    .map((key) => {
      const rows = groups.get(key) ?? [];
      const body = rows
        .map((user) => {
          const ownContacts = contactsByOwner.get(user.id) ?? [];
          const caregivers = caregiversByTitular.get(user.id) ?? [];
          const contactHtml =
            ownContacts.length === 0
              ? '<span class="muted">—</span>'
              : `<ul>${ownContacts
                  .map((c) => {
                    const login = c.contactUser?.email
                      ? ` <span class="login">${esc(c.contactUser.email)}</span>`
                      : '';
                    return `<li>${esc(c.contactUser?.name || c.name)}${login}</li>`;
                  })
                  .join('')}</ul>`;
          const caregiverHtml =
            caregivers.length === 0
              ? '<span class="muted">—</span>'
              : `<ul>${caregivers
                  .map((c) => `<li>${esc(c.name)} <span class="login">${esc(c.email)}</span></li>`)
                  .join('')}</ul>`;
          const extra = [
            user.supportOnly ? 'contato' : '',
            user.sigsMatricula ? `SIGS ${user.sigsMatricula}` : '',
            user.phone ? user.phone : '',
          ]
            .filter(Boolean)
            .join(' · ');
          return `<tr>
            <td class="who"><strong>${esc(user.name)}</strong>${extra ? `<div class="extra">${esc(extra)}</div>` : ''}</td>
            <td class="login">${esc(user.email)}</td>
            <td>${contactHtml}</td>
            <td>${caregiverHtml}</td>
          </tr>`;
        })
        .join('');
      return `<section>
        <h2>${esc(PROFILE_LABEL[key] ?? key)} <span class="count">${rows.length}</span></h2>
        <table>
          <thead><tr><th>Nome</th><th>Usuário (login)</th><th>Contatos</th><th>Cuidadores</th></tr></thead>
          <tbody>${body}</tbody>
        </table>
      </section>`;
    })
    .join('');

  const html = `<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="utf-8" />
<title>Safe Vida — usuários de homologação</title>
<style>
  @page { size: A4 landscape; margin: 12mm; }
  * { box-sizing: border-box; }
  body { font-family: "Segoe UI", Arial, sans-serif; color: #111; margin: 0; font-size: 10.5pt; }
  header { display: flex; justify-content: space-between; align-items: baseline; border-bottom: 2px solid #0b3d91; margin-bottom: 8mm; }
  h1 { font-size: 16pt; margin: 0; color: #0b3d91; }
  .meta { font-size: 9pt; color: #333; }
  .banner { background: #f4f7fb; border: 1px solid #c5d0e0; padding: 4px 8px; margin-bottom: 6mm; font-size: 9.5pt; }
  h2 { font-size: 12pt; margin: 6mm 0 2mm; color: #0b3d91; page-break-after: avoid; }
  .count { font-weight: 600; color: #444; font-size: 10pt; }
  table { width: 100%; border-collapse: collapse; margin-bottom: 2mm; page-break-inside: auto; }
  th, td { border: 1px solid #c8c8c8; padding: 3px 6px; vertical-align: top; text-align: left; }
  th { background: #e8eef8; font-size: 9pt; }
  tr { page-break-inside: avoid; }
  td.who { width: 28%; }
  td.login, .login { font-family: ui-monospace, Consolas, monospace; font-size: 8.5pt; word-break: break-all; }
  td.login { width: 28%; }
  ul { margin: 0; padding-left: 14px; }
  li { margin: 0 0 2px; }
  .extra, .muted { color: #555; font-size: 8.5pt; }
  section { break-inside: auto; }
</style>
</head>
<body>
<header>
  <h1>Safe Vida — cadastro de homologação</h1>
  <div class="meta">Gerado em ${esc(generatedAt)} · senha de todos: <strong>teste123</strong></div>
</header>
<p class="banner">Lista para testes funcionais. Login fica na coluna ao lado do nome. Contatos e cuidadores repetem nome + usuário na mesma linha.</p>
${sections}
</body>
</html>`;

  process.stdout.write(html);
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
