// F2.S105 — casca visual da PWA. Cada P acrescenta asserts.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const css = readFileSync(join(root, 'src/styles.css'), 'utf8');
const received = readFileSync(join(root, 'src/pages/pwa/pwa-received-page.tsx'), 'utf8');
const invites = readFileSync(join(root, 'src/pages/pwa/pwa-invites-page.tsx'), 'utf8');
const install = readFileSync(join(root, 'src/pages/pwa/pwa-install-page.tsx'), 'utf8');

assert.match(css, /\.pwa-home-nav a:visited/);
assert.match(css, /\.pwa-back:visited/);
assert.match(css, /color:\s*var\(--text\)/);
for (const src of [received, invites, install]) {
  assert.match(src, /className="pwa-back"/);
}

const shell = css.slice(css.indexOf('.pwa-shell {'), css.indexOf('.pwa-header {'));
assert.match(shell, /#ffffff/);
assert.match(shell, /#005BBB/);
assert.match(shell, /#000000/);
assert.match(shell, /#f8f9fa/);
assert.match(shell, /#e0e0e0/);
assert.match(css, /--bg:\s*#07111f/);

const layout = readFileSync(join(root, 'src/layouts/pwa-layout.tsx'), 'utf8');
const home = readFileSync(join(root, 'src/pages/pwa/pwa-home-page.tsx'), 'utf8');
assert.match(layout, /icon-192\.png/);
assert.match(css, /\.pwa-header\s*\{[^}]*#005BBB/);
assert.match(css, /\.pwa-panic-btn\s*\{[^}]*border-radius:\s*50%/);
assert.match(css, /\.pwa-panic-btn\s*\{[^}]*#dc2626/);
assert.match(home, /pwa-panic-btn--close/);
assert.match(home, /PÂNICO/);
assert.doesNotMatch(home, /Atalhos/);

const main = readFileSync(join(root, 'src/main.tsx'), 'utf8');
const profile = readFileSync(join(root, 'src/lib/profile.ts'), 'utf8');
const settings = readFileSync(join(root, 'src/pages/pwa/pwa-settings-page.tsx'), 'utf8');
assert.match(layout, /PwaTabBar/);
assert.match(main, /path:\s*'apoio'/);
assert.match(main, /path:\s*'configuracoes'/);
assert.match(css, /\.pwa-tabbar\s*\{[^}]*#005BBB/);
assert.match(profile, /function showsAlertHome/);
assert.match(profile, /function showsReceivedAlerts/);
assert.match(profile, /function showsSupportTab/);
assert.match(settings, /\/pwa\/instalar/);
assert.doesNotMatch(layout, /portal\/app/);

console.log('ok - F2.S105 casca visual PWA');
