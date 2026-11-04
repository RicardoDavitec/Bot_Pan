// F2.S106 — fluxo de socorro da PWA. Cada P acrescenta asserts.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const home = readFileSync(join(root, 'src/pages/pwa/pwa-home-page.tsx'), 'utf8');
const css = readFileSync(join(root, 'src/styles.css'), 'utf8');

assert.match(home, /COUNTDOWN_SECONDS\s*=\s*3/);
assert.match(home, /phase === 'confirm'/);
assert.match(home, /cancelConfirm/);
assert.match(home, /createPanicEvent/);
assert.match(home, /startConfirm/);
assert.doesNotMatch(home, /onClick=\{\(\) => void handleTrigger\(\)\}/);
assert.match(css, /\.pwa-countdown/);

console.log('ok - F2.S106 fluxo de socorro PWA');
