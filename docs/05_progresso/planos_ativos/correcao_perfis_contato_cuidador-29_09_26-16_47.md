# Plano de correção: perfis (opção B), contato, cuidador e limpeza de legados

> Criado: 29/09/2026 16:47 · Pasta: `planos_ativos` · Arquivo: `correcao_perfis_contato_cuidador-29_09_26-16_47.md`
> **Linha 5 (concorrente explícita)** — pedido do PO em 29/09/2026. Códigos **PF0–PF7** (não reutilizar PR/PH/RF/CO/SL).
> RN produto: [`../../01_requisito/Regras_de_negocio_botao_do_panico.md`](../../01_requisito/Regras_de_negocio_botao_do_panico.md) (§2 Atores, §3 Perfis, §6.1–6.2).
> Spec cuidador: [`../../02-arquitetura/backend/MODO_CUIDADOR_REGRAS_NEGOCIO.md`](../../02-arquitetura/backend/MODO_CUIDADOR_REGRAS_NEGOCIO.md) · Releases: [`../../02-arquitetura/backend/MODULO_APP_RELEASES.md`](../../02-arquitetura/backend/MODULO_APP_RELEASES.md).

## Objetivo

1. **Fechar falhas críticas** do fluxo do perfil Contato: tomada de conta (senha fixa `Trocar123!`, resgate `INVITED`, reativação e esqueci-a-senha sem prova de posse), vínculo sem consentimento, bloqueio indevido do pânico de titular que também é contato, SMS para contato que já saiu.
2. **Adotar a opção B de modelo de perfis:** `role` passa a dizer o **tipo de conta** (`TITULAR`, `CONTATO`, `CUIDADOR`, `OPERADOR`, `ADMIN_MASTER`); `service` (`PANIC`/`HEALTH`/`BOTH`) vira **escopo de produto**, preenchido **só** para `TITULAR` e `OPERADOR`, garantido por `CHECK` no banco. `supportOnly` deixa de existir.
3. **Corrigir os registros** existentes de `role` (hoje `USER`/`ADMIN` genéricos) para o perfil específico, com inventário, CSV pré/pós e rollback.
4. **Transformar `EmergencyContact` em vínculo puro** titular ↔ contato (N:N com atributos: status, aceite, opt-in de voz, encerramento), sem cópia de dados cadastrais.
5. **Cadastro e acesso uniformes:** mesmo APK, mesma tela de cadastro, mesmo login para todos os perfis; contato entra por **convite com token de uso único** e código SMS; download do APK **sem login** (Play Store + página pública).
6. **Limpar campos e código legados** que só existem por causa do modelo antigo.

Decisão que este plano **revisa:** CO1.P1 escolheu a opção A para operadores (`role=ADMIN` + `service`) e deixou a opção B «só se auditoria exigir». O PO pediu a opção B em 29/09/2026; `ADMIN` passa a `OPERADOR` em PF2 (rótulos de UI de CO1.P3 não mudam).

## Estado de partida (29/09/2026)

| Área | Hoje | Problema |
|------|------|----------|
| `User.role` | `USER` \| `ADMIN` \| `ADMIN_MASTER` \| `CUIDADOR` (string livre) | `USER` junta titular pânico/saúde/ambos **e** contato; `ADMIN` junta três operadores |
| `User.supportOnly` | `true` = contato (em `USER`) **ou** ramo saúde legado (em `ADMIN`) | Dois significados; `resolveTitularBucket` joga contato no balde HEALTH |
| `User.service` | Titular: produto. Admin: ramo. Cuidador: `HEALTH` fixo | Sem restrição; combinações inválidas possíveis |
| `isTitular` (portal) | Heurística `role=USER` + `registrationSource != INVITED` ou já teve device/pânico | Adivinhação em vez de dado |
| `EmergencyContact` | Vínculo + cópia de `cpf`/`name`/`phone`/`email` | Sincronização manual, SMS para telefone desatualizado, remoção física |
| Contato convidado | `User` criado com senha fixa, `mustChangePassword` só no APK | Tomada de conta; sem convite entregue |
| Pânico | Bloqueado se o usuário for contato de **qualquer** titular | Titular que é contato de outro perde o botão |
| APK | Download só no portal com login | Contato convidado não tem senha para entrar |
| Cuidador | `role=CUIDADOR` + `CaregiverProfile` + `CaregiverHealthUser` | Já é o padrão alvo; `CaregiverProfile.active` duplica `User.accountStatus` |

