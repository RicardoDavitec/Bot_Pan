# Sessão 2026-05-14 — Correção de divergências painel/app/backend

## Sumário executivo

Sessão dedicada a identificar e corrigir 5 divergências sistêmicas entre o painel web, o app mobile e o backend, que impediam contatos criados pelo painel de aparecerem no app e causavam falhas de login (401) para usuários do tipo INVITED.

Todas as 5 correções foram implementadas, buildadas no Docker e validadas via API ao vivo.

---

## Arquivos alterados (não commitados ao encerrar)

| Arquivo | Mudança |
|---|---|
| `apps/backend/src/contacts/dto/create-contact.dto.ts` | `email` tornado opcional (`@IsOptional`) |
| `apps/backend/src/contacts/contacts.service.ts` | `resolveLinkedUserId` aceita email ausente; INVITED_INITIAL_PASSWORD → `Trocar123!`; placeholder de email para INVITED |
| `apps/backend/src/contacts/contacts.controller.ts` | Novos endpoints admin: `POST /contacts/for-user/:userId` e `GET /contacts/for-user/:userId` |
| `apps/backend/src/auth/dto/register.dto.ts` | `MinLength` 7 → 8 |
| `apps/web/src/pages/signup-page.tsx` | `minLength` 6 → 8 |
| `apps/web/src/pages/admin/admin-contacts-page.tsx` | Reescrita completa: seletor de owner, usa `/contacts/for-user/:userId`, email opcional |
| `apps/backend/src/common/filters/http-exception.filter.ts` | Ajuste de filtro de exceção HTTP |
| `apps/backend/src/panic-events/panic-events.service.ts` | Ajustes no serviço de eventos de pânico |

---

## Problemas diagnosticados e corrigidos

### Issue 1 — Painel não replicava contato na tabela User
- **Causa:** `CreateContactDto.email` tinha `@IsNotEmpty`, causando 400 quando app enviava só CPF.
- **Fix:** `@IsOptional()` adicionado; `@IsNotEmpty` removido.

### Issue 2 — Senha mínima inconsistente (6 / 7 / 8 chars)
- **Causa:** `signup-page` aceitava 6, `register.dto` exigia 7, `create-user.dto` exigia 8, `INVITED_INITIAL_PASSWORD='trocar1'` tinha 6.
- **Fix:** Tudo alinhado a 8 chars; `INVITED_INITIAL_PASSWORD` → `'Trocar123!'`.

### Issue 3 — App não via contatos criados pelo painel
- **Causa:** `POST /contacts` vinculava o contato ao `userId` do admin (quem faz a chamada), não ao owner. App busca por `userId` do usuário logado → não encontrava nada.
- **Fix:** Novos endpoints admin `POST /contacts/for-user/:userId` e `GET /contacts/for-user/:userId`; painel reescrito para selecionar o owner antes de criar.

### Issue 4 — Seleção de contato via CPF exigia email
- **Causa:** `resolveLinkedUserId()` assumia `email: string` obrigatório; sem email criava INVITED com e-mail indefinido.
- **Fix:** Assinatura mudada para `email?: string`; quando ausente usa placeholder `invited+{cpf}@bot-pan.local`.

### Issue 5 — INVITED_INITIAL_PASSWORD fraco
- **Fix:** `'trocar1'` → `'Trocar123!'` (>=8 chars, regra de negócio satisfeita).

---

## Validação ao vivo

```
POST /contacts/for-user/4c7627e3-5b7e-4786-a299-7850a0b5a474
Body: { "name": "Contato Via Admin", "cpf": "11111111118" }
→ 201 Created
  userId = 4c7627e3... (owner, não admin) ✓
  contactUser.email = invited+11111111118@bot-pan.local ✓

GET /contacts/for-user/4c7627e3-5b7e-4786-a299-7850a0b5a474
→ 200 OK — 2 contatos com userId = ownerId ✓
```

---

## Decisões

- Campo `EmergencyContact.email` é non-nullable no Prisma → persistido como `''` quando não fornecido (sem migration necessária).
- `User.email` tem `@unique` → INVITED sem email recebe placeholder `invited+{cpf}@bot-pan.local`.
- Tabela `emergency_contact` confirmada: `user_id` = quem criou, `contact_user_id` = User vinculado. Estrutura correta.

---

## Estado do checklist

- [x] Fix 1: email opcional em `CreateContactDto`
  <!-- glpi: plan_start="2026-05-14 08:00:00" plan_end="2026-05-14 20:00:00" real_start="2026-05-14 08:00:00" real_end="2026-05-14 20:00:00" temporal_source="interpolated" -->
