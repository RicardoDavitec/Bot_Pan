// F2.S108 — configuracoes e historico. Cada P acrescenta asserts.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const settings = readFileSync(join(root, 'src/pages/pwa/pwa-settings-page.tsx'), 'utf8');
const main = readFileSync(join(root, 'src/main.tsx'), 'utf8');

assert.match(settings, /signOut/);
assert.match(settings, /PWA_CIENCIA_LIMITACOES/);
assert.match(settings, /\/pwa\/instalar/);
assert.match(settings, /Sair/);
assert.match(settings, /change-password/);
assert.match(settings, /\/devices/);
assert.match(settings, /\/auth\/me/);

const history = readFileSync(join(root, 'src/pages/pwa/pwa-history-page.tsx'), 'utf8');
const detail = readFileSync(join(root, 'src/pages/pwa/pwa-history-detail-page.tsx'), 'utf8');
assert.match(main, /path:\s*'historico'/);
assert.match(main, /historico\/:id/);
assert.match(history, /listOwnPanicEvents/);
assert.match(detail, /getPanicEvent/);
assert.match(detail, /getNotificationStatus/);

console.log('ok - F2.S108 configuracoes historico PWA');
