// F2.S107 — contatos / apoio / detalhe embutido na lista.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const main = readFileSync(join(root, 'src/main.tsx'), 'utf8');
const api = readFileSync(join(root, 'src/lib/pwa-panic-api.ts'), 'utf8');
const tab = readFileSync(join(root, 'src/components/pwa/pwa-tab-bar.tsx'), 'utf8');
const contacts = readFileSync(join(root, 'src/pages/pwa/pwa-contacts-page.tsx'), 'utf8');

assert.match(main, /path:\s*'contatos'/);
assert.match(api, /listMyContacts/);
assert.match(api, /\/contacts'/);
assert.match(tab, /\/pwa\/contatos/);
assert.match(contacts, /listMyContacts/);
assert.match(contacts, /Meus contatos/);
assert.match(contacts, /inviteContact|Convidar contato/);
const invites = readFileSync(join(root, 'src/pages/pwa/pwa-invites-page.tsx'), 'utf8');
assert.match(invites, /Navigate.*\/pwa\/contatos|to="\/pwa\/contatos"/);

const support = readFileSync(join(root, 'src/pages/pwa/pwa-support-page.tsx'), 'utf8');
assert.match(api, /listSupportLinks|\/contacts\/supporting/);
assert.match(api, /leaveSupportLink|supporting\/\$\{id\}\/leave/);
assert.match(support, /listSupportLinks/);
assert.match(support, /leaveSupportLink|retireContactRole/);
assert.match(tab, /pwa-tab-badge|pendingInvites/);

const detail = readFileSync(join(root, 'src/pages/pwa/pwa-received-detail-page.tsx'), 'utf8');
const received = readFileSync(join(root, 'src/pages/pwa/pwa-received-page.tsx'), 'utf8');
assert.match(main, /recebidos\/:id|path:\s*'recebidos\/:id'/);
assert.match(detail, /Navigate.*\/pwa\/recebidos/);
assert.doesNotMatch(received, /Abrir detalhe/);
assert.match(received, /PwaPanicAudio|Ouvir áudio/);
assert.match(received, /EventRoomPanel|Abrir chat da sala/);
assert.match(received, /Estou indo ajudar/);
assert.match(api, /markReceivedRead/);

console.log('ok - F2.S107 contatos apoio detalhe PWA');
