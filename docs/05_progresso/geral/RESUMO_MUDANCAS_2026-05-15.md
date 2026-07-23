# Resumo de Alterações — Sessão 2026-05-15

**Data:** 2026-05-15  
**Tipo:** Refactor estrutural + novas funcionalidades  
**Commit:** `1798a88`  
**Escopo:** backend, web, mobile

---

## Sumário Executivo

Sessão de implementação de grande refactor na plataforma, adicionando:
- Campo `service` (PANIC/HEALTH) para segmentação de usuários por tipo de serviço
- Endpoint SSE de eventos em tempo real no backend
- Sidebar vertical no painel web (substitui topbar horizontal)
- Dashboard "Eventos ao Vivo" no painel web
- FAB (botão flutuante) de adicionar contato na tela de contatos mobile

---

## 1. Backend

### 1.1 Campo `service` no modelo `User`
- **schema.prisma:** adicionado `service String @default("PANIC") @map("service")` após `supportOnly`
- **Migration:** `20260515100000_add_service_to_user/migration.sql`
  ```sql
  ALTER TABLE "user" ADD COLUMN "service" TEXT NOT NULL DEFAULT 'PANIC';
  ```
- **auth.constants.ts:** adicionado `USER_SERVICES = ['PANIC', 'HEALTH'] as const` e tipo `UserService`
- **DTOs afetados:** `create-user.dto.ts`, `update-user.dto.ts`, `auth/dto/register.dto.ts` — campo `service?` com `@IsIn(USER_SERVICES)`
- **users.service.ts:** `userSelect` inclui `service`, `create()` usa `dto.service ?? 'PANIC'`, `update()` passa `service: dto.service`
- **auth.service.ts:** todos os 3 flows de criação/reativação de conta passam `service: dto.service ?? 'PANIC'`

### Regras de atribuição de `service`
| Quem | Pode atribuir | Valores permitidos |
|------|--------------|-------------------|
| Usuario no app (auto-cadastro) | Sim | PANIC ou HEALTH |
| ADMIN_MASTER | Sim | PANIC ou HEALTH |
| Admin Pânico | Apenas usuarios da sua branch | PANIC |
| Admin Saúde | Apenas usuarios da sua branch | HEALTH |

### 1.2 SSE Endpoint — Eventos em Tempo Real
- **panic-events.service.ts:** adicionado `events$ = new Subject<Record<string, unknown>>()` (RxJS); emite após cada `panicEvent.create()`
- **panic-events.controller.ts:** novo endpoint `@Sse('stream')` em `GET /panic-events/stream` — retorna `Observable<MessageEvent>` via `events$.pipe(map(...))`
- **jwt.strategy.ts:** `ExtractJwt` expandido com extractor via query param `?token=` (necessário para `EventSource` que não suporta headers HTTP custom)

---

## 2. Web

### 2.1 Sidebar Vertical
- **admin-layout.tsx:** substituído topbar horizontal por sidebar vertical de 220px com:
  - Marca no topo
  - NavLinks diretos: Painel, Eventos ao Vivo
  - Grupos colapsáveis: Cadastro (Usuários, Pendentes, Contatos, Acessos), Relatórios, Configurações
  - Rodapé: nome do admin, badges de role/branch, botão Sair
- **styles.css:** removido `.admin-topbar`, `.admin-nav`, `.admin-user`; adicionado `.admin-sidebar`, `.sidebar-nav`, `.sidebar-link`, `.sidebar-group`, `.sidebar-group-toggle`, `.sidebar-footer`, `.sidebar-badges`, `.sidebar-logout`
- Breakpoint responsive `max-width: 768px`: sidebar vira barra horizontal em mobile

### 2.2 Tipos e Permissões
- **auth/types.ts:** `AuthUser` com campo `service?: 'PANIC' | 'HEALTH'`
- **admin/permissions.ts:**
  - `ManagedUser` inclui `service?: 'PANIC' | 'HEALTH'`
  - `getAdminBranch()` usa `user.service` com fallback legado `supportOnly`
  - `getUserFunctionLabel()` usa `user.service` com fallback
  - `canEditManagedUser()` compara `target.service` para determinar branch (mantém fallback)

