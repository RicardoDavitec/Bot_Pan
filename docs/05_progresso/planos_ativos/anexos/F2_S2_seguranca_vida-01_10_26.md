# F2.S2 - Onda 1 - Seguranca e vida

> Anexo do plano `auditoria_corretiva_botpan-01_10_26-10_32.md` - fase F2.S2
> Achados: SUG-001, SUG-002, SUG-003, SUG-004, SUG-014, SUG-029, SUG-030

## Principio transversal desta onda

> Nenhuma falha de infraestrutura, formatacao, relogio ou numeracao pode impedir a persistencia de um
> pedido de socorro. Degradar o dado e aceitavel; perder o alerta nunca e.

---

## F2.S2.P1 - SUG-001 - Nunca recusar acionamento por desvio de relogio

**Severidade:** CRITICA · **Evidencia:** `apps/backend/src/panic-events/panic-events.service.ts`,
guarda duplicada em `create()` **e** em `createSubEvent()`.

### Codigo atual (a remover)

```ts
// apps/backend/src/panic-events/panic-events.service.ts  (create e createSubEvent)
const capturedAtMs = new Date(dto.capturedAt).getTime();
if (capturedAtMs > Date.now() + 60_000) {
  const diffS = Math.round((capturedAtMs - Date.now()) / 1000);
  throw new BadRequestException(
    `capturedAt nao pode ser no futuro (recebido ${diffS}s a frente do servidor).`,
  );
}
```

Um celular com data manual, fuso errado ou pos-troca de chip faz o sistema **recusar um pedido de
socorro**. No `createSubEvent` e pior: recusa **atualizacao de posicao GPS de vitima em movimento**,
congelando o rastro no painel do operador.

### Modelagem do desvio

$$\Delta t_{skew} = t_{device} - t_{server}$$

Onde:
- $$\Delta t_{skew}$$ = desvio de relogio em segundos (positivo = aparelho adiantado);
- $$t_{device}$$ = `capturedAt` enviado pelo aplicativo;
- $$t_{server}$$ = `Date.now()` do backend no instante da requisicao.

Valor persistido como `clampedCapturedAt`:

$$t_{gravado} = \min(t_{device},\; t_{server})$$

Onde $$\min$$ = funcao minimo (nunca grava instante futuro, mas aceita o evento).

### Correcao

**Arquivo: `apps/backend/prisma/schema.prisma`**

```prisma
model PanicEvent {
  // ...
  /// SUG-001: valor original enviado pelo aparelho, para pericia e correlacao com o SAMU.
  capturedAtDeviceRaw DateTime?
  /// Desvio de relogio detectado, em segundos. Positivo = aparelho adiantado.
  clockSkewS          Int?
}
```

**Arquivo: `apps/backend/src/panic-events/clock-skew.util.ts` (NOVO)**

```ts
// apps/backend/src/panic-events/clock-skew.util.ts
export type ClockSkewResult = {
  capturedAt: Date;          // valor seguro para gravar
  capturedAtDeviceRaw: Date; // valor original do aparelho
  clockSkewS: number;        // desvio em segundos
  suspect: boolean;          // acima da tolerancia -> sinalizar no painel
};

const TOLERANCIA_S = Number(process.env.CLOCK_SKEW_TOLERANCE_S ?? 60);

/** NUNCA lanca excecao. Clampa, mede e sinaliza. */
export function resolveCapturedAt(raw: string | Date, now = new Date()): ClockSkewResult {
  const device = new Date(raw);
  const valido = Number.isFinite(device.getTime());
  const base = valido ? device : now;                       // data ilegivel -> usa o servidor
  const skewS = Math.round((base.getTime() - now.getTime()) / 1000);

  return {
    capturedAt: base.getTime() > now.getTime() ? now : base, // clamp
    capturedAtDeviceRaw: base,
    clockSkewS: skewS,
    suspect: Math.abs(skewS) > TOLERANCIA_S,
  };
}
```

**Arquivo: `apps/backend/src/panic-events/panic-events.service.ts`**

