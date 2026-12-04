// Testes das funções puras do APK (o mobile não tem jest): S2.P8 permissão/OEM, S2.P2 entrega.
// Uso: npm run test:libs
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

const perm = await load('lib/permission-result.ts');
const oem = await load('lib/oem-profiles.ts');
let n = 0;
const it = (name, fn) => {
  fn();
  n += 1;
  console.log(`ok - ${name}`);
};

it('microfone negado retorna false (bug do ?? antes do ternario)', () => {
  assert.equal(perm.isPermissionGranted({ status: 'denied', granted: false }), false);
  assert.equal(perm.isPermissionGranted({ status: 'undetermined', granted: false }), false);
});
it('microfone concedido retorna true', () => {
  assert.equal(perm.isPermissionGranted({ status: 'granted', granted: true }), true);
  assert.equal(perm.isPermissionGranted({ granted: true }), true);
});
it('canAskAgain ausente permite pedir de novo', () => {
  assert.equal(perm.canAskPermissionAgain({ status: 'denied' }), true);
  assert.equal(perm.canAskPermissionAgain({ status: 'denied', canAskAgain: false }), false);
});
it('Poco, Redmi e Xiaomi usam o perfil xiaomi', () => {
  assert.equal(oem.resolveOemProfile({ manufacturer: 'Xiaomi', brand: 'POCO', model: '23049PCD8G' }).id, 'xiaomi');
  assert.equal(oem.resolveOemProfile({ manufacturer: 'unknown', brand: 'Redmi' }).id, 'xiaomi');
});
it('fabricante desconhecido usa o generico (notificacoes, FSI, bateria)', () => {
  const p = oem.resolveOemProfile({ manufacturer: 'samsung', brand: 'samsung' });
  assert.equal(p.id, 'generic');
  assert.deepEqual(p.steps.map((s) => s.kind), ['NOTIFICATIONS', 'FULL_SCREEN_INTENT', 'BATTERY_EXEMPT']);
});
it('perfil xiaomi traz autostart nao verificavel', () => {
  const step = oem.resolveOemProfile({ manufacturer: 'xiaomi' }).steps.find((s) => s.kind === 'AUTOSTART');
  assert.equal(step.verifiable, false);
});
it('estado: leitura do sistema manda; falha nativa vira NAO_VERIFICAVEL, nunca OK', () => {
  const [notif] = oem.resolveOemProfile({}).steps;
  assert.equal(oem.stepState(notif, true, false), 'OK');
  assert.equal(oem.stepState(notif, false, true), 'FALTA');
  assert.equal(oem.stepState(notif, null, false), 'NAO_VERIFICAVEL');
});
it('estado: passo nao verificavel so fica OK com "Ja fiz"', () => {
  const auto = oem.resolveOemProfile({ brand: 'poco' }).steps.find((s) => s.id === 'autostart');
  assert.equal(oem.stepState(auto, null, false), 'NAO_VERIFICAVEL');
  assert.equal(oem.stepState(auto, null, true), 'OK');
});
it('protecao completa so com todos OK', () => {
  assert.equal(oem.protectionComplete(['OK', 'OK']), true);
  assert.equal(oem.protectionComplete(['OK', 'NAO_VERIFICAVEL']), false);
  assert.equal(oem.protectionComplete([]), false);
});

console.log(`\n${n} testes ok`);

// S2.P2: textos de entrega honestos
const del = await load('lib/delivery-status.ts');
it('S2.P2 entrega: backend antigo so com received cai em DELIVERED/PENDING', () => {
  assert.equal(del.deliveryOf({ received: true }), 'DELIVERED');
  assert.equal(del.deliveryOf({ received: false }), 'PENDING');
});
it('S2.P2 entrega: falha diz o nome e todos falharam liga 190 (192 em saude)', () => {
  const failed = { received: false, deliveryStatus: 'FAILED', failureReason: 'sms_send_failed' };
  assert.equal(del.deliveryLine(failed, 'Ana'), '✗ Nao conseguimos avisar Ana');
  assert.equal(del.nobodyReached([failed, failed]), true);
  assert.equal(del.nobodyReached([failed, { deliveryStatus: 'DELIVERED' }]), false);
  assert.equal(del.nobodyReached([]), false);
  assert.equal(del.emergencyNumber('HEALTH'), '192');
  assert.equal(del.emergencyNumber('PANIC'), '190');
});
it('S2.P2 entrega: canal informado', () => {
  assert.equal(del.deliveryLine({ deliveryStatus: 'DELIVERED', channels: { push: true, sms: true } }, 'Ana'), '✓ Avisado por app e SMS');
});

const alertUrl = await load('lib/panic-alert-url.ts');
const eventId = '11111111-2222-4333-8444-555555555555';
it('SMS antigo: host received ainda entrega o id', () => {
  assert.equal(
    alertUrl.parsePanicEventIdFromUrl(`botaodopanico://received/${eventId}`),
    eventId,
  );
  assert.equal(alertUrl.parsePanicEventIdFromUrl(`vitaguard://received/${eventId}`), eventId);
});
it('App Link https /alerta/<id> entrega o id', () => {
  assert.equal(
    alertUrl.parsePanicEventIdFromUrl(`https://panico.franca.sp.gov.br/alerta/${eventId}`),
    eventId,
  );
});
it('URL sem id de alerta devolve nulo', () => {
  assert.equal(alertUrl.parsePanicEventIdFromUrl('https://panico.franca.sp.gov.br/login'), null);
  assert.equal(alertUrl.parsePanicEventIdFromUrl('botaodopanico://station-tracker'), null);
});
console.log(`${n} testes ok (total)`);
