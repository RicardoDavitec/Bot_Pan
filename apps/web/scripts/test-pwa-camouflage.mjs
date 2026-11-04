import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = (rel) => readFileSync(join(root, rel), 'utf8');

const home = read('src/pages/pwa/pwa-home-page.tsx');
const settings = read('src/pages/pwa/pwa-settings-page.tsx');
const api = read('src/lib/pwa-panic-api.ts');
const watcher = read('src/components/pwa/pwa-alarm-watcher.tsx');
const received = read('src/pages/pwa/pwa-received-detail-page.tsx');
const camouflageLib = read('src/lib/pwa-camouflage.ts');
const layout = read('src/layouts/pwa-layout.tsx');
const copy = read('src/lib/pwa-camouflage-copy.ts');

assert.match(home, /triggerMode:\s*disguise\s*\?\s*'CAMOUFLAGE'/);
assert.match(home, /pwaCamouflageCopy/);
assert.match(settings, /writePwaCamouflageEnabled/);
assert.match(api, /triggerMode:\s*opts\?\.triggerMode/);
assert.match(watcher, /RN-043/);
assert.match(received, /camouflageResponderLabel/);
assert.match(received, /modo camuflado/);
assert.match(camouflageLib, /applyPwaDocumentTitle/);
assert.match(camouflageLib, /PWA_DEFAULT_APP_TITLE\s*=\s*'VitaGuard'/);
assert.match(copy, /PWA_CAMOUFLAGE_APP_NAME\s*=\s*'Calorias Fácil'/);
assert.match(layout, /applyPwaDocumentTitle/);
assert.match(layout, /PWA_CAMOUFLAGE_APP_NAME/);

console.log('ok - PWA modo camuflado (RN-043/044)');
