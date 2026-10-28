// Teste parcial S2 — findOpenOwnEvent + fallback geo constante.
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

const api = await load('src/lib/pwa-panic-api.ts');
const types = await load('src/lib/pwa-panic-types.ts');

assert.equal(api.findOpenOwnEvent([]), null);
assert.equal(
  api.findOpenOwnEvent([{ id: '1', status: 'CLOSED' }, { id: '2', status: 'OPEN' }])?.id,
  '2',
);
assert.equal(
  api.findOpenOwnEvent([{ id: 'a', status: 'ACKNOWLEDGED' }])?.id,
  'a',
);
assert.ok(types.PWA_FALLBACK_GEO.latitude < 0);
assert.ok(types.PWA_FALLBACK_GEO.longitude < 0);

const client = readFileSync(join(root, 'src/lib/api-client.ts'), 'utf8');
assert.match(client, /FormData/);

console.log('ok - S2 helpers panic/geo/FormData');