## Princípios

| ID | Princípio |
|----|-----------|
| **PF-P1** | **Emergência primeiro:** nenhuma etapa pode deixar titular sem pânico ou contato sem alerta. PF0 sai antes de qualquer migração. |
| **PF-P2** | **Expandir → migrar → contrair:** coluna nova convive com a antiga; código lê a nova; só depois a antiga é removida (PF6). Nada destrutivo no mesmo deploy da migração de dados. |
| **PF-P3** | **Compatibilidade APK:** `/users/me` continua devolvendo `supportOnly` (derivado de `role === 'CONTATO'`) e `role` legado mapeado até a versão mínima de APK com PF2–PF4 estar em uso (gate em PF6). |
| **PF-P4** | **Banco garante o modelo:** `enum` Prisma + `CHECK` (`service` só em `TITULAR`/`OPERADOR`) + índice único parcial de vínculo ativo. Nada de regra só na aplicação. |
| **PF-P5** | **Snapshot + CSV** antes de PF2.P4, PF3.P3 e PF6 no VM067. Backup só no Windows (`F:`), nunca no servidor. |
| **PF-P6** | **Custo zero de APIs pagas:** OTP/convite = uma mensagem SMS por ação do usuário, nunca em loop, poll ou SSE. |

## Organograma

| Code | Título | Status | Plan ini | Plan fim |
|------|--------|--------|----------|----------|
| PF0 | Hotfixes de segurança e emergência (sem schema) | [ ] | 2026-09-30 08:00 | 2026-10-02 18:00 |
| PF0.P1 | Pânico: bloquear só perfil contato, não vínculo | [ ] | 2026-09-30 08:00 | 2026-09-30 12:00 |
| PF0.P2 | SMS de escalonamento ignora contato que saiu | [ ] | 2026-09-30 08:00 | 2026-09-30 12:00 |
| PF0.P3 | Lookup por CPF sem dados pessoais | [ ] | 2026-09-30 13:00 | 2026-09-30 18:00 |
| PF0.P4 | Admin não converte contato em titular ao editar | [ ] | 2026-10-01 08:00 | 2026-10-01 12:00 |
| PF0.P5 | `mustChangePassword` imposto no backend | [ ] | 2026-10-01 13:00 | 2026-10-01 18:00 |
| PF0.P6 | Congelar resgate `INVITED`/reativação públicos | [ ] | 2026-10-02 08:00 | 2026-10-02 18:00 |
| PF1 | Inventário de dados e baseline | [ ] | 2026-10-01 08:00 | 2026-10-02 18:00 |
| PF1.P1 | SQL read-only de combinações role/service/supportOnly | [ ] | 2026-10-01 08:00 | 2026-10-01 18:00 |
| PF1.P2 | Casos ambíguos revisados pelo PO | [ ] | 2026-10-02 08:00 | 2026-10-02 18:00 |
| PF2 | Modelo de papéis opção B | [ ] | 2026-10-05 08:00 | 2026-10-14 18:00 |
| PF2.P1 | Helpers de perfil únicos (API + web + mobile) | [ ] | 2026-10-05 08:00 | 2026-10-06 18:00 |
| PF2.P2 | Migration expand: enums, `CHECK`, `service` nullable | [ ] | 2026-10-07 08:00 | 2026-10-07 18:00 |
| PF2.P3 | Código lê `role` novo; `supportOnly` só derivado | [ ] | 2026-10-07 08:00 | 2026-10-09 18:00 |
| PF2.P4 | Migração dos registros de `role` + CSV/rollback | [ ] | 2026-10-12 08:00 | 2026-10-12 18:00 |
| PF2.P5 | UI admin/cadastro com perfil Contato explícito | [ ] | 2026-10-12 08:00 | 2026-10-14 18:00 |
| PF3 | Vínculo de contato (EmergencyContact puro) | [ ] | 2026-10-13 08:00 | 2026-10-21 18:00 |
| PF3.P1 | Migration expand: status, datas, único parcial | [ ] | 2026-10-13 08:00 | 2026-10-13 18:00 |
| PF3.P2 | Leituras via `contactUser` (sem colunas copiadas) | [ ] | 2026-10-14 08:00 | 2026-10-16 18:00 |
| PF3.P3 | Migração de vínculos órfãos e duplicados | [ ] | 2026-10-19 08:00 | 2026-10-19 18:00 |
| PF3.P4 | Remoção lógica pelo titular + auditoria | [ ] | 2026-10-19 08:00 | 2026-10-20 18:00 |
| PF3.P5 | Co-contatos só com vínculo aceito e dados mínimos | [ ] | 2026-10-20 08:00 | 2026-10-21 18:00 |
| PF4 | Convite, prova de posse e acesso | [ ] | 2026-10-19 08:00 | 2026-10-28 18:00 |
| PF4.P1 | Serviço OTP SMS (hash, validade, tentativas) | [ ] | 2026-10-19 08:00 | 2026-10-21 18:00 |
| PF4.P2 | Convite com token de uso único (vínculo `PENDENTE`) | [ ] | 2026-10-21 08:00 | 2026-10-23 18:00 |
| PF4.P3 | Aceite do convite no APK + definição de senha | [ ] | 2026-10-23 08:00 | 2026-10-27 18:00 |
| PF4.P4 | Esqueci-a-senha e reativação com OTP | [ ] | 2026-10-26 08:00 | 2026-10-27 18:00 |
| PF4.P5 | Remover senha fixa e resgate `INVITED` | [ ] | 2026-10-28 08:00 | 2026-10-28 18:00 |
| PF5 | Distribuição do APK | [ ] | 2026-10-26 08:00 | 2026-10-30 18:00 |
| PF5.P1 | Download público de release `ALL` publicada | [ ] | 2026-10-26 08:00 | 2026-10-27 18:00 |
| PF5.P2 | Página pública `/app` + QR + link Play | [ ] | 2026-10-27 08:00 | 2026-10-28 18:00 |
| PF5.P3 | Página do convite `/convite/:token` + deep link | [ ] | 2026-10-28 08:00 | 2026-10-30 18:00 |
| PF6 | Limpeza de campos e código legados | [ ] | 2026-11-03 08:00 | 2026-11-10 18:00 |
| PF6.P1 | Gate: versão mínima de APK em uso | [ ] | 2026-11-03 08:00 | 2026-11-03 18:00 |
| PF6.P2 | Migration contract: `User` | [ ] | 2026-11-04 08:00 | 2026-11-05 18:00 |
| PF6.P3 | Migration contract: `EmergencyContact` e `DeviceToken` | [ ] | 2026-11-05 08:00 | 2026-11-06 18:00 |
| PF6.P4 | `CaregiverProfile.active` e `User.active` → `accountStatus` | [ ] | 2026-11-06 08:00 | 2026-11-09 18:00 |
| PF6.P5 | Código morto removido | [ ] | 2026-11-09 08:00 | 2026-11-10 18:00 |
| PF7 | UAT, RN e encerramento | [ ] | 2026-11-09 08:00 | 2026-11-13 18:00 |
| PF7.P1 | UAT multiperfil ponta a ponta | [ ] | 2026-11-09 08:00 | 2026-11-11 18:00 |
| PF7.P2 | RN-BP §2/§3/§6 e arquitetura atualizadas | [ ] | 2026-11-11 08:00 | 2026-11-12 18:00 |
| PF7.P3 | `git mv` plano + anexos para `legados/` | [ ] | 2026-11-13 08:00 | 2026-11-13 18:00 |