```ts
// apps/backend/src/panic-events/panic-events.service.ts
import { resolveCapturedAt } from './clock-skew.util';

// --- em create(): substitui o bloco que lancava BadRequestException ---
const skew = resolveCapturedAt(dto.capturedAt);
if (skew.suspect) {
  this.logger.warn(`create: userId=${userId} clockSkewS=${skew.clockSkewS} (evento ACEITO)`);
}

const panicEvent = await this.prisma.panicEvent.create({
  data: {
    // ...
    capturedAt: skew.capturedAt,
    capturedAtDeviceRaw: skew.capturedAtDeviceRaw,
    clockSkewS: skew.clockSkewS,
    locationTrail: [{
      latitude: dto.latitude, longitude: dto.longitude,
      capturedAt: skew.capturedAt.toISOString(),
    }],
  },
  select: panicEventSelect,
});

// Auditoria do desvio, para rastreabilidade sem perder o alerta
if (skew.suspect) {
  await this.auditService.create(userId, {
    action: 'clock_skew_detected',
    entityType: 'PanicEvent',
    entityId: panicEvent.id,
    metadata: {
      clockSkewS: skew.clockSkewS,
      deviceRaw: skew.capturedAtDeviceRaw.toISOString(),
      applied: skew.capturedAt.toISOString(),
    },
  });
}

// --- em createSubEvent(): remover a guarda e usar o mesmo util ---
const skewSub = resolveCapturedAt(dto.capturedAt);
```

**Arquivo: `.env.example`**

```ini
# SUG-001: tolerancia para SINALIZAR desvio (nunca para recusar)
CLOCK_SKEW_TOLERANCE_S=60
```

**Arquivo: `apps/web/src/pages/PainelEventos.tsx`** - sinalizar no painel

```tsx
// apps/web/src/pages/PainelEventos.tsx
{evento.clockSkewS != null && Math.abs(evento.clockSkewS) > 60 && (
  <span title={`Relogio do aparelho com desvio de ${evento.clockSkewS}s`}>
    Horario do aparelho desajustado
  </span>
)}
```

### Pre-requisito de infraestrutura

Sincronizar NTP (*Network Time Protocol*, protocolo de tempo em rede) nos containers. Ver EXP-008.

### Teste de aceite

| # | Passo | Esperado |
|---|---|---|
| 1 | Celular com data +10 min, acionar | Evento **criado**; `clockSkewS ~ 600` |
| 2 | Celular com data +2 dias, acionar | Criado; `capturedAt` = horario do servidor |
| 3 | `capturedAt` ilegivel (`"abc"`) | Criado com horario do servidor |
| 4 | Subevento com relogio adiantado | Rastro **atualizado** |
| 5 | Conferir `AuditLog` | `clock_skew_detected` presente |

---

## F2.S2.P2 - SUG-002 - Audio do acionamento exposto sem autenticacao

**Severidade:** CRITICA · **Evidencia:** `apps/backend/src/panic-events/panic-events.controller.ts`,
funcao `buildAudioUrl` + `diskStorage` em `uploads/panic-audio` servido como estatico.

A gravacao de 30 s do ambiente de uma vitima de violencia domestica fica acessivel a quem tiver a URL -
que trafega em JSON, logs, cache de navegador e historico de proxy. Risco **a integridade fisica** da
vitima e violacao do Art. 11 da LGPD (dado pessoal sensivel).

### Correcao

**Arquivo: `apps/backend/src/main.ts`** - remover o servir estatico

```ts
// apps/backend/src/main.ts
// REMOVER (SUG-002): expunha audio de emergencia sem autenticacao
// app.useStaticAssets(join(process.cwd(), 'uploads'), { prefix: '/uploads/' });
```

**Arquivo: `apps/backend/prisma/schema.prisma`**

```prisma
model PanicEvent {
  // ...
  /// SUG-002: nome do arquivo no volume, NUNCA uma URL publica.
  audioFilename String?
}
```

**Arquivo: `apps/backend/src/panic-events/panic-audio.service.ts` (NOVO)**

