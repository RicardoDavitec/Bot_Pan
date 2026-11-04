// F2.S109 parcial — salas + mensagens na PWA (Chat + embutido em recebidos/home).
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const main = readFileSync(join(root, 'src/main.tsx'), 'utf8');
const api = readFileSync(join(root, 'src/lib/pwa-panic-api.ts'), 'utf8');
const tab = readFileSync(join(root, 'src/components/pwa/pwa-tab-bar.tsx'), 'utf8');
const chat = readFileSync(join(root, 'src/pages/pwa/pwa-chat-page.tsx'), 'utf8');
const home = readFileSync(join(root, 'src/pages/pwa/pwa-home-page.tsx'), 'utf8');
const profile = readFileSync(join(root, 'src/lib/profile.ts'), 'utf8');

assert.match(main, /path:\s*'chat'/);
assert.match(tab, /\/pwa\/chat/);
assert.match(tab, /showsChatTab/);
assert.match(profile, /showsChatTab/);
assert.match(api, /listPanicRooms|\/panic-events\/rooms/);
assert.match(api, /openPanicRoom|room\/open/);
assert.match(chat, /listPanicRooms/);
assert.match(chat, /EventRoomPanel/);
assert.match(home, /EventRoomPanel/);
assert.match(home, /Abrir chat da sala/);

console.log('ok - F2.S109 salas e mensagens PWA (parcial P2/P3)');