---

## Fases

### PF0 — Hotfixes de segurança e emergência

- [ ] **PF0** Correções pequenas, sem mudança de schema, publicáveis antes de tudo (backend + painel; APK só se PF0.P4 exigir).
  - [ ] **PF0.P1** `panic-events.service.ts` `create`: remover o bloqueio por «existe vínculo `contactUserId`»; manter só o bloqueio por perfil (`supportOnly` agora, `role === 'CONTATO'` após PF2).
    Critério: teste unitário — titular A contato de titular B aciona pânico; conta de apoio continua 403.
    <!-- glpi: plan_start="2026-09-30 08:00" plan_end="2026-09-30 12:00" -->
  - [ ] **PF0.P2** `panic-escalation.worker.ts` (SMS, linha ~177): filtrar `leftAt: null`, igual à consulta de voz.
    Critério: teste — contato com `leftAt` não recebe SMS.
    <!-- glpi: plan_start="2026-09-30 08:00" plan_end="2026-09-30 12:00" -->
  - [ ] **PF0.P3** `GET /contacts/lookup-by-cpf/:cpf`: responder só `{ exists, nameMasked }` (ex.: «Mar\*\*\* S\*\*\*»); `@Throttle` 10/min; nunca e-mail ou telefone.
    Critério: teste do DTO de resposta; APK continua preenchendo nome digitado pelo titular.
    <!-- glpi: plan_start="2026-09-30 13:00" plan_end="2026-09-30 18:00" -->
  - [ ] **PF0.P4** Painel `admin-users-page.tsx` / `pending-users-page.tsx`: opção de perfil **Contato** (`USER` + `supportOnly=true` até PF2) e `userToProfileOption` reconhecendo contato; salvar sem mudar o perfil não altera `supportOnly`.
    Critério: editar nome de um contato mantém `supportOnly=true`.
    <!-- glpi: plan_start="2026-10-01 08:00" plan_end="2026-10-01 12:00" -->
  - [ ] **PF0.P5** Guard global: com `mustChangePassword=true`, só `auth/change-password`, `auth/logout`, `users/me` respondem; demais rotas 403 `PASSWORD_CHANGE_REQUIRED`.
    Critério: e2e — token de conta convidada não lista eventos antes de trocar a senha.
    <!-- glpi: plan_start="2026-10-01 13:00" plan_end="2026-10-01 18:00" -->
  - [ ] **PF0.P6** `auth.service.register`: resgate de conta `INVITED` e reativação de conta inativa **só** com flag `AUTH_LEGACY_ACCOUNT_CLAIM_ENABLED` (default `false`); sem flag, 409 com mensagem «use o convite ou fale com o suporte». `forgot-password` também atrás de `AUTH_FORGOT_PASSWORD_CPF_ENABLED` (default `false`) até PF4.P4.
    Critério: cadastro público com CPF de convidado não altera o `User`. Reset assistido pelo operador descrito em `docs/07-guias-rapidos/`.
    <!-- glpi: plan_start="2026-10-02 08:00" plan_end="2026-10-02 18:00" -->