```ts
// apps/backend/src/panic-events/panic-audio.service.ts
import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { createReadStream, existsSync } from 'fs';
import { join, basename } from 'path';
import { isStaff, isCuidador } from '../auth/profile';

const AUDIO_DIR = process.env.PANIC_AUDIO_DIR ?? '/data/panic-audio';

@Injectable()
export class PanicAudioService {
  constructor(private readonly prisma: PrismaService, private readonly audit: AuditService) {}

  /** Decide se o solicitante tem vinculo legitimo com o evento. */
  private async canListen(viewerId: string, eventId: string) {
    const ev = await this.prisma.panicEvent.findUnique({
      where: { id: eventId },
      select: { id: true, userId: true, eventType: true, audioFilename: true },
    });
    if (!ev?.audioFilename) throw new NotFoundException('Audio nao encontrado');

    if (ev.userId === viewerId) return { ev, as: 'TITULAR' };

    const viewer = await this.prisma.user.findUnique({
      where: { id: viewerId }, select: { role: true, accountStatus: true },
    });
    if (viewer?.accountStatus !== 'ACTIVE') throw new NotFoundException('Audio nao encontrado');
    if (isStaff(viewer)) return { ev, as: 'STAFF' };

    const vinculo = await this.prisma.emergencyContact.findFirst({
      where: { userId: ev.userId, contactUserId: viewerId, status: 'ATIVO' },
      select: { id: true },
    });
    if (vinculo) return { ev, as: 'CONTACT' };

    if (ev.eventType === 'HEALTH' && isCuidador(viewer)) {
      const link = await this.prisma.caregiverHealthUser.findFirst({
        where: { healthUserId: ev.userId, caregiverProfile: { userId: viewerId } },
        select: { id: true },
      });
      if (link) return { ev, as: 'CAREGIVER' };
    }
    // Nao revelar que o audio existe
    throw new NotFoundException('Audio nao encontrado');
  }

  async stream(viewerId: string, eventId: string) {
    const { ev, as } = await this.canListen(viewerId, eventId);

    // basename impede path traversal (ex.: "../../etc/passwd")
    const caminho = join(AUDIO_DIR, basename(ev.audioFilename!));
    if (!existsSync(caminho)) throw new NotFoundException('Audio nao encontrado');

    // CADA escuta e auditada: valor probatorio e prestacao de contas
    await this.audit.create(viewerId, {
      action: 'panic_audio_listened',
      entityType: 'PanicEvent',
      entityId: eventId,
      metadata: { as, filename: basename(ev.audioFilename!) },
    });

    return createReadStream(caminho);
  }
}
```

**Arquivo: `apps/backend/src/panic-events/panic-events.controller.ts`**

```ts
// apps/backend/src/panic-events/panic-events.controller.ts
@Get(':id/audio')
@ApiOperation({ summary: 'Transmite o audio do evento (exige vinculo com o evento)' })
async getAudio(@Request() req: any, @Param('id') id: string, @Res() res: Response) {
  const stream = await this.panicAudio.stream(req.user.id, id);
  res.setHeader('Content-Type', 'audio/mp4');
  res.setHeader('Cache-Control', 'no-store, private');   // nao cachear dado sensivel
  res.setHeader('X-Content-Type-Options', 'nosniff');
  stream.pipe(res);
}
```

### Teste de aceite

| # | Passo | Esperado |
|---|---|---|
| 1 | Abrir URL antiga `/uploads/panic-audio/...` | 404 |
| 2 | `GET /panic-events/:id/audio` sem token | 401 |
| 3 | Mesmo endpoint como contato ATIVO | 200, audio toca |
| 4 | Como contato INATIVO | 404 |
| 5 | Como cuidador em evento PANIC | 404 (so HEALTH) |
| 6 | `?id=../../etc/passwd` | 404, sem leitura fora do diretorio |
| 7 | Conferir `AuditLog` | `panic_audio_listened` por escuta |

---

## F2.S2.P3 - SUG-003 - Host Header Injection em `buildAudioUrl`

