// Teste parcial S0.P3 — detectInstallTarget (sem jest).
// Uso: npm run test:install-target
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

const mod = await load('src/lib/install-target.ts');
let n = 0;
const it = (name, fn) => {
  fn();
  n += 1;
  console.log(`ok - ${name}`);
};

it('override apk vence Android e iPhone', () => {
  assert.equal(
    mod.detectInstallTarget({
      userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X)',
      override: 'apk',
    }),
    'apk',
  );
  assert.equal(
    mod.detectInstallTarget({
      userAgent: 'Mozilla/5.0 (Linux; Android 14)',
      override: 'pwa',
    }),
    'pwa',
  );
});

it('Android UA → apk', () => {
  assert.equal(
    mod.detectInstallTarget({ userAgent: 'Mozilla/5.0 (Linux; Android 14; Pixel 8)' }),
    'apk',
  );
});

it('Android platform hint → apk', () => {
  assert.equal(
    mod.detectInstallTarget({ userAgent: 'Mozilla/5.0', uaPlatform: '"Android"' }),
    'apk',
  );
});

it('iPhone → pwa', () => {
  assert.equal(
    mod.detectInstallTarget({
      userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15',
    }),
    'pwa',
  );
});

it('iPad explicito → pwa', () => {
  assert.equal(
    mod.detectInstallTarget({
      userAgent: 'Mozilla/5.0 (iPad; CPU OS 17_0 like Mac OS X) AppleWebKit/605.1.15',
    }),
    'pwa',
  );
});

it('iPad desktop UA (Macintosh + touch) → pwa', () => {
  assert.equal(
    mod.detectInstallTarget({
      userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15',
      maxTouchPoints: 5,
    }),
    'pwa',
  );
});

it('desktop Mac sem touch → pwa (incomum)', () => {
  assert.equal(
    mod.detectInstallTarget({
      userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36',
      maxTouchPoints: 0,
    }),
    'pwa',
  );
});

it('override invalido e ignorado', () => {
  assert.equal(
    mod.detectInstallTarget({
      userAgent: 'Mozilla/5.0 (Linux; Android 13)',
      override: 'ios',
    }),
    'apk',
  );
});

it('PWA_CIENCIA_LIMITACOES menciona APK', () => {
  assert.match(mod.PWA_CIENCIA_LIMITACOES, /APK/);
  assert.match(mod.PWA_CIENCIA_LIMITACOES, /PWA/);
});

it('write/read override em storage mock', () => {
  const store = new Map();
  const storage = {
    getItem: (k) => (store.has(k) ? store.get(k) : null),
    setItem: (k, v) => store.set(k, v),
    removeItem: (k) => store.delete(k),
  };
  mod.writeInstallTargetOverride('apk', storage);
  assert.equal(mod.readInstallTargetOverride(storage), 'apk');
  assert.equal(
    mod.detectInstallTarget({
      userAgent: 'Mozilla/5.0 (iPhone)',
      override: mod.readInstallTargetOverride(storage),
    }),
    'apk',
  );
  mod.writeInstallTargetOverride(null, storage);
  assert.equal(mod.readInstallTargetOverride(storage), null);
});

const page = readFileSync(join(root, 'src/pages/portal/app-download-page.tsx'), 'utf8');
it('portal /portal/app tem branch APK e PWA', () => {
  assert.match(page, /resolveBrowserInstallTarget/);
  assert.match(page, /PWA_CIENCIA_LIMITACOES/);
  assert.match(page, /Baixar APK \(Android\)/);
  assert.match(page, /Usar no navegador \(PWA\)/);
  assert.match(page, /Abrir VitaGuard web/);
});

console.log(`${n} testes ok (install-target S0.P3+S3)`);