### PF1 — Inventário de dados e baseline

- [ ] **PF1** Saber exatamente quantos registros caem em cada perfil e quais são ambíguos antes de migrar.
  Detalhe: [`anexos/PF2_modelo_papeis-29_09_26.md`](./anexos/PF2_modelo_papeis-29_09_26.md) (§ Inventário).
  - [ ] **PF1.P1** Rodar no VM067 (read-only, via SSH) as consultas do anexo PF2: contagem por `role`/`service`/`supportOnly`/`registrationSource`; contas de apoio com contatos próprios ou pânico; `INVITED` sem device; `EmergencyContact` com `contactUserId` nulo, duplicado ou apontando para o próprio titular.
    Critério: resultado anexado ao anexo PF2 (só contagens, sem dados pessoais).
    <!-- glpi: plan_start="2026-10-01 08:00" plan_end="2026-10-01 18:00" -->
  - [ ] **PF1.P2** PO decide cada grupo ambíguo (tabela «Casos de revisão» do anexo PF2).
    Critério: tabela preenchida; nenhum caso «adivinhado» no script.
    <!-- glpi: plan_start="2026-10-02 08:00" plan_end="2026-10-02 18:00" -->

### PF2 — Modelo de papéis opção B

- [ ] **PF2** `role` = tipo de conta; `service` = escopo só para titular e operador; `supportOnly` extinto.
  Detalhe: [`anexos/PF2_modelo_papeis-29_09_26.md`](./anexos/PF2_modelo_papeis-29_09_26.md)
  - [ ] **PF2.P1** Um único módulo de perfil por app: `apps/backend/src/auth/profile.ts`, `apps/web/src/lib/profile.ts`, `apps/mobile/lib/user-profile.ts` (`isTitular`, `isContato`, `isCuidador`, `isOperador`, `isMaster`, `hasPanic`, `hasHealth`). Substituir comparações soltas de `role`/`service`/`supportOnly` (≈ 40 arquivos) por esses helpers **antes** de mudar dados.
    Critério: `rg "supportOnly|role === '(USER|ADMIN)'"` só nos helpers e DTOs de compatibilidade; testes verdes.
    <!-- glpi: plan_start="2026-10-05 08:00" plan_end="2026-10-06 18:00" -->
  - [ ] **PF2.P2** Migration expand: `enum UserRole`, `enum UserService`, coluna `role_v2` (ou troca direta com mapeamento), `service` nullable, `CHECK` do anexo. `USER_ROLES` em `auth.constants.ts` passa a refletir o enum.
    Critério: `prisma migrate deploy` em banco de teste com dump anonimizado; rollback SQL escrito.
    <!-- glpi: plan_start="2026-10-07 08:00" plan_end="2026-10-07 18:00" -->
  - [ ] **PF2.P3** Guards e `@Roles`: `ADMIN` → `OPERADOR` em todos os controllers; `admin-scope.ts` e `permissions.ts` sem `supportOnly`; `/users/me` devolve `role` novo + campos de compatibilidade (`supportOnly`, `legacyRole`) conforme PF-P3.
    Critério: matriz de permissões CO1 idêntica antes/depois (testes `admin-scope.spec.ts`).
    <!-- glpi: plan_start="2026-10-07 08:00" plan_end="2026-10-09 18:00" -->
  - [ ] **PF2.P4** Script de migração dos registros (tabela de mapeamento do anexo), com CSV pré/pós e script de reversão. Executar no VM067 após snapshot.
    Critério: zero linhas `USER`/`ADMIN`; `CHECK` ativo; contagens batem com PF1.P1.
    <!-- glpi: plan_start="2026-10-12 08:00" plan_end="2026-10-12 18:00" -->
  - [ ] **PF2.P5** UI: combo de perfil no painel e no cadastro público com **Titular pânico / saúde / pânico & saúde, Contato, Cuidador, Operador pânico / saúde / pânico & saúde, Admin master**; aprovação e edição gravam `role` + `service` coerentes.
    Critério: Storybook + homolog; não existe mais perfil sem rótulo.
    <!-- glpi: plan_start="2026-10-12 08:00" plan_end="2026-10-14 18:00" -->

