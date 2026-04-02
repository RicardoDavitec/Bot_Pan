# 📋 Sessão de Trabalho — 2026-04-02

**Módulo:** Backend (NestJS) + Infraestrutura Git  
**Data:** 2026-04-02  
**Duração estimada:** ~3h  
**Status:** ✅ Encerrada

---

## Sumário Executivo

Sessão de alta produtividade: evolução do projeto `Bot_Pan` da base inicial (Semana 1–2 herdada de sessões anteriores) até a **Semana 3 completa** (Auth JWT, Users CRUD, Contacts com vínculo, Device Tokens). Em paralelo, backup e sincronização git dos 3 projetos-origem (`simp_bot_pan`, `BotPanLea`, `Bot_Pan`) tanto no GitHub quanto em `E:\VS-WSL-Backup`.

**Progresso geral Bot_Pan:** 23/37 itens = 62.2%

---

## Commits da Sessão

### Bot_Pan
| Hash | Descrição |
|------|-----------|
| `a63b609` | base-inicial – monorepo NestJS + Prisma bootstrapped |
| `3138926` | backend bootstrap rodando (`localhost:3001`, Swagger `/docs`) |
| `5e32220` | feature: auth JWT completo (login, register, refresh, logout) |
| `4431c69` | chore: checklist Dia 11 / Semana 3 |
| `bf1e9eb` | feature: users CRUD com JWT |
| `91b856c` | feature: contacts com vínculo automático por email/CPF |
| `66ce4ff` | feature: device tokens (android/ios/web, escopo usuário+contatos) |
| `4fce92c` | feat(scripts): adiciona `backup.sh` para backup local em `E:` |

### simp_bot_pan
| Hash | Descrição |
|------|-----------|
| `e6e7c00` | chore: backup completo – api.js + certificados TLS PMF |
| `48c36f9` | fix(backup): corrige sintaxe `--exclude` para tar |

### BotPanLea
| Hash | Descrição |
|------|-----------|
| `104561e` | feat: initial commit – backup total (incluindo .env dev) |
| `0573d17` | feat(scripts): adiciona `backup.sh` para backup local em `E:` |

---

## O Que Foi Implementado (Bot_Pan — Semana 3)

### Dia 11 — Auth JWT (`src/auth/`)
- `LoginDto`, `RegisterDto` (com campo `name`), `RefreshDto`
- `AuthService`: `login()`, `register()`, `refresh()` (bcrypt hash do token), `logout()` por userId, `generateTokens()`
- `JwtStrategy` + `JwtAuthGuard`
- `AuthController`: `POST /auth/login|register|refresh|logout`
- Seed atualizado: `bcrypt.hash('senha123', 10)` para admin e user

### Dia 12 — Users CRUD (`src/users/`)
- `UsersService` com `userSelect` (exclui `passwordHash`)
- CRUD completo protegido por JWT
- `ensureUniqueFields()` por email e CPF
- DTOs com `class-validator` (não `@nestjs/class-validator`)

### Dia 13 — Contacts (`src/contacts/`)
- CRUD escopado por `ownerUserId` (usuário autenticado)
- `resolveLinkedUserId()`: auto-lookup por CPF ou email na tabela User
- Rejeita auto-link (contato = próprio usuário)
- `contactUser` incluso no select de resposta

### Dia 14 — Device Tokens (`src/device-tokens/`)
- `platform` validado: `android | ios | web`
- `ownerType`: `USER | CONTACT` (CONTACT validado como contato do usuário autenticado)
- Upsert idempotente: atualiza `platform` se token já existe
- `findAll()` retorna tokens do user + todos os seus contatos

---

## Problemas Encontrados e Soluções

| Problema | Solução |
|----------|---------|
| `@nestjs/class-validator` não existe | Usar `class-validator` diretamente |
| `RefreshToken.token` não existe no schema | Corrigido para `tokenHash` + `findFirst` + bcrypt |
| `secretOrKey: undefined` no JwtStrategy | `configService.get<string>(...) \|\| 'default-secret'` + cast `as StrategyOptionsWithoutRequest` |
| `backup.sh` com `-x` conflitando com `tar -c` | Convertido para `--exclude=` antes de passar ao tar |

---

## Decisões Técnicas

- **`class-validator`** (não `@nestjs/class-validator`) — padrão NestJS moderno
- **`tokenHash`** no RefreshToken — tokens sensíveis nunca em plaintext no DB
- **`backup.sh`** replicado para os 3 projetos como padrão único — `BACKUP_EXCLUDE=node_modules,dist,build,coverage`
- **`BotPanLea`** publicado como repo privado GitHub com backup completo incluindo `.env` dev (máquina dev interna)

---

## Estado do Banco / Schema

Tabelas ativas e validadas em runtime:
- `User` → `admin@botpan.local` (ADMIN) e `user@botpan.local` (USER) — senha `senha123`
- `RefreshToken` → `tokenHash`, `userId`, `expiresAt`
- `EmergencyContact` → `ownerUserId`, `contactUserId` (nullable), auto-link por CPF/email
- `DeviceToken` → `ownerType`, `ownerId`, `platform`, `token`
- `PanicEvent`, `PanicNotificationLog`, `PanicEventReadReceipt` → schema pronto, aguardando Semana 4

---

## Backups Realizados

| Projeto | Arquivo em `E:\VS-WSL-Backup` | Tamanho |
|---------|-------------------------------|---------|
| `simp_bot_pan` | `fixbackup_...02_04_26.tar.gz` | 2,1 GB |
| `BotPanLea` | `featscripts_...02_04_26.tar.gz` | 136 MB |
| `Bot_Pan` | `featscripts_...02_04_26.tar.gz` | 370 KB |

Todos com checksum `.sha256`. Todos os remotes GitHub sincronizados.

---

## Próximas Ações (Semana 4 — Domínio Operacional)

- **Dia 16**: `src/panic-events/` — criar evento de pânico (status OPEN/CLOSED, localização, áudio)
- **Dia 17**: `src/notifications/` — log de notificações enviadas a contatos
- **Dia 18**: Auditoria + relações de banco (`PanicEventReadReceipt`, `PanicNotificationLog`)
- **Dias 19–20**: Validação ponta a ponta do fluxo principal de pânico

**Entregável da Semana 4:** fluxo de pânico gravando dados de ponta a ponta no banco.
