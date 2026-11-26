import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const root = new URL('..', import.meta.url).pathname;
const files = [
  'app/(tabs)/profile.tsx',
  'app/(tabs)/received/index.tsx',
  'app/(tabs)/contacts.tsx',
  'app/(tabs)/samu.tsx',
  'app/(caregiver)/index.tsx',
  'app/(tabs)/history/index.tsx',
];

let failed = 0;
for (const file of files) {
  const text = readFileSync(join(root, file), 'utf8');
  if (!text.includes('AjudaIcone')) {
    failed += 1;
    console.error('sem icone', file);
  }
}
const trigger = readFileSync(join(root, 'app/(tabs)/index.tsx'), 'utf8');
if (trigger.includes('AjudaIcone')) {
  failed += 1;
  console.error('icone na tela de acionamento');
}
if (!failed) console.log('ok apk ajuda');
process.exit(failed ? 1 : 0);
