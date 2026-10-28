// Teste parcial S1.P3 — rota /pwa + layout/home + redirect pos-login.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');

const main = readFileSync(join(root, 'src/main.tsx'), 'utf8');
assert.match(main, /path:\s*'\/pwa'/);
assert.match(main, /PwaLayout/);
assert.match(main, /PwaHomePage/);
assert.match(main, /PwaReceivedPage/);
assert.match(main, /PwaInvitesPage/);
assert.match(main, /path:\s*'recebidos'/);
assert.match(main, /path:\s*'convites'/);

const layout = readFileSync(join(root, 'src/layouts/pwa-layout.tsx'), 'utf8');
assert.match(layout, /PWA_CIENCIA_LIMITACOES/);
assert.match(layout, /signOut/);

const home = readFileSync(join(root, 'src/pages/pwa/pwa-home-page.tsx'), 'utf8');
assert.match(home, /VitaGuard \(web\)/);

const perms = readFileSync(join(root, 'src/lib/permissions.ts'), 'utf8');
assert.match(perms, /startsWith\('\/pwa'\)/);

console.log('ok - S1.P3 rota /pwa autenticada');