**Severidade:** CRITICA · **Evidencia:** `panic-events.controller.ts`

```ts
const host = forwardedHost || req.headers.host;   // confia no cliente
const baseUrl = process.env.BASE_URL || `${protocol}://${host}`;
```

Atacante envia `X-Forwarded-Host: evil.com` e o sistema **persiste** URL hostil, que sera clicada pelo
operador no painel.

### Correcao

**Arquivo: `apps/backend/src/common/base-url.ts` (NOVO)**

```ts
// apps/backend/src/common/base-url.ts
/** Unica fonte da URL base. NUNCA derivar de cabecalho do cliente (SUG-003). */
export function resolveBaseUrl(): string {
  const base = (process.env.BASE_URL ?? '').trim().replace(/\/+$/, '');
  if (!base) {
    if (process.env.NODE_ENV === 'production') {
      throw new Error('BASE_URL obrigatoria em producao (SUG-003).');
    }
    return 'http://localhost:3000';
  }
  return base;
}
```

Com F2.S2.P2 aplicado, `buildAudioUrl` deixa de existir (o backend passa a guardar apenas
`audioFilename`). Onde ainda for preciso montar URL absoluta (ex.: `app-releases`), usar
`resolveBaseUrl()`.

**Arquivo: `apps/backend/src/main.ts`**

```ts
// apps/backend/src/main.ts
import { resolveBaseUrl } from './common/base-url';
resolveBaseUrl(); // falha no boot se BASE_URL ausente em producao
app.set('trust proxy', 1); // ver tambem SUG-033
```

---

## F2.S2.P4 - SUG-004 - Extensao derivada do nome original, sem allowlist

**Severidade:** CRITICA · **Evidencia:** `panic-events.controller.ts`

```ts
const extension = extname(file.originalname || '') || '.m4a';
```

Aceita `.php`, `.html`, `.svg`. Combinado com diretorio estatico, abre XSS armazenado e, em Nginx mal
configurado, execucao remota.

### Correcao

**Arquivo: `apps/backend/src/panic-events/audio-upload.config.ts` (NOVO)**

```ts
// apps/backend/src/panic-events/audio-upload.config.ts
import { randomUUID } from 'crypto';
import { diskStorage } from 'multer';
import { UnsupportedMediaTypeException } from '@nestjs/common';

const MIME_PERMITIDOS: Record<string, string> = {
  'audio/mp4': '.m4a', 'audio/x-m4a': '.m4a', 'audio/aac': '.aac',
  'audio/mpeg': '.mp3', 'audio/ogg': '.ogg',  'audio/wav': '.wav',
  'audio/x-wav': '.wav', 'audio/webm': '.webm',
};

export const panicAudioStorage = diskStorage({
  destination: (_req, _file, cb) => cb(null, process.env.PANIC_AUDIO_DIR ?? '/data/panic-audio'),
  filename: (_req, file, cb) => {
    const ext = MIME_PERMITIDOS[file.mimetype];
    // Nome 100% gerado: nada do cliente e herdado
    cb(null, `panic-${randomUUID()}${ext ?? '.bin'}`);
  },
});

export function panicAudioFilter(_req: any, file: any, cb: Function) {
  if (!MIME_PERMITIDOS[file.mimetype]) {
    return cb(new UnsupportedMediaTypeException(
      `Formato nao suportado: ${file.mimetype}. Aceitos: ${Object.keys(MIME_PERMITIDOS).join(', ')}`,
    ), false);
  }
  cb(null, true);
}
```

**Validacao de *magic number*** (assinatura binaria real, pois o `mimetype` e declarado pelo cliente):

```ts
// apps/backend/src/panic-events/audio-magic.util.ts  (NOVO)
import { openSync, readSync, closeSync } from 'fs';

