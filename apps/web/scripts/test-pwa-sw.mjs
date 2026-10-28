// Teste parcial S1.P2 — SW nao cacheia /api; shell listado.
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const swPath = join(root, 'public/sw.js');
assert.ok(existsSync(swPath));
const sw = readFileSync(swPath, 'utf8');
assert.match(sw, /startsWith\('\/api'\)/);
assert.match(sw, /vitaguard-pwa-shell/);
assert.match(sw, /manifest\.webmanifest/);

const reg = readFileSync(join(root, 'src/lib/register-service-worker.ts'), 'utf8');
assert.match(reg, /isSecureContext/);
assert.match(reg, /\/sw\.js/);

const main = readFileSync(join(root, 'src/main.tsx'), 'utf8');
assert.match(main, /registerServiceWorker/);

console.log('ok - S1.P2 service worker shell + /api bypass');