### 2.3 Dashboard Eventos ao Vivo
- **admin-events-page.tsx** — nova página (rota `/admin/eventos`):
  - Conecta ao SSE `GET /api/panic-events/stream?token=<jwt>`
  - Tabela em tempo real com: hora, tipo (PANIC/HEALTH), status, userId, perfil de risco, localização
  - Badge de status de conexão (Conectado / Reconectando…)
  - Tentativa de audio alert (`/alert.mp3`) em eventos PANIC
  - Fallback automático para polling `GET /panic-events?limit=10` a cada 5s após 3 falhas de reconexão SSE
  - Máximo de 50 eventos em memória
- **main.tsx:** rota `/admin/eventos` registrada
- **styles.css:** adicionado `.badge-error`, `.table-wrapper`, `.data-table`

---

## 3. Mobile

### 3.1 FAB — Botão Flutuante de Adicionar Contato
- **contacts.tsx:** removido botão de adicionar condicional (só aparecia quando `list.length < 3`); substituído por FAB (`position: absolute`, `bottom: 24`, `right: 24`, `58×58px`, cor primária)
- Ao atingir limite de 3 contatos, FAB permanece visível mas mostra `Alert` explicativo em vez de abrir modal
- Estilo `.fab` adicionado ao `StyleSheet`

---

## 4. Validação

| Verificação | Resultado |
|---|---|
| `tsc --noEmit` backend | ✅ Zero erros |
| `tsc --noEmit` web | ✅ Zero erros (exceto `vite/client` pré-existente) |
| `tsc --noEmit` mobile | ✅ Zero erros |
| Prisma client regenerado | ✅ v6.19.3 |
| Build APK | ✅ BUILD SUCCESSFUL 2m35s — 64MB |
| APK copiado para releases | ✅ `releases/mobile/apk/app-release-2026-05-15.apk` |

---

## 5. Arquivos Modificados

```
apps/backend/prisma/migrations/20260515100000_add_service_to_user/migration.sql  (new)
apps/backend/prisma/schema.prisma
apps/backend/src/auth/auth.constants.ts
apps/backend/src/auth/auth.service.ts
apps/backend/src/auth/dto/register.dto.ts
apps/backend/src/auth/jwt.strategy.ts
apps/backend/src/panic-events/panic-events.controller.ts
apps/backend/src/panic-events/panic-events.service.ts
apps/backend/src/users/dto/create-user.dto.ts
apps/backend/src/users/dto/update-user.dto.ts
apps/backend/src/users/users.service.ts
apps/mobile/app/(tabs)/contacts.tsx
apps/web/src/admin/permissions.ts
apps/web/src/auth/types.ts
apps/web/src/layouts/admin-layout.tsx
apps/web/src/main.tsx
apps/web/src/pages/admin/admin-events-page.tsx  (new)
apps/web/src/styles.css
```

---

## 6. Próximos Passos

- [ ] Aplicar migration no servidor de produção: `prisma migrate deploy`
  <!-- glpi: plan_start="2026-05-06 07:45:00" plan_end="2026-05-06 08:00:00" real_start="2026-05-06 07:45:00" real_end="2026-05-06 08:00:00" temporal_source="correlated" -->
- [ ] Testar endpoint SSE com EventSource no painel web
  <!-- glpi: plan_start="2026-05-14 07:45:00" plan_end="2026-05-14 08:00:00" real_start="2026-05-14 07:45:00" real_end="2026-05-14 08:00:00" temporal_source="correlated" -->
- [ ] Adicionar campo `service` no formulário de cadastro do app mobile
  <!-- glpi: plan_start="2026-05-14 08:00:00" plan_end="2026-05-14 08:15:00" real_start="2026-05-14 08:00:00" real_end="2026-05-14 08:15:00" temporal_source="correlated" -->
- [ ] Adicionar campo `service` nos formulários CRUD do painel web
  <!-- glpi: plan_start="2026-05-14 08:15:00" plan_end="2026-05-14 08:30:00" real_start="2026-05-14 08:15:00" real_end="2026-05-14 08:30:00" temporal_source="correlated" -->
- [ ] Avaliar exibir `service` na tela de Acessos do painel
  <!-- glpi: plan_start="2026-05-14 08:30:00" plan_end="2026-05-14 08:45:00" real_start="2026-05-14 08:30:00" real_end="2026-05-14 08:45:00" temporal_source="correlated" -->
- [ ] Adicionar `/alert.mp3` nos assets públicos do web se desejado
  <!-- glpi: plan_start="2026-05-14 08:45:00" plan_end="2026-05-15 13:45:05" real_start="2026-05-14 08:45:00" real_end="2026-05-15 13:45:05" temporal_source="interpolated" -->
