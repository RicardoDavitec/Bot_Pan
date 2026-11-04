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

console.log('ok - F2.S108 configuracoes historico PWA');