### PF3 — Vínculo de contato

- [ ] **PF3** `EmergencyContact` vira vínculo N:N titular ↔ contato com atributos da relação; dados pessoais só no `User`.
  Detalhe: [`anexos/PF3_vinculo_contato-29_09_26.md`](./anexos/PF3_vinculo_contato-29_09_26.md)
  - [ ] **PF3.P1** Migration expand: `status` (`PENDENTE`, `ATIVO`, `ENCERRADO`), `invitedAt`, `acceptedAt`, `endedAt`, `endedBy` (`CONTATO`/`TITULAR`/`OPERADOR`), `endReason`; índice único parcial `(user_id, contact_user_id) WHERE status IN ('PENDENTE','ATIVO')`.
    Critério: migration reversível; `leftAt`/`leaveJustification` copiados para `endedAt`/`endReason`.
    <!-- glpi: plan_start="2026-10-13 08:00" plan_end="2026-10-13 18:00" -->
  - [ ] **PF3.P2** Todas as leituras (notificação push/SMS/voz, sala, SOS SAMU, chat, cuidador, portal) usam `contactUser.{name,phone,email}` e `status = 'ATIVO'`. Remover a resolução por CPF/e-mail em `notifyEmergencyContacts` e o `replicateUserToEmergencyContacts`.
    Critério: `rg "emergencyContact.*(cpf|phone|email|name)"` vazio fora da migração; testes de notificação verdes.
    <!-- glpi: plan_start="2026-10-14 08:00" plan_end="2026-10-16 18:00" -->
  - [ ] **PF3.P3** Migração: vínculos com `contactUserId` nulo resolvidos por CPF (se houver `User`) ou encerrados com `endReason='orfao_migracao'`; duplicados ativos consolidados; vínculos existentes ficam `ATIVO` (consentimento presumido do legado, registrado em `AuditLog`).
    Critério: `contact_user_id` sem nulos; CSV pré/pós.
    <!-- glpi: plan_start="2026-10-19 08:00" plan_end="2026-10-19 18:00" -->
  - [ ] **PF3.P4** `DELETE /contacts/:id` vira encerramento lógico (`endedBy='TITULAR'`) + `AuditLog`; admin idem (`OPERADOR`).
    Critério: histórico de quem recebia alertas preservado.
    <!-- glpi: plan_start="2026-10-19 08:00" plan_end="2026-10-20 18:00" -->
  - [ ] **PF3.P5** `GET /contacts/peers`: só vínculos `ATIVO`; devolver nome e telefone apenas se o PO confirmar a regra no RN (padrão: só nome).
    Critério: RN-BP §6 registra a decisão.
    <!-- glpi: plan_start="2026-10-20 08:00" plan_end="2026-10-21 18:00" -->