/** Confere a assinatura binaria do arquivo. O MIME do cliente nao e confiavel. */
export function isAudioReal(caminho: string): boolean {
  const fd = openSync(caminho, 'r');
  const buf = Buffer.alloc(12);
  readSync(fd, buf, 0, 12, 0);
  closeSync(fd);

  const ascii = buf.toString('ascii', 4, 8);
  if (ascii === 'ftyp') return true;                         // MP4/M4A
  if (buf.toString('ascii', 0, 4) === 'OggS') return true;   // OGG
  if (buf.toString('ascii', 0, 4) === 'RIFF') return true;   // WAV
  if (buf[0] === 0xff && (buf[1] & 0xe0) === 0xe0) return true; // MP3 frame
  if (buf.toString('ascii', 0, 3) === 'ID3') return true;     // MP3 com tag
  return false;
}
```

### Teste de aceite

| # | Arquivo enviado | Esperado |
|---|---|---|
| 1 | `audio.m4a` valido | 201 |
| 2 | `x.svg` com `mimetype` de audio | 415 (magic number) |
| 3 | `x.php` | 415 |
| 4 | Arquivo de 20 MB | 413 (limite 15 MB) |
| 5 | Nome gravado em disco | `panic-<uuid>.m4a`, sem rastro do nome original |

---

## F2.S2.P5 - SUG-014 - `uploads/` em `process.cwd()` e efemero no container

**Severidade:** ALTA · **Evidencia:** `panic-events.controller.ts`

```ts
const panicAudioUploadDir = join(process.cwd(), 'uploads', 'panic-audio');
```

Sem volume declarado, **todo audio desaparece** no proximo `docker compose up --build`. Perda de prova
material em caso de violencia domestica, com potencial consequencia judicial para a Prefeitura.

### Correcao

**Arquivo: `docker-compose.yml`**

```yaml
services:
  backend:
    environment:
      PANIC_AUDIO_DIR: /data/panic-audio
      AUDIO_RETENTION_DAYS: "365"
    volumes:
      - panic_audio:/data/panic-audio     # SUG-014: persistencia
volumes:
  panic_audio:
    driver: local
```

**Arquivo: `apps/backend/src/panic-events/audio-retention.job.ts` (NOVO)**

```ts
// apps/backend/src/panic-events/audio-retention.job.ts
// LGPD exige prazo definido de retencao. Expurgo diario de audio vencido.
@Cron('0 3 * * *')
async expurgarAudiosVencidos() {
  const dias = Number(process.env.AUDIO_RETENTION_DAYS ?? 365);
  const limite = new Date(Date.now() - dias * 86_400_000);

  const vencidos = await this.prisma.panicEvent.findMany({
    where: { createdAt: { lt: limite }, audioFilename: { not: null } },
    select: { id: true, audioFilename: true },
  });

  for (const ev of vencidos) {
    try {
      await unlink(join(AUDIO_DIR, basename(ev.audioFilename!)));
    } catch { /* arquivo ja ausente: segue */ }
    await this.prisma.panicEvent.update({
      where: { id: ev.id },
      data: { audioFilename: null, audioUrl: null },
    });
    await this.audit.create('system', {
      action: 'panic_audio_purged', entityType: 'PanicEvent',
      entityId: ev.id, metadata: { retentionDays: dias },
    });
  }
}
```

> **Medio prazo:** migrar para F2.S4/MinIO com *server-side encryption* e URL assinada de curta duracao.

---

## F2.S2.P6 - SUG-029 - `accountStatus` nao e verificado no acionamento

**Severidade:** CRITICA · **Evidencia:** `panic-events.service.ts` + `auth/profile.ts`

```ts
// panic-events.service.ts - accountStatus AUSENTE no select
select: { role: true, service: true },
```

```ts
// auth/profile.ts
export function canTriggerOwnAlert(u) { return isTitular(u); }   // nao olha status
```

Mas `panic-event-room.service.ts` revalida **duas vezes** (`accountStatus !== 'ACTIVE'`). Essa assimetria
**prova que o `JwtAuthGuard` nao valida status**. Logo: titular `PENDING`, `REJECTED` ou `INACTIVE` com
JWT valido **consegue acionar o SAMU municipal**. Combinado com SUG-007
(`accountStatus @default(ACTIVE)`), o vetor e: auto-cadastro -> conta ativa -> acionamento de ambulancia.

### Correcao - defesa em profundidade (3 camadas)

**1) `apps/backend/src/auth/profile.ts`**

```ts
// apps/backend/src/auth/profile.ts
export type ProfileUser = {
  role: UserRole | string;
  service?: UserService | string | null;
  contact?: boolean | null;
  accountStatus?: string | null;     // SUG-029
};

