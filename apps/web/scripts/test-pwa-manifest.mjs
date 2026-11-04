// Teste parcial S1.P1 — manifest + icones presentes.
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const publicDir = join(root, 'public');

const manifestPath = join(publicDir, 'manifest.webmanifest');
assert.ok(existsSync(manifestPath), 'manifest.webmanifest existe');
const manifest = JSON.parse(readFileSync(manifestPath, 'utf8'));
assert.equal(manifest.start_url, '/pwa');
assert.equal(manifest.display, 'standalone');
assert.ok(Array.isArray(manifest.icons) && manifest.icons.length >= 2);
assert.equal(manifest.name, 'VitaGuard');
assert.equal(manifest.short_name, 'VitaGuard');
assert.doesNotMatch(manifest.name ?? '', /Pânico|Panico|Safe Vida/i);

for (const file of ['icons/icon-192.png', 'icons/icon-512.png', 'icons/apple-touch-icon.png']) {
  assert.ok(existsSync(join(publicDir, file)), file);
}

const html = readFileSync(join(root, 'index.html'), 'utf8');
assert.match(html, /rel="manifest"/);
assert.match(html, /apple-touch-icon/);
assert.match(html, /<title>\s*VitaGuard\s*<\/title>/);
assert.doesNotMatch(html, /Botão do Pânico|Safe Vida \| VitaGuard/);

console.log('ok - S1.P1 manifest + icones + link HTML');
