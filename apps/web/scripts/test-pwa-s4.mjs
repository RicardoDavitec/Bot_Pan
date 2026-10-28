// Teste parcial S4 — guia Safari + web push helper + SW push.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');

async function load(rel) {
  const src = readFileSync(join(root, rel), 'utf8');
  const { outputText } = ts.transpileModule(src, {
    compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2020 },
  });
  return import(`data:text/javascript;base64,${Buffer.from(outputText).toString('base64')}`);
}

const guide = await load('src/lib/pwa-install-guide.ts');
assert.ok(guide.PWA_SAFARI_INSTALL_STEPS.length >= 4);
assert.match(guide.PWA_SAFARI_INSTALL_STEPS[0], /Safari/i);

const push = await load('src/lib/pwa-web-push.ts');
const cap = push.getWebPushCapability();
assert.equal(typeof cap.supported, 'boolean');
assert.equal(cap.vapidConfigured, false);

const sw = readFileSync(join(root, 'public/sw.js'), 'utf8');
assert.match(sw, /addEventListener\('push'/);
assert.match(sw, /showNotification/);

const main = readFileSync(join(root, 'src/main.tsx'), 'utf8');
assert.match(main, /path:\s*'instalar'/);
assert.match(main, /PwaInstallPage/);

console.log('ok - S4 Safari guide + web push + SW');