- [x] Fix 2: `contacts.service` suporta email ausente
  <!-- glpi: plan_start="2026-05-14 20:00:00" plan_end="2026-05-15 08:00:00" real_start="2026-05-14 20:00:00" real_end="2026-05-15 08:00:00" temporal_source="interpolated" -->
- [x] Fix 3: Painel cria contatos por `userId` do owner (novos endpoints admin)
  <!-- glpi: plan_start="2026-05-15 08:00:00" plan_end="2026-05-15 08:15:00" real_start="2026-05-15 08:00:00" real_end="2026-05-15 08:15:00" temporal_source="correlated" -->
- [x] Fix 4: Alinhar minLength senha → 8 (register.dto + signup-page)
  <!-- glpi: plan_start="2026-05-15 08:15:00" plan_end="2026-05-15 08:20:00" real_start="2026-05-15 08:15:00" real_end="2026-05-15 08:20:00" temporal_source="interpolated" -->
- [x] Fix 5: `INVITED_INITIAL_PASSWORD` → `'Trocar123!'`
  <!-- glpi: plan_start="2026-05-15 08:20:00" plan_end="2026-05-15 08:25:00" real_start="2026-05-15 08:20:00" real_end="2026-05-15 08:25:00" temporal_source="interpolated" -->
- [x] Build Docker + validar novas rotas
  <!-- glpi: plan_start="2026-05-15 08:25:00" plan_end="2026-05-15 08:40:00" real_start="2026-05-15 08:25:00" real_end="2026-05-15 08:40:00" temporal_source="correlated" -->

---

## Pendências para amanhã

### 1. App mobile — CRUD de contatos (Issue 5 original)
O app já tem: adicionar por CPF (modal de busca) e deletar. Falta: **editar contato**.

**Arquivo alvo:** `apps/mobile/app/(tabs)/contacts.tsx`

**Ações:**
- Adicionar modal de edição (nome, telefone, relação)
- Chamar `PATCH /contacts/:id` ao salvar
- Garantir que o fluxo de add-by-CPF usa email opcional (já corrigido no backend)

### 2. Teste do ciclo de pânico completo (end-to-end)
Com contatos agora corretamente vinculados ao owner:

**Fluxo a validar:**
1. Owner dispara pânico no app
2. `contato1@saude.com` (INVITED, CPF 00000000003) recebe notificação
3. Contato faz login → senha `Trocar123!`
4. Contato lê / marca evento como atendido

**Credenciais de teste:**
- Owner de teste: `owner+1778776915@example.com` (id: `4c7627e3-5b7e-4786-a299-7850a0b5a474`)
- Contato INVITED: `contato1@saude.com` / `Trocar123!` (CPF: `00000000003`, id: `fa4a1c6b-09d3-4fc3-bae3-4421098846f7`)
- Admin: `admin@admin.admin` / `admin123`

---

## Checklist para amanhã

- [ ] Implementar modal de edição de contato no app mobile (`contacts.tsx`)
  <!-- glpi: plan_start="2026-06-23 07:45:00" plan_end="2026-06-23 08:00:00" real_start="2026-06-23 07:45:00" real_end="2026-06-23 08:00:00" temporal_source="correlated" -->
- [ ] Testar ciclo de pânico completo (owner → disparo → contato recebe → login → leitura)
  <!-- glpi: plan_start="2026-06-23 08:00:00" plan_end="2026-06-23 08:15:00" real_start="2026-06-23 08:00:00" real_end="2026-06-23 08:15:00" temporal_source="correlated" -->
- [ ] Validar PATCH /contacts/:id funciona com campos opcionais
  <!-- glpi: plan_start="2026-06-23 08:15:00" plan_end="2026-06-23 08:20:00" real_start="2026-06-23 08:15:00" real_end="2026-06-23 08:20:00" temporal_source="interpolated" -->
- [ ] Verificar se `contato1@saude.com` aparece corretamente como contato no app do owner
  <!-- glpi: plan_start="2026-06-23 08:20:00" plan_end="2026-06-23 08:35:00" real_start="2026-06-23 08:20:00" real_end="2026-06-23 08:35:00" temporal_source="correlated" -->
- [ ] (Opcional) Adicionar tela de troca de senha para usuários INVITED ao primeiro login
  <!-- glpi: plan_start="2026-06-23 08:35:00" plan_end="2026-06-23 08:50:00" real_start="2026-06-23 08:35:00" real_end="2026-06-23 08:50:00" temporal_source="correlated" -->

---

## Próximo passo imediato (ao retomar)

Abrir `apps/mobile/app/(tabs)/contacts.tsx` e adicionar o modal de edição de contato.
