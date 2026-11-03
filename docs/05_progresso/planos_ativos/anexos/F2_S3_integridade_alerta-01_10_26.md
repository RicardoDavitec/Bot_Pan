Perfeito, professor Ricardo! Aqui estão os cinco anexos restantes, prontos para gravar nos caminhos indicados. Mantive o padrão da SKILL: cada anexo detalha as tarefas `Sx.Py` do plano, com **caminho e nome do arquivo** do repositório em cada corte de código.

---

## `docs/05_progresso/planos_ativos/anexos/F2_S2_seguranca_vida-01_10_26.md`

````markdown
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
````

---

## `docs/05_progresso/planos_ativos/anexos/F2_S3_integridade_alerta-01_10_26.md`

````markdown
# F2.S3 - Onda 2 - Integridade do alerta

> Anexo do plano `auditoria_corretiva_botpan-01_10_26-10_32.md` - fase F2.S3
> Achados: SUG-025, SUG-026, SUG-027, SUG-031, SUG-037, SUG-039, SUG-009

---

## F2.S3.P1 - SUG-025 - Visualizar nao e reconhecer

**Severidade:** CRITICA - **o achado mais grave da auditoria**
**Evidencia:** `apps/backend/src/panic-events/panic-events.service.ts`, metodo `markAsRead`

```ts
const shouldAcknowledge = panicEvent.status === 'OPEN';
await this.prisma.panicEvent.update({
  data: {
    status: shouldAcknowledge ? 'ACKNOWLEDGED' : panicEvent.status,
    recognizedAt: shouldAcknowledge ? now : undefined,
  },
});
```

O contato **abre a tela** -> o sistema conclui que o alerta **foi reconhecido**.

Cenario real: 3h da manha, a irma em outra cidade e acordada pelo push, toca por reflexo, a tela abre, ela
volta a dormir. O evento sai da fila de "nao reconhecidos" do painel. **Ninguem vai.**

Duas rotas concorrentes, com semanticas divergentes:

| Rota | Gatilho | `responseTimeS` | Auditoria | Permite recusar |
|---|---|:---:|:---:|:---:|
| `markAsRead` | abrir a tela (passivo) | nao | sim | nao |
| `acknowledgeAlert` | botao explicito | sim | nao | sim (`REJECTED`) |

**Beco sem saida logico:** se `markAsRead` ja marcou `ACKNOWLEDGED` e o contato depois clica em "nao posso
atender", o registro em `panicEventAcknowledge` fica `REJECTED` mas o status do evento **permanece
`ACKNOWLEDGED`**:

```ts
if (panicEvent.status === 'OPEN' && status === 'ACKNOWLEDGED') { ... }
// REJECTED nunca rebaixa o status -> estado inconsistente permanente
```

### Correcao - separar os quatro conceitos

**Arquivo: `apps/backend/prisma/schema.prisma`**

```prisma
enum EventStatus {
  OPEN           // criado, ninguem assumiu
  ACKNOWLEDGED   // alguem DECLAROU que vai agir
  IN_PROGRESS    // socorro em deslocamento
  CLOSED
  CANCELED       // trote ou acionamento acidental confirmado
}

model PanicEvent {
  status          EventStatus @default(OPEN)
  /// SUG-025: primeira visualizacao. NAO altera status.
  firstViewedAt   DateTime?
  firstViewedById String?
  acknowledgedAt  DateTime?   // ver SUG-015 (renomeia recognizedAt)
  acknowledgedById String?
}
```

**Arquivo: `apps/backend/src/panic-events/panic-events.service.ts`**