### PF4 — Convite, prova de posse e acesso

- [ ] **PF4** Nenhuma conta muda de dono sem código enviado ao telefone cadastrado; contato entra por convite aceito.
  Detalhe: [`anexos/PF4_convite_acesso-29_09_26.md`](./anexos/PF4_convite_acesso-29_09_26.md)
  - [ ] **PF4.P1** Tabela `VerificationCode` (hash, finalidade, userId/phone, expiração 10 min, máx. 5 tentativas, 1 envio/60 s); envio pelo gateway SMS existente.
    Critério: testes de expiração, tentativas e reenvio; nenhum envio automático.
    <!-- glpi: plan_start="2026-10-19 08:00" plan_end="2026-10-21 18:00" -->
  - [ ] **PF4.P2** `POST /contacts` cria vínculo `PENDENTE` + `ContactInvite` (token 32 bytes, só hash no banco, validade 72 h, uso único); SMS ao contato com link `/convite/<token>`. Se o contato já tem conta, o aceite é no APK dele (push + tela «Convites»).
    Critério: vínculo `PENDENTE` não recebe alerta nem vê co-contatos.
    <!-- glpi: plan_start="2026-10-21 08:00" plan_end="2026-10-23 18:00" -->
  - [ ] **PF4.P3** APK: tela «Aceitar convite» (deep link ou código digitado) → OTP no telefone do convite → define senha (conta nova `role=CONTATO`) ou só aceita (conta existente) → vínculo `ATIVO`. Recusa encerra com `endedBy='CONTATO'`.
    Critério: build numerado; UAT com conta nova e conta existente.
    <!-- glpi: plan_start="2026-10-23 08:00" plan_end="2026-10-27 18:00" -->
  - [ ] **PF4.P4** `forgot-password` e reativação de conta inativa: CPF + OTP no telefone cadastrado; revoga refresh tokens. Flags de PF0.P6 removidas.
    Critério: sem OTP válido, nada muda no `User`.
    <!-- glpi: plan_start="2026-10-26 08:00" plan_end="2026-10-27 18:00" -->
  - [ ] **PF4.P5** Contas `INVITED` com `mustChangePassword=true` ainda não resgatadas: invalidar hash (senha aleatória) e reenviar convite sob demanda do titular. Remover o resgate `INVITED` do `register`.
    Critério: login com `Trocar123!` falha para todas as contas.
    <!-- glpi: plan_start="2026-10-28 08:00" plan_end="2026-10-28 18:00" -->

### PF5 — Distribuição do APK