export function isActive(u: ProfileUser | null | undefined): boolean {
  return u?.accountStatus === 'ACTIVE';
}

/** Alerta proprio: so titular ATIVO. */
export function canTriggerOwnAlert(u: ProfileUser | null | undefined): boolean {
  return isTitular(u) && isActive(u);
}
```

**2) `apps/backend/src/panic-events/panic-events.service.ts`**

```ts
const currentUser = await this.prisma.user.findUnique({
  where: { id: userId },
  select: { role: true, service: true, accountStatus: true },  // SUG-029
});
if (!canTriggerOwnAlert(currentUser)) {
  throw new ForbiddenException(
    currentUser?.accountStatus === 'PENDING'
      ? 'Cadastro em analise. Em emergencia, ligue 190 ou 192.'
      : 'Somente o perfil titular ativo pode acionar eventos de panico ou saude.',
  );
}
```

> Mensagem orienta o canal alternativo: ergonomia que salva vida.

**3) `apps/backend/src/auth/jwt-auth.guard.ts`** - barreira global

```ts
// apps/backend/src/auth/jwt-auth.guard.ts
// Elimina a classe inteira de bug: nenhuma rota autenticada
// aceita conta fora de ACTIVE.
handleRequest(err: any, user: any, info: any, ctx: ExecutionContext) {
  const u = super.handleRequest(err, user, info, ctx);
  if (u?.accountStatus && u.accountStatus !== 'ACTIVE') {
    throw new ForbiddenException('Conta indisponivel.');
  }
  return u;
}
```

Complemento obrigatorio: **revogar refresh tokens** ao mover a conta para `REJECTED` ou `INACTIVE`.

```ts
// apps/backend/src/users/users.service.ts
async setAccountStatus(adminId: string, userId: string, status: AccountStatus) {
  const r = await this.prisma.user.update({
    where: { id: userId },
    data: { accountStatus: status, approvedById: adminId, approvedAt: new Date() },
  });
  if (status !== 'ACTIVE') {
    await this.prisma.refreshToken.deleteMany({ where: { userId } }); // encerra sessoes
  }
  return r;
}
```

### Teste de aceite

| # | Passo | Esperado |
|---|---|---|
| 1 | Titular `PENDING` aciona | 403 com orientacao 190/192 |
| 2 | Titular `ACTIVE` aciona | 201 |
| 3 | Desativar conta com JWT em uso | Proxima chamada 403 |
| 4 | Desativar conta e usar refresh | Falha (token revogado) |
| 5 | CUIDADOR aciona alerta proprio | 403 (RN-006) |

---

## F2.S2.P7 - SUG-030 - `allocatePublicCode`: concorrencia leva a HTTP 500

**Severidade:** ALTA · **Evidencia:** `panic-events.service.ts` + `panic-event-code.ts`

```ts
for (let attempt = 0; attempt < 5; attempt += 1) {
  const count = await this.prisma.panicEvent.count({ where: { publicCode: { startsWith: prefix } } });
  const code = composePublicCode(prefix, count + 1 + attempt);
  const taken = await this.prisma.panicEvent.findUnique({ where: { publicCode: code } });
  if (!taken) return code;
}
throw new BadRequestException('Nao foi possivel gerar o codigo do evento');
```

Tres defeitos encadeados:

**(a) TOCTOU** (*Time-Of-Check To Time-Of-Use*, verificar e usar em instantes distintos): o codigo e
verificado livre, **devolvido**, e so entao usado no `create()`. Duas requisicoes simultaneas obtem o
mesmo codigo; a segunda falha no `INSERT` com `P2002` **sem tratamento** -> **HTTP 500 e alerta perdido**.

**(b) `count` como sequencia regride.** Expurgo LGPD ou limpeza de teste reduz `count`, e as 5 tentativas
(incremento de 1 em 1) colidem sistematicamente.

**(c) Teto rigido.** `composePublicCode` faz `Math.min(9999, ...)`. No evento 10.000 do dia a sequencia
trava e o sistema **recusa salvar socorro** - exatamente em desastre de massa, quando mais importa.

Probabilidade de colisao (aproximacao do paradoxo do aniversario):

$$P_{col} \approx 1 - e^{-\frac{k(k-1)}{2M}}$$

Onde:
- $$P_{col}$$ = probabilidade de ao menos uma colisao;
- $$k$$ = eventos gerados na mesma janela temporal;
- $$M$$ = espaco de codigos disponiveis no dia;
- $$e$$ = numero de Euler (aprox. 2,71828).

### Correcao

**Arquivo: `apps/backend/prisma/migrations/<ts>_panic_code_counter/migration.sql` (NOVO)**

```sql
-- SUG-030: sequencia atomica por dia, imune a TOCTOU e a expurgo
CREATE TABLE IF NOT EXISTS panic_code_counter (
  prefix     char(6)     PRIMARY KEY,
  seq        integer     NOT NULL DEFAULT 0,
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Garantia de unicidade (conferir se ja existe no schema)
CREATE UNIQUE INDEX IF NOT EXISTS panic_event_public_code_uk
  ON "PanicEvent" (public_code);
```

**Arquivo: `apps/backend/src/panic-events/panic-events.service.ts`**

```ts
// apps/backend/src/panic-events/panic-events.service.ts

/** UPSERT atomico: nenhuma janela entre ler e incrementar. */
private async nextSeq(prefix: string): Promise<number> {
  const rows = await this.prisma.$queryRaw<{ seq: number }[]>`
    INSERT INTO panic_code_counter (prefix, seq) VALUES (${prefix}, 1)
    ON CONFLICT (prefix)
      DO UPDATE SET seq = panic_code_counter.seq + 1, updated_at = now()
    RETURNING seq`;
  return Number(rows[0].seq);
}

/** Fallback irrecusavel: sufixo base36 do timestamp. Nunca recusa o socorro. */
private fallbackCode(prefix: string): string {
  return `${prefix}X${Date.now().toString(36).slice(-4).toUpperCase()}`;
}

private async createWithCode(data: any) {
  const prefix = yymmddPrefix();
  for (let i = 0; i < 3; i += 1) {
    const seq = await this.nextSeq(prefix);
    const publicCode = seq <= 9999 ? composePublicCode(prefix, seq) : this.fallbackCode(prefix);
    try {
      return await this.prisma.panicEvent.create({
        data: { ...data, publicCode },
        select: panicEventSelect,
      });
    } catch (e: any) {
      if (e?.code !== 'P2002') throw e;   // so retenta colisao de unicidade
      this.logger.warn(`createWithCode: colisao em ${publicCode}, tentativa ${i + 1}/3`);
    }
  }
  // Ultima barreira: jamais perder o alerta
  return this.prisma.panicEvent.create({
    data: { ...data, publicCode: this.fallbackCode(prefix) },
    select: panicEventSelect,
  });
}
```

> `checkDigit` em `panic-event-code.ts` retorna `0` quando a entrada nao casa `/^\d{10}$/`. O fallback
> alfanumerico nao tem digito verificador - sinalizar na interface do operador que esse codigo e de
> contingencia.

### Teste de aceite

| # | Passo | Esperado |
|---|---|---|
| 1 | 50 POST simultaneos (`k6`/`ab`) | 50 codigos unicos, **nenhum 500** |
| 2 | Apagar 10 eventos do dia e acionar | Sem colisao (contador nao regride) |
| 3 | Forcar `seq = 10000` | Codigo de contingencia, evento criado |
| 4 | Validar digito de 100 codigos | Modulo 11 correto |
| 5 | Virada de dia 23:59 -> 00:01 | Prefixo muda, `America/Sao_Paulo` |