```ts
// --- markAsRead: NAO toca em status ---
async markAsRead(contactUserId: string, panicEventId: string) {
  // ... validacoes de vinculo existentes (manter) ...

  const receipt = await this.prisma.panicEventReadReceipt.upsert({ /* como esta hoje */ });

  // SUG-025: visualizacao e visualizacao. Nada mais.
  await this.prisma.panicEvent.update({
    where: { id: panicEventId },
    data: {
      firstViewedAt:   panicEvent.firstViewedAt ?? now,
      firstViewedById: panicEvent.firstViewedById ?? contactUserId,
      // status: INTOCADO
    },
  });

  // ... notification log, auditoria, SSE, push reverso (manter) ...
  return receipt;
}

// --- acknowledgeAlert: autoridade UNICA sobre ACKNOWLEDGED ---
async acknowledgeAlert(
  contactUserId: string, panicEventId: string,
  status: 'ACKNOWLEDGED' | 'REJECTED' = 'ACKNOWLEDGED',
) {
  // ... validacao de contato ATIVO (manter) ...
  const now = new Date();
  const responseTimeS = Math.round((now.getTime() - panicEvent.createdAt.getTime()) / 1000);

  const ack = await this.prisma.panicEventAcknowledge.upsert({ /* como esta hoje */ });

  if (status === 'ACKNOWLEDGED' && panicEvent.status === 'OPEN') {
    await this.prisma.panicEvent.update({
      where: { id: panicEventId },
      data: { status: 'ACKNOWLEDGED', acknowledgedAt: now, acknowledgedById: contactUserId },
    });
  }

  if (status === 'REJECTED') {
    // SUG-025: recusa sem outro reconhecimento devolve o evento a fila E ESCALA
    const outrosAck = await this.prisma.panicEventAcknowledge.count({
      where: { panicEventId, status: 'ACKNOWLEDGED', NOT: { contactUserId } },
    });
    if (outrosAck === 0 && panicEvent.status === 'ACKNOWLEDGED') {
      await this.prisma.panicEvent.update({
        where: { id: panicEventId },
        data: { status: 'OPEN', acknowledgedAt: null, acknowledgedById: null },
      });
      await this.escalation.escalateToOperator(panicEventId, 'all_contacts_rejected');
    }
  }

  // SUG-025: faltava auditoria nesta rota
  await this.auditService.create(contactUserId, {
    action: status === 'REJECTED' ? 'panic_event_rejected_by_contact'
                                  : 'panic_event_acknowledged_by_contact',
    entityType: 'PanicEvent', entityId: panicEventId,
    metadata: { responseTimeS, status },
  });

  this.emitLiveEvent(await this.prisma.panicEvent.findUnique({
    where: { id: panicEventId }, select: panicEventSelect,
  }));
  return { ...ack, responseTimeS };
}
```

**Arquivo: `apps/mobile/src/screens/ReceivedEventScreen.tsx`** - acao explicita

```tsx
// apps/mobile/src/screens/ReceivedEventScreen.tsx
// Abrir a tela NAO reconhece. O contato precisa declarar.
<Button title="Estou indo ajudar"
        onPress={() => api.post(`/panic-events/${id}/acknowledge`, { status: 'ACKNOWLEDGED' })} />
<Button title="Nao posso atender agora"
        onPress={() => api.post(`/panic-events/${id}/acknowledge`, { status: 'REJECTED' })} />
```

**Arquivo: `apps/web/src/pages/PainelEventos.tsx`** - colunas distintas

```tsx
// Visualizado != Reconhecido. Operador precisa ver os dois eixos.
<td>{ev.firstViewedAt ? formatar(ev.firstViewedAt) : '-'}</td>
<td>{ev.acknowledgedAt ? formatar(ev.acknowledgedAt) : 'NAO RECONHECIDO'}</td>
```

### Teste de aceite

| # | Passo | Esperado |
|---|---|---|
| 1 | Contato abre a tela do evento | `status` permanece `OPEN`; `firstViewedAt` preenchido |
| 2 | Contato toca "Estou indo" | `ACKNOWLEDGED` + `responseTimeS` |
| 3 | Unico contato recusa apos reconhecer | Volta a `OPEN` e escala ao operador |
| 4 | Dois contatos: um recusa, outro reconheceu | Permanece `ACKNOWLEDGED` |
| 5 | Painel | Colunas Visualizado e Reconhecido separadas |

---

## F2.S3.P2 - SUG-026 - `getNotificationStatus` mente para a vitima

**Severidade:** CRITICA (defeito de **confianca**) · **Evidencia:** `panic-events.service.ts`

```ts
return contacts.map((contact) => ({
  ...
  received: true,        // LITERAL, sempre verdadeiro
  readAt: readByUserId.get(contact.contactUserId) ?? null,
}));
```