- [ ] **PF5** Download sem login; segurança fica na conta, não no binário.
  Detalhe: [`anexos/PF5_distribuicao_apk-29_09_26.md`](./anexos/PF5_distribuicao_apk-29_09_26.md)
  - [ ] **PF5.P1** `GET /app-releases/public/latest/download`: só `DISTRIBUTABLE` + `published` + `targetAudience='ALL'`; throttle; cabeçalho com SHA256. `targetAudience` `USER`/`CONTACT` passa a comparar com `role`.
    Critério: sem token baixa a release `ALL`; release restrita continua 403.
    <!-- glpi: plan_start="2026-10-26 08:00" plan_end="2026-10-27 18:00" -->
  - [ ] **PF5.P2** Web: rota pública `/app` com link da Play Store (quando publicada), botão APK, SHA256, QR code e passo a passo de instalação. O SMS/e-mail de aprovação (PEND-20260925-009 `[x]`, hoje aponta para `/portal/app`, que exige login) passa a apontar para `/app`.
    Critério: acessível sem login no proxy 80/443.
    <!-- glpi: plan_start="2026-10-27 08:00" plan_end="2026-10-28 18:00" -->
  - [ ] **PF5.P3** Web: `/convite/:token` mostra quem convidou (nome mascarado), botões de download e «Abrir no app» (deep link `vitaguard://convite/<token>`); token inválido ou expirado → mensagem neutra.
    Critério: fluxo SMS → página → instalar → aceitar em aparelho limpo.
    <!-- glpi: plan_start="2026-10-28 08:00" plan_end="2026-10-30 18:00" -->

### PF6 — Limpeza de campos e código legados

- [ ] **PF6** Contrair o schema: remover o que PF2–PF5 tornaram inútil.
  Detalhe: [`anexos/PF6_limpeza_legados-29_09_26.md`](./anexos/PF6_limpeza_legados-29_09_26.md)
  - [ ] **PF6.P1** Gate: ≥ 95 % dos devices ativos (`Device.appVersion`) na versão mínima com PF2–PF4; `app-releases/latest` passa a sinalizar atualização obrigatória abaixo dela.
    Critério: consulta registrada no anexo PF6.
    <!-- glpi: plan_start="2026-11-03 08:00" plan_end="2026-11-03 18:00" -->
  - [ ] **PF6.P2** `User`: remover `support_only`; `/users/me` deixa de devolver `supportOnly`/`legacyRole`.
    <!-- glpi: plan_start="2026-11-04 08:00" plan_end="2026-11-05 18:00" -->
  - [ ] **PF6.P3** `EmergencyContact`: remover `cpf`, `name`, `phone`, `email`, `left_at`, `leave_justification`; `contact_user_id` NOT NULL. `DeviceToken`: remover `ownerType='CONTACT'` e trocar `owner_type`/`owner_id` por `user_id` (FK).
    <!-- glpi: plan_start="2026-11-05 08:00" plan_end="2026-11-06 18:00" -->
  - [ ] **PF6.P4** Decisão do PO no anexo: `CaregiverProfile.active` removido (estado do cuidador = `User.accountStatus`) e `User.active` absorvido por `accountStatus = 'INATIVO'`.
    Critério: login, `validateJwt` e listagens usam um único campo de estado.
    <!-- glpi: plan_start="2026-11-06 08:00" plan_end="2026-11-09 18:00" -->
  - [ ] **PF6.P5** Código morto: `INVITED_INITIAL_PASSWORD`, `INVITED_LEGACY_PASSWORDS`, `tryMigrateLegacyInvitedPassword`, e-mail placeholder `invited+…@bot-pan.local`, heurística `isTitular` por `registrationSource`, `resolveTitularBucket` com `supportOnly`, fixtures Storybook antigas.
    Critério: `rg` do anexo PF6 vazio; build backend/web/mobile verde.
    <!-- glpi: plan_start="2026-11-09 08:00" plan_end="2026-11-10 18:00" -->

### PF7 — UAT, RN e encerramento

- [ ] **PF7** Validar todos os perfis e fechar a linha.
  - [ ] **PF7.P1** UAT: titular pânico, saúde e ambos (pânico + SOS); titular que é contato de outro aciona pânico; contato convidado (conta nova e existente) recebe alerta só após aceite; contato sai e para de receber SMS; cuidador com titular saúde; operador de cada ramo; master.
    <!-- glpi: plan_start="2026-11-09 08:00" plan_end="2026-11-11 18:00" -->
  - [ ] **PF7.P2** Atualizar RN-BP §2, §3, §6.1–6.2 e §9 (tabela de perfis nova), `MODO_CUIDADOR_REGRAS_NEGOCIO.md`, `MODULO_APP_RELEASES.md`, `docs/01-arquitetura/backend` se houver diagrama de dados.
    <!-- glpi: plan_start="2026-11-11 08:00" plan_end="2026-11-12 18:00" -->
  - [ ] **PF7.P3** `git mv` deste plano e dos anexos PF2–PF6 para `../legados/`; atualizar `README.md`.
    <!-- glpi: plan_start="2026-11-13 08:00" plan_end="2026-11-13 18:00" -->

