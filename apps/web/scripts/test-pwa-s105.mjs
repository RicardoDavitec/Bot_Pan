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

console.log('ok - F2.S105 casca visual PWA');