A vitima ve "recebido" para todos - inclusive para o contato com `sms_no_valid_phone`,
`contact_user_without_device_token` ou `sms_send_failed`. O dado verdadeiro **existe** em
`panicNotificationLog`, a 15 linhas de distancia, e nao e consultado.

A pessoa em risco decide **esperar em vez de fugir ou ligar 190** com base em informacao falsa.

### Correcao

```ts
// apps/backend/src/panic-events/panic-events.service.ts
async getNotificationStatus(ownerUserId: string, panicEventId: string) {
  await this.ensureOwnedEvent(ownerUserId, panicEventId);

  const contacts = await this.prisma.emergencyContact.findMany({
    where: { userId: ownerUserId, status: 'ATIVO' },
    select: { id:true, displayName:true, contactUserId:true,
              contactUser: { select: { name: true } } },
    orderBy: { createdAt: 'asc' },
  });

  const logs = await this.prisma.panicNotificationLog.findMany({
    where: { panicEventId, targetContactId: { in: contacts.map(c => c.id) } },
    select: { targetContactId:true, attemptType:true, success:true, error:true, createdAt:true },
  });

  const receipts = await this.prisma.panicEventReadReceipt.findMany({
    where: { panicEventId, contactUserId: { in: contacts.map(c => c.contactUserId) } },
    select: { contactUserId: true, readAt: true },
  });
  const readByUserId = new Map(receipts.map(r => [r.contactUserId, r.readAt]));

  return contacts.map((c) => {
    const
    ### Correcao (continuacao) - `apps/backend/src/panic-events/panic-events.service.ts`

```ts
  return contacts.map((c) => {
    const meus    = logs.filter(l => l.targetContactId === c.id);
    const smsOk   = meus.some(l => l.attemptType === 'SMS_IMMEDIATE' && l.success);
    const pushOk  = meus.some(l => l.attemptType === 'PUSH' && l.success);
    const semToken= meus.some(l => l.attemptType === 'TOKEN_LOOKUP' && !l.success);
    const entregue = smsOk || pushOk;

    return {
      contactId: c.id,
      contactName: c.displayName?.trim() || c.contactUser.name,
      contactUserId: c.contactUserId,
      channels: { sms: smsOk, push: pushOk },
      // SUG-026: status DERIVADO dos logs, nunca literal
      deliveryStatus: entregue ? 'DELIVERED'
                     : (semToken && !smsOk) ? 'FAILED'
                     : meus.length === 0 ? 'PENDING' : 'FAILED',
      failureReason: entregue ? null
                     : (meus.find(l => !l.success)?.error ?? 'unknown'),
      readAt: readByUserId.get(c.contactUserId) ?? null,
    };
  });
}
```

**Arquivo: `apps/mobile/src/screens/PanicActiveScreen.tsx`** - ergonomia que salva vida

```tsx
// apps/mobile/src/screens/PanicActiveScreen.tsx
{status.map((s) => (
  <View key={s.contactId}>
    <Text>{s.contactName}</Text>
    {s.deliveryStatus === 'DELIVERED' && <Text>Avisado{s.readAt ? ' e visualizado' : ''}</Text>}
    {s.deliveryStatus === 'PENDING'   && <Text>Enviando...</Text>}
    {s.deliveryStatus === 'FAILED'    && (
      <Text style={styles.alerta}>
        Nao conseguimos avisar {s.contactName}. Ligue 190.
      </Text>
    )}
  </View>
))}