---

## Perfis alvo (resumo)

| Perfil (UI) | `role` | `service` | Vínculos | Pode acionar |
|-------------|--------|-----------|----------|--------------|
| Titular pânico | `TITULAR` | `PANIC` | dono de `EmergencyContact` | pânico |
| Titular saúde | `TITULAR` | `HEALTH` | dono de `EmergencyContact`, `CaregiverHealthUser` | SOS saúde |
| Titular pânico & saúde | `TITULAR` | `BOTH` | idem | pânico + SOS saúde |
| Contato | `CONTATO` | nulo | alvo de `EmergencyContact` | pedido de socorro em nome do titular |
| Cuidador | `CUIDADOR` | nulo | `CaregiverProfile`, `CaregiverHealthUser` | SOS saúde do titular |
| Operador pânico / saúde / ambos | `OPERADOR` | `PANIC`/`HEALTH`/`BOTH` | — | painel do ramo |
| Admin master | `ADMIN_MASTER` | nulo | — | tudo |

Titular também pode ser **alvo** de `EmergencyContact` (ser contato de outro titular) sem mudar de `role`.

## Riscos e respostas

| Risco | Gatilho | Resposta |
|-------|---------|----------|
| Titular sem pânico | Regra de bloqueio ou migração de role errada | PF0.P1 antes de tudo; teste dedicado; rollback CSV de PF2.P4 |
| APK antigo quebra | `supportOnly`/`role` ausentes em `/users/me` | PF-P3: campos de compatibilidade até o gate PF6.P1 |
| Contato deixa de receber alerta | Vínculo migrado como `PENDENTE` | PF3.P3 migra existentes como `ATIVO`; só convites novos nascem `PENDENTE` |
| Operador perde acesso | `@Roles('ADMIN')` esquecido | PF2.P1 helpers antes; teste de matriz CO1 |
| SMS não chega (OTP/convite) | Gateway fora | Reenvio manual; operador pode reenviar convite; reset assistido no painel |
| Migração falha no VM067 | `CHECK` violado por linha não prevista | PF1 inventário; `CHECK` criado `NOT VALID` e validado após PF2.P4 |

## Dependências

```mermaid
flowchart LR
  PF0[PF0 Hotfixes] --> PF2
  PF1[PF1 Inventário] --> PF2[PF2 Papéis opção B]
  PF2 --> PF3[PF3 Vínculo]
  PF3 --> PF4[PF4 Convite e OTP]
  PF4 --> PF5[PF5 Download público]
  PF2 --> PF6[PF6 Limpeza]
  PF3 --> PF6
  PF4 --> PF6
  PF5 --> PF7[PF7 UAT e encerramento]
  PF6 --> PF7
```

SAMU (`samu-operacional`) não lê `role`/`supportOnly` do Bot_Pan; o contrato M2M (`authorKind`, `patientService`) não muda. Deploy: backend Bot_Pan → web → APK.

## Referências

- Operadores (opção A anterior): [`contingencia_operadores_cuidador_chat-21_09_26-11_57.md`](./contingencia_operadores_cuidador_chat-21_09_26-11_57.md) · [`anexos/CO1_matriz_atores_operadores-21_09_26.md`](./anexos/CO1_matriz_atores_operadores-21_09_26.md)
- Perfis titular: [`anexos/RF3_perfis_titular-18_09_26.md`](./anexos/RF3_perfis_titular-18_09_26.md)
- Pendências: [`../pendencias/CHECKLIST_PENDENCIAS.md`](../pendencias/CHECKLIST_PENDENCIAS.md) (PEND-20260925-009: SMS/e-mail na aprovação com link do portal)
