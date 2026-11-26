// F2.S106 — fluxo de socorro da PWA. Cada P acrescenta asserts.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const home = readFileSync(join(root, 'src/pages/pwa/pwa-home-page.tsx'), 'utf8');
const css = readFileSync(join(root, 'src/styles.css'), 'utf8');

assert.match(home, /COUNTDOWN_SECONDS\s*=\s*3/);
assert.match(home, /phase === 'confirm'/);
assert.match(home, /cancelConfirm/);
assert.match(home, /createPanicEvent/);
assert.match(home, /startConfirm/);
assert.doesNotMatch(home, /onClick=\{\(\) => void handleTrigger\(\)\}/);
assert.match(css, /\.pwa-countdown/);

const audio = readFileSync(join(root, 'src/lib/pwa-audio.ts'), 'utf8');
assert.match(home, /audioRecordSeconds/);
assert.match(home, /seconds: recordSeconds/);
assert.match(home, /phase === 'recording'/);
assert.match(home, /Gravando/);
assert.match(audio, /seconds\?\s*=\s*30|seconds:\s*number\s*=\s*30|seconds \?\? 30/);
assert.match(audio, /onTick/);

const api = readFileSync(join(root, 'src/lib/pwa-panic-api.ts'), 'utf8');
assert.match(api, /notification-status/);
assert.match(api, /getNotificationStatus/);
assert.match(home, /phase === 'status'/);
assert.match(home, /Status dos contatos/);
assert.match(home, /STATUS_REFRESH_MS/);

const track = readFileSync(join(root, 'src/lib/pwa-panic-track.ts'), 'utf8');
assert.match(api, /sub-event/);
assert.match(api, /createPanicSubEvent/);
assert.match(track, /visibilityState/);
assert.match(track, /TRACK_INTERVAL_MS\s*=\s*30_000/);
assert.match(home, /startPanicForegroundTrack|startTrack/);
assert.doesNotMatch(track, /roads\.googleapis|directions|geocode/i);

console.log('ok - F2.S106 fluxo de socorro PWA');