{status.every(s => s.deliveryStatus === 'FAILED') && (
  <Button title="LIGAR 190 AGORA" onPress={() => Linking.openURL('tel:190')} />
)}
```

> Para evento HEALTH, o botao de contingencia deve ser `tel:192`.

### Teste de aceite

| # | Cenario | Esperado |
|---|---|---|
| 1 | Contato sem telefone valido | `FAILED` + `sms_no_valid_phone` |
| 2 | Contato sem DeviceToken, com SMS ok | `DELIVERED` via `channels.sms` |
| 3 | Gateway SMS fora e sem token | `FAILED` e botao 190 visivel |
| 4 | Todos entregues | `DELIVERED` em todos |
| 5 | Contato abriu o alerta | `readAt` preenchido |

---

## F2.S3.P3 - SUG-027 - Importacao pelo SAMU fecha a sala de comunicacao

**Severidade:** CRITICA · **Evidencia:** `markImportedBySamu` + `panic-event-room.rules.ts`

```ts
// panic-events.service.ts
data: { status: 'IMPORTADO', samuProtocol, samuAttendanceId }
```

```ts
// panic-event-room.rules.ts
export function canWriteRoom(status: string): boolean {
  return status === 'OPEN' || status === 'ACKNOWLEDGED';
}
```

`'IMPORTADO'` **nao esta na lista**. No instante em que o TARM absorve o evento - **exatamente quando a
ambulancia e despachada e a coordenacao e mais necessaria** - ocorre:

1. `openRoom` lanca `BadRequestException('Evento encerrado. A sala nao aceita novas mensagens.')`;
2. `listRooms` (filtro `status in ['OPEN','ACKNOWLEDGED']`) **remove a sala** da lista do titular;
3. O titular, que esta passando informacao clinica, e **silenciado**.

Dano adicional: `IMPORTADO` **sobrescreve** `ACKNOWLEDGED`, apagando a informacao de que um humano ja
assumira o caso. Dois eixos distintos - **estado do atendimento** e **estado da integracao SAMU** - estao
comprimidos num unico campo.

### Correcao - separar os eixos

**Arquivo: `apps/backend/prisma/schema.prisma`**

```prisma
enum SamuStatus {
  NOT_SENT
  SENT
  IMPORTED     // absorvido pelo TARM
  REFUSED
  DISPATCHED
  CONCLUDED
}

model PanicEvent {
  status     EventStatus @default(OPEN)   // eixo ATENDIMENTO
  samuStatus SamuStatus? @default(NOT_SENT) // eixo INTEGRACAO
  samuProtocol     String?
  samuAttendanceId String?
}
```

**Arquivo: `apps/backend/src/panic-events/panic-event-room.rules.ts`**

```ts
// apps/backend/src/panic-events/panic-event-room.rules.ts
const STATUS_ESCREVIVEIS = ['OPEN', 'ACKNOWLEDGED', 'IN_PROGRESS'] as const;

export function canWriteRoom(status: string): boolean {
  return (STATUS_ESCREVIVEIS as readonly string[]).includes(status);
}

/** SUG-013: janela de pos-atendimento para staff e SAMU registrarem desfecho. */
const POST_CLOSURE_H = Number(process.env.ROOM_POST_CLOSURE_HOURS ?? 72);

