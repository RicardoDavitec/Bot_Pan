import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const root = new URL('..', import.meta.url).pathname;
const files = [
  'src/pages/pwa/pwa-settings-page.tsx',
  'src/pages/pwa/pwa-received-page.tsx',
  'src/pages/pwa/pwa-chat-page.tsx',
  'src/pages/admin/admin-events-page.tsx',
  'src/pages/admin/admin-samu-chat-page.tsx',
  'src/pages/admin/admin-caregivers-page.tsx',
];

let failed = 0;
function it(name, fn) {
  try {
    fn();
    console.log('ok', name);
  } catch (error) {
    failed += 1;
    console.error('fail', name, error.message);
  }
}

for (const file of files) {
  it(file, () => {
    const text = readFileSync(join(root, file), 'utf8');
    if (!text.includes('AjudaIcone')) throw new Error('sem icone');
  });
}

it('acionamento sem icone', () => {
  const text = readFileSync(join(root, 'src/pages/pwa/pwa-home-page.tsx'), 'utf8');
  if (text.includes('AjudaIcone')) throw new Error('icone na tela de acionamento');
});

if (failed) process.exit(1);