export function canWriteAfterClosure(
  status: string, closedAt: Date | null, isStaffActor: boolean,
): boolean {
  if (canWriteRoom(status)) return true;
  if (!isStaffActor || !closedAt) return false;
  return Date.now() - closedAt.getTime() < POST_CLOSURE_H * 3_600_000;
}
```

**Arquivo: `apps/backend/src/panic-events/panic-events.service.ts`**

```ts
// markImportedBySamu: NAO tocar em status
const updated = await this.prisma.panicEvent.update({
  where: { id: panicEventId },
  data: {
    samuStatus: 'IMPORTED',
    samuProtocol: dto.samuProtocol.trim(),
    samuAttendanceId: dto.samuAttendanceId?.trim() || undefined,
    // Status so SOBE, nunca apaga reconhecimento humano
    status: event.status === 'OPEN' ? 'ACKNOWLEDGED' : event.status,
    acknowledgedAt: event.status === 'OPEN' ? new Date() : undefined,
  },
  select: panicEventSelectWithUser,
});
```

**Arquivo: `apps/backend/src/panic-events/panic-event-room.service.ts`**

```ts
// listRooms: incluir IN_PROGRESS
where: {
  status: { in: ['OPEN', 'ACKNOWLEDGED', 'IN_PROGRESS'] },
  userId: { in: ownerIds },
  user: { roomToolEnabled: { not: false } },
},
```

> **Maior retorno sobre esforco de toda a lista:** ~6 linhas desbloqueiam a comunicacao no momento mais
> critico.

### Teste de aceite

| # | Passo | Esperado |
|---|---|---|
| 1 | Importar pelo SAMU e abrir a sala | Sala **escrevivel** |
| 2 | Importar evento `ACKNOWLEDGED` | `status` preservado; `samuStatus=IMPORTED` |
| 3 | `listRooms` do titular pos-importacao | Sala **listada** |
| 4 | Fechar e escrever como contato | Bloqueado (somente leitura) |
| 5 | Fechar e escrever como operador em 72 h | Permitido, mensagem `postClosure` |

---

## F2.S3.P4 - SUG-031 - Subevento sobrescreve a coordenada de origem

**Severidade:** ALTA · **Evidencia:** `createSubEvent`

```ts
data: {
  subEvent: { increment: 1 },
  latitude:  dto.latitude,   // SOBRESCREVE
  longitude: dto.longitude,  // SOBRESCREVE
  capturedAt: new Date(dto.capturedAt),
  addressStreet: dto.addressStreet, // SOBRESCREVE sem backup
  locationTrail: { push: [ ... ] },
}
```

Entendido o desenho (campos de topo = "ultima posicao conhecida"), mas o custo e alto:

1. **Local do acionamento perdido** dos campos consultaveis - e e a prova material em juizo;
2. **Endereco de origem destruido sem backup**: o `locationTrail` guarda so lat/lon, nunca endereco;
3. **`subEvent` tem nome enganoso**: e contador de atualizacoes de posicao;
4. **Sem auditoria** (`createSubEvent` nao chama `auditService`);
5. **Sem coerencia fisica**: ponto espurio joga a vitima a 40 km no mapa do operador.

### Correcao

**Arquivo: `apps/backend/prisma/schema.prisma`**

```prisma
model PanicEvent {
  /// IMUTAVEIS - gravados na criacao, NUNCA atualizados (SUG-031)
  triggerLatitude     Float
  triggerLongitude    Float
  triggerAccuracyM    Float?
  triggerCapturedAt   DateTime
  triggerAddressStreet       String?
  triggerAddressNeighborhood String?
  triggerAddressCity         String?
  triggerAddressState        String?

  /// CORRENTES - atualizados pelo rastreio
  lastLatitude   Float?
  lastLongitude  Float?
  lastAccuracyM  Float?
  lastCapturedAt DateTime?
  lastAddressStreet String?

  /// Contador de atualizacoes de posicao (ex-subEvent)
  trackingUpdates Int @default(0)
}
```

**Arquivo: `apps/backend/src/panic-events/panic-events.service.ts`**

```ts
async createSubEvent(userId: string, id: string, dto: CreateSubEventDto) {
  const ownedEvent = await this.ensureOwnedEvent(userId, id);
  if (ownedEvent.status === 'CLOSED') {
    throw new BadRequestException('Evento encerrado nao permite nova atualizacao de posicao.');
  }

  const skew = resolveCapturedAt(dto.capturedAt);          // SUG-001
  const coer = avaliarCoerencia(ownedEvent, dto, skew);     // SUG-037

  const updated = await this.prisma.panicEvent.update({
    where: { id },
    data: {
      trackingUpdates: { increment: 1 },
      // SUG-031: apenas os campos CORRENTES
      lastLatitude: dto.latitude,
      lastLongitude: dto.longitude,
      lastAccuracyM: dto.accuracyM,
      lastCapturedAt: skew.capturedAt,
      lastAddressStreet: dto.addressStreet,
      // trigger* INTOCADOS
      locationTrail: { push: [{
        latitude: dto.latitude, longitude: dto.longitude,
        accuracyM: dto.accuracyM, capturedAt: skew.capturedAt.toISOString(),
        source: dto.source ?? 'LIVE',        // SUG-021
        suspect: coer.suspect,               // SUG-037
        speedKmh: coer.speedKmh,
      }] },
    },
    select: panicEventSelect,
  });

  // SUG-037: auditoria que faltava na cadeia de custodia do rastreio
  await this.auditService.create(userId, {
    action: 'panic_event_location_updated',
    entityType: 'PanicEvent', entityId: id,
    metadata: {
      trackingUpdates: updated.trackingUpdates,
      latitude: dto.latitude, longitude: dto.longitude,
      accuracyM: dto.accuracyM, source: dto.source ?? 'LIVE',
      speedKmh: coer.speedKmh, suspect: coer.suspect,
      clockSkewS: skew.clockSkewS,
    },
  });

  this.emitLiveEvent(updated);
  return updated;
}
```

**Migration de dados** (preencher `trigger*` a partir do primeiro ponto do trail):

```sql
-- apps/backend/prisma/migrations/<ts>_split_trigger_last/migration.sql
UPDATE "PanicEvent" SET
  trigger_latitude   = COALESCE((location_trail->0->>'latitude')::float,  latitude),
  trigger_longitude  = COALESCE((location_trail->0->>'longitude')::float, longitude),
  trigger_captured_at= COALESCE((location_trail->0->>'capturedAt')::timestamptz, captured_at),
  last_latitude = latitude, last_longitude = longitude, last_captured_at = captured_at
WHERE trigger_latitude IS NULL;
```

---

## F2.S3.P5 - SUG-037 - Coerencia fisica do rastro

Validacao por velocidade implicita entre dois pontos consecutivos:

$$v = \frac{d(P_1,P_2)}{\Delta t} \cdot 3{,}6$$

Onde:
- $$v$$ = velocidade implicita em quilometros por hora;
- $$d(P_1,P_2)$$ = distancia em metros entre o ponto anterior $$P_1$$ e o novo $$P_2$$;
- $$\Delta t$$ = intervalo em segundos entre as capturas;
- $$3{,}6$$ = fator de conversao de metros por segundo para quilometros por hora.

Distancia pela formula de Haversine:

$$d = 2R \arcsin\left(\sqrt{\sin^2\!\left(\frac{\Delta\varphi}{2}\right) + \cos\varphi_1\cos\varphi_2\sin^2\!\left(\frac{\Delta\lambda}{2}\right)}\right)$$

Onde:
- $$R$$ = raio medio da Terra (6.371.000 m);
- $$\varphi_1, \varphi_2$$ = latitudes dos dois pontos em radianos;
- $$\Delta\varphi$$ = diferenca de latitude em radianos;
- $$\Delta\lambda$$ = diferenca de longitude em radianos;
- $$\arcsin$$ = arco-seno; $$\sin, \cos$$ = seno e cosseno.

**Arquivo: `apps/backend/src/panic-events/geo-coherence.util.ts` (NOVO)**

```ts
// apps/backend/src/panic-events/geo-coherence.util.ts
const R = 6_371_000;
const LIMITE_KMH = Number(process.env.TRACK_MAX_SPEED_KMH ?? 200);

export function haversineM(a: Ponto, b: Ponto): number {
  const rad = (g: number) => (g * Math.PI) / 180;
  const dLat = rad(b.lat - a.lat), dLon = rad(b.lon - a.lon);
  const h = Math.sin(dLat/2)**2 +
            Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLon/2)**2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

/** NUNCA descarta o ponto: apenas sinaliza. Dado degradado > dado ausente. */
export function avaliarCoerencia(anterior: any, novo: any, skew: any) {
  if (anterior?.lastLatitude == null) return { speedKmh: null, suspect: false };
  const dtS = Math.max(1,
    (skew.capturedAt.getTime() - new Date(anterior.lastCapturedAt).getTime()) / 1000);
  const dM = haversineM(
    { lat: anterior.lastLatitude, lon: anterior.lastLongitude },
    { lat: novo.latitude,         lon: novo.longitude },
  );
  const speedKmh = (dM / dtS) * 3.6;
  return { speedKmh: Math.round(speedKmh), suspect: speedKmh > LIMITE_KMH };
}
```

---

## F2.S3.P6 - SUG-039 - Worker de escalonamento por SLA

A modelagem **ja tem** `panicEscalationLog` com `stage`, `slaSeconds`, `scheduledFor`, `executedAt` e
`status`. Falta o executor.

Retentativa com *backoff* exponencial:

$$t_n = t_0 \cdot 2^{\,n}$$

Onde $$t_n$$ = espera antes da tentativa $$n$$; $$t_0$$ = base em segundos (2); $$n$$ = numero da
tentativa, limitado a 5.

**Arquivo: `apps/backend/src/notifications/escalation.worker.ts` (NOVO)**

```ts
// apps/backend/src/notifications/escalation.worker.ts
const SLA_CONTATO_S  = Number(process.env.SLA_CONTACT_ACK_S ?? 60);
const SLA_OPERADOR_S = Number(process.env.SLA_OPERATOR_ACK_S ?? 180);

@Cron('*/15 * * * * *')   // a cada 15 s
async verificarSlaReconhecimento() {
  const agora = Date.now();

  const pendentes = await this.prisma.panicEvent.findMany({
    where: { status: 'OPEN', createdAt: { lt: new Date(agora - SLA_CONTATO_S * 1000) } },
    select: { id:true, userId:true, eventType:true, createdAt:true, publicCode:true },
  });

  for (const ev of pendentes) {
    const idadeS = Math.round((agora - ev.createdAt.getTime()) / 1000);

    // Estagio 1: nenhum contato reconheceu em SLA_CONTATO_S -> avisar operador
    if (!await this.jaExecutou(ev.id, 'OPERATOR_ALARM')) {
      await this.escalateToOperator(ev.id, 'contact_sla_expired');
      await this.registrar(ev, 'OPERATOR_ALARM', SLA_CONTATO_S, 'DONE');
      continue;
    }

    // Estagio 2: operador tambem nao assumiu -> contingencia telefonica
    if (idadeS > SLA_OPERADOR_S && !await this.jaExecutou(ev.id, 'PSTN_FALLBACK')) {
      // HEALTH -> 192 (SAMU) | PANIC -> 190 (PM)
      await this.pstn.alertar(ev, ev.eventType === 'HEALTH' ? '192' : '190');
      await this.registrar(ev, 'PSTN_FALLBACK', SLA_OPERADOR_S, 'DONE');
    }
  }
}
```

Metrica de acompanhamento (Tempo Medio de Reconhecimento):

$$TMR = \frac{1}{n}\sum_{i=1}^{n}\left(t_{ack,i} - t_{created,i}\right)$$

Onde $$TMR$$ = tempo medio; $$n$$ = eventos do periodo; $$t_{ack,i}$$ e $$t_{created,i}$$ = instantes de
reconhecimento e de criacao do evento $$i$$; $$\sum$$ = somatorio.

---

## F2.S3.P7 - SUG-009 - SSE em `Subject` de memoria quebra com multiplas replicas

**Evidencia:** `panic-events.service.ts`

```ts
readonly events$ = new Subject<Record<string, unknown>>();
```

Dois defeitos: (a) operador ligado a replica A nao recebe evento criado na replica B; (b) `Subject` nao
tem *replay* - 10 s de queda de rede ou um *rolling update* perdem eventos para sempre.

### Correcao - barramento via `LISTEN/NOTIFY` do PostgreSQL (ja disponivel)

```ts
// apps/backend/src/panic-events/event-bus.service.ts  (NOVO)
@Injectable()
export class EventBusService implements OnModuleInit {
  // ReplaySubject com janela: cliente reconectado recupera o que perdeu
  readonly events$ = new ReplaySubject<any>(200, 120_000);

  async onModuleInit() {
    this.client = new Client({ connectionString: process.env.DATABASE_URL });
    await this.client.connect();
    await this.client.query('LISTEN panic_events');
    this.client.on('notification', (msg) => {
      if (msg.payload) this.events$.next(JSON.parse(msg.payload));
    });
  }

  async publish(ev: any) {
    await this.prisma.$executeRaw`SELECT pg_notify('panic_events', ${JSON.stringify(ev)})`;
  }
}
```

```ts
// panic-events.controller.ts - suportar Last-Event-ID
@Sse('stream')
stream(@Headers('last-event-id') lastId?: string): Observable<MessageEvent> {
  return this.bus.events$.pipe(
    filter(e => !lastId || e.seq > Number(lastId)),
    map(e => ({ id: String(e.seq), data: e })),
  );
}
```

Complemento: *polling* de reconciliacao de 30 s no painel (cinto **e** suspensorio, dado o carater vital).

> Limite de *payload* do `pg_notify` e 8000 bytes. Enviar apenas `{ id, seq, status, eventType }` e deixar
> o painel buscar o detalhe por `GET /panic-events/:id`.
