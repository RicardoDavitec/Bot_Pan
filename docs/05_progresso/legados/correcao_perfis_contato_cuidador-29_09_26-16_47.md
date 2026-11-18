# Plano de correção: perfis (opção B), papel contato agregável, cuidador e limpeza de legados

> Criado: 29/09/2026 16:47 · **Revisado: 30/09/2026 08:25** (refinamento do PO) · Pasta: `planos_ativos` · Arquivo: `correcao_perfis_contato_cuidador-29_09_26-16_47.md`
> **Linha 5 (concorrente explícita)** — Códigos **F2.S60–F2.S67** (não reutilizar PR/PH/RF/CO/SL).
> **ENCERRADA 18/11/2026 (PO):** nucleo S60–S64/S66 `[x]`; **S65** permanece aberto so como **PEND-20261118-001** (nao executado); S67.P1→inventario UAT. Arquivo → `legados/`.
> RN produto: [`../../01_requisito/Regras_de_negocio_botao_do_panico.md`](../../01_requisito/Regras_de_negocio_botao_do_panico.md) (§2 Atores, §3 Perfis, §6.1–6.2).
> Spec cuidador: [`../../02-arquitetura/backend/MODO_CUIDADOR_REGRAS_NEGOCIO.md`](../../02-arquitetura/backend/MODO_CUIDADOR_REGRAS_NEGOCIO.md) · Releases: [`../../02-arquitetura/backend/MODULO_APP_RELEASES.md`](../../02-arquitetura/backend/MODULO_APP_RELEASES.md).

## Premissa da revisão (30/09/2026)

**Toda a base atual é simulacro de teste.** Não há migração de dados a preservar: o schema novo entra de uma vez, a base de teste Bot_Pan é recriada com seed de perfis, e a base de teste SAMU é limpa das referências a usuários Bot_Pan antigos. O esforço vai para **sequência eficiente**, **integridade das regras de negócio** e **funcionamento integral**, incluindo a integração com o `samu-operacional`.

Consequências: sem inventário, sem CSV pré/pós, sem expandir-migrar-contrair, sem campos de compatibilidade para APK antigo (a versão nova do APK é obrigatória).

## Objetivo

1. **Modelo de perfis opção B:** `role` = tipo de conta (`TITULAR`, `CONTATO`, `CUIDADOR`, `OPERADOR`, `ADMIN_MASTER`); `service` (`PANIC`/`HEALTH`/`BOTH`) = escopo, só para `TITULAR` e `OPERADOR`.
2. **Papel contato agregável:** campo booleano `User.contact`. Qualquer perfil pode também ser contato; o perfil `CONTATO` continua existindo como conta que **só** é contato (`role = CONTATO` ⇒ `contact = true`).
3. **Cadastro uniforme:** todos os perfis, inclusive Contato e Cuidador, pelo mesmo «Solicitar cadastro» (web e APK), com senha própria desde o início. Fim da senha padrão e das contas `INVITED` criadas pelo titular.
4. **Vínculo de contato limpo:** `EmergencyContact` liga titular ↔ qualquer usuário; o vínculo só fica `ATIVO` quando o convidado aceita, e o aceite liga `contact = true`. Inclusão por **busca por nome em toda a base** (com similaridade) ou **entrada manual** (convite a quem ainda não tem conta).
5. **Regras de emergência corretas:** pânico bloqueado só por perfil, notificações só para vínculos ativos, SOS com paciente explícito.
6. **Distribuição controlada do APK:** download só com login, conta aprovada e perfil autorizado; log de quem baixou qual app e quando.
7. **Sem campos e código legados.**

Decisão revisada: F2.S41.P1 (opção A para operadores) → opção B (`role = OPERADOR`). Nota já registrada no plano de contingência.

## Estado de partida (29/09/2026)

| Área | Hoje | Problema |
|------|------|----------|
| `User.role` | `USER` \| `ADMIN` \| `ADMIN_MASTER` \| `CUIDADOR` | `USER` junta titulares e contato; `ADMIN` junta três operadores |
| `User.supportOnly` | contato (em `USER`) ou ramo saúde legado (em `ADMIN`) | Dois significados |
| Contato | `User` criado pelo titular com senha fixa `Trocar123!` | Tomada de conta; sem consentimento |
| Busca de contato | Por CPF, devolve nome, e-mail e telefone | Exposição de dados; CPF raramente conhecido |
| Pânico | Bloqueado se o usuário for contato de alguém | Titular que é contato de outro perde o botão |
| SOS | `findFirst` no vínculo decide o paciente | Paciente arbitrário para contato de vários titulares; titular-contato vira solicitante do outro |
| SMS escalonamento | Sem filtro de vínculo encerrado | Quem saiu continua recebendo |
| `EmergencyContact` | Vínculo + cópia de `cpf`/`name`/`phone`/`email` | Divergência e sincronização manual |
| Download APK | Portal com login, **sem log** para usuário comum | Sem rastreio de quem baixou |
| Signup web | Só três perfis de titular | Contato e cuidador sem caminho próprio |

## Princípios

| ID | Princípio |
|----|-----------|
| **PF-P1** | **Emergência primeiro:** ao fim de cada fase, titular aciona pânico/SOS e contato ativo recebe alerta. |
| **PF-P2** | **Um schema, uma vez:** F2.S60 aplica o modelo final e recria a base de teste; fases seguintes só mexem em código. |
| **PF-P3** | **Banco garante o modelo:** enums, `CHECK` de `role`/`service`/`contact`, único parcial de vínculo ativo. |
| **PF-P4** | **Um módulo de perfil por app** (API, web, mobile), com o papel `contact` agregável; nenhuma comparação solta de `role`. |
| **PF-P5** | **Integração SAMU estável:** contrato M2M (`authorKind` `USER`/`CONTACT`/`OPERATOR`, `patientService`) não muda; só o mapeamento no Bot_Pan. |
| **PF-P6** | **Custo zero de APIs pagas:** SMS só por ação explícita (convite, código de senha), nunca em loop. |

## Organograma

| Code | Título | Status | Plan ini | Plan fim |
|------|--------|--------|----------|----------|
| F2.S60 | Schema final e base de teste recriada | [x] | 2026-09-30 09:00 | 2026-10-02 18:00 |
| F2.S60.P1 | Migration única do modelo final | [x] | 2026-09-30 09:00 | 2026-10-01 12:00 |
| F2.S60.P2 | Seed de perfis e combinações de contato | [x] | 2026-10-01 13:00 | 2026-10-01 18:00 |
| F2.S60.P3 | Deploy VM067 (migrate deploy + seed + testes) | [x] | 2026-10-02 08:00 | 2026-10-02 18:00 |
| F2.S61 | Módulo de perfil e regras de emergência | [x] | 2026-10-01 08:00 | 2026-10-07 18:00 |
| F2.S61.P1 | Módulo único de perfil com `contact` agregável | [x] | 2026-10-01 08:00 | 2026-10-02 18:00 |
| F2.S61.P2 | Guards/`@Roles` e escopo de operador | [x] | 2026-10-05 08:00 | 2026-10-05 18:00 |
| F2.S61.P3 | Pânico bloqueado só por perfil | [x] | 2026-10-05 08:00 | 2026-10-05 12:00 |
| F2.S61.P4 | Notificações só para vínculos ativos | [x] | 2026-10-05 13:00 | 2026-10-06 12:00 |
| F2.S61.P5 | SOS SAMU com paciente explícito e `authorKind` correto | [x] | 2026-10-06 08:00 | 2026-10-07 18:00 |
| F2.S62 | Cadastro e perfis na interface | [x] | 2026-10-05 08:00 | 2026-10-09 18:00 |
| F2.S62.P1 | «Solicitar cadastro» com Contato e Cuidador (web + APK) | [x] | 2026-10-05 08:00 | 2026-10-07 18:00 |
| F2.S62.P2 | Painel: perfil + chave «Também é contato» | [x] | 2026-10-07 08:00 | 2026-10-08 18:00 |
| F2.S62.P3 | Senha própria no cadastro; fim da senha padrão | [x] | 2026-10-08 08:00 | 2026-10-09 12:00 |
| F2.S62.P4 | APK: telas por perfil com `contact` agregável | [x] | 2026-10-08 08:00 | 2026-10-09 18:00 |
| F2.S63 | Vínculo de contato | [x] | 2026-10-08 08:00 | 2026-10-16 18:00 |
| F2.S63.P1 | Busca de contato por nome (similaridade, 2 buscas) | [x] | 2026-10-08 08:00 | 2026-10-09 18:00 |
| F2.S63.P2 | Entrada manual e convite a quem não tem conta | [x] | 2026-10-12 08:00 | 2026-10-13 18:00 |
| F2.S63.P3 | Aceite, recusa e encerramento do vínculo | [x] | 2026-10-13 08:00 | 2026-10-14 18:00 |
| F2.S63.P4 | Retirar `contact` encerra vínculos; co-contatos | [x] | 2026-10-15 08:00 | 2026-10-16 18:00 |
| F2.S64 | Acesso e senha | [x] | 2026-10-13 08:00 | 2026-10-16 18:00 |
| F2.S64.P1 | Esqueci-a-senha com código SMS | [x] | 2026-10-13 08:00 | 2026-10-14 18:00 |
| F2.S64.P2 | `mustChangePassword` só para rotação e contingência | [x] | 2026-10-15 08:00 | 2026-10-16 18:00 |
| F2.S65 | Distribuição controlada do APK | [ ] | 2026-10-14 08:00 | 2026-10-21 18:00 |
| F2.S65.P1 | Log de download (quem, quando, qual app/versão) | [ ] | 2026-10-14 08:00 | 2026-10-15 18:00 |
| F2.S65.P2 | Público-alvo por perfil e `contact`; multi-app | [ ] | 2026-10-15 08:00 | 2026-10-16 18:00 |
| F2.S65.P3 | Aprovação com justificativa por agentes de saúde/segurança | [ ] | 2026-10-16 08:00 | 2026-10-20 18:00 |
| F2.S65.P4 | Relatório de downloads no painel | [ ] | 2026-10-20 08:00 | 2026-10-21 18:00 |
| F2.S66 | Limpeza de código legado | [x] | 2026-10-20 08:00 | 2026-10-22 18:00 |
| F2.S67 | UAT integrado, RN e encerramento | [ ] | 2026-10-22 08:00 | 2026-10-27 18:00 |
| F2.S67.P1 | UAT multiperfil Bot_Pan + SAMU | [ ] | 2026-10-22 08:00 | 2026-10-23 18:00 |
| F2.S67.P2 | RN-BP e arquitetura atualizadas | [x] | 2026-10-26 08:00 | 2026-10-26 18:00 |
| F2.S67.P3 | `git mv` plano + anexos para `legados/` | [ ] | 2026-10-27 08:00 | 2026-10-27 18:00 |

---

## Fases

### F2.S60 — Schema final e base de teste recriada

- [x] **F2.S60** O modelo final entra de uma vez; a base de teste é recriada.
  Detalhe: [`anexos/F2_S60_schema_perfis-30_09_26.md`](./anexos/F2_S60_schema_perfis-30_09_26.md)
  <!-- glpi: plan_start="2026-09-30 09:00" plan_end="2026-10-02 18:00" real_start="2026-09-30 08:45" real_end="2026-09-30 10:45" -->
  - [x] **F2.S60.P1** Uma migration com: `enum UserRole`, `enum UserService` (nullable), `User.contact`, `User.passwordChangedAt`; `CHECK` `role`/`service` e `role = CONTATO ⇒ contact`; `EmergencyContact` puro (status, datas, `displayName`, sem colunas copiadas, `contactUserId` obrigatório, único parcial); `ContactInvite`; `VerificationCode`; `AppReleaseDownload`; `DeviceToken` com `userId`; remoção de `supportOnly`, `active` (vira `accountStatus = INATIVO`), `CaregiverProfile.active`, `leftAt`/`leaveJustification`.
    Critério: `prisma migrate dev` limpo; `prisma validate`; build backend verde.
    Feito: migration `20260930090000_pf0_perfis_opcao_b` (com reparo de drift do VM067), backend adaptado, `tsc`/`nest build` e 26 suítes/81 testes verdes; `migrate diff` banco → schema vazio (PGlite). Desvios, itens antecipados de F2.S61/F2.S63 e compatibilidade temporária: anexo F2.S60 § Implementação PF0.P1.
    <!-- glpi: plan_start="2026-09-30 09:00" plan_end="2026-10-01 12:00" real_start="2026-09-30 08:45" real_end="2026-09-30 09:00" -->
  - [x] **F2.S60.P2** `prisma/seed.ts`: um usuário por perfil (titular pânico/saúde/ambos, contato, cuidador, operador pânico/saúde/ambos, master), titular com `contact = true`, cuidador com `contact = true`, vínculos ativos/pendentes/encerrados, convite pendente, releases de teste.
    Critério: seed idempotente; tabela de logins de teste no anexo F2.S60 (senhas só no `.env` de homolog).
    Feito: perfis `@bot-pan.teste` só com `SEED_TEST_PROFILES=true`; seed rodado duas vezes sem erro (PGlite); releases fora do seed (publicadas pelo painel); senha do master existente só muda se informada no `.env`.
    <!-- glpi: plan_start="2026-10-01 13:00" plan_end="2026-10-01 18:00" real_start="2026-09-30 08:50" real_end="2026-09-30 09:05" -->
  - [x] **F2.S60.P3** VM067 via SSH: `scripts/deploy-pf0-perfis.sh` — `migrate deploy` (não `reset`: init é dump PG17, ver anexo) + seed + testes unitários no estágio `builder` da imagem, depois `up` do backend. SAMU: base Bot_Pan não é recriada (IDs de usuários e eventos preservados), então a limpeza SQL do anexo só vale se houver recriação futura.
    Critério: `/health` ok; login com cada usuário do seed; SAMU sem erro ao listar atendimentos antigos.
    Feito: 1ª execução falhou (view manual `user_perfil` + `BEGIN/COMMIT` parcial); migration corrigida (atômica, idempotente, recria a view) e reaplicada. Build, migration, seed e testes OK no VM067 (30/09 10:45).
    <!-- glpi: plan_start="2026-10-02 08:00" plan_end="2026-10-02 18:00" real_start="2026-09-30 09:05" real_end="2026-09-30 10:45" -->

### F2.S61 — Módulo de perfil e regras de emergência

- [x] **F2.S61** Regras centralizadas e corretas para todos os perfis, com `contact` agregável.
  Detalhe: [`anexos/F2_S60_schema_perfis-30_09_26.md`](./anexos/F2_S60_schema_perfis-30_09_26.md) (§ Módulo de perfil e § Regras)
  Fechamento: APK `v2.21_vc62`; deploy no VM067 por `scripts/deploy-pf1-perfis.sh` (sem migration; jest no builder + up backend/frontend).
  <!-- glpi: plan_start="2026-10-01 08:00" plan_end="2026-10-07 18:00" real_start="2026-09-30 09:13" real_end="2026-09-30 10:55" -->
  - [x] **F2.S61.P1** Um módulo por app — `apps/backend/src/auth/profile.ts`, `apps/web/src/lib/profile.ts`, `apps/mobile/lib/user-profile.ts` — com `isTitular`, `isContatoOnly` (`role = CONTATO`), `canBeContact` (`contact = true`), `isCuidador`, `isOperador`, `isMaster`, `hasPanic`, `hasHealth`, `canTriggerPanic`, `canRequestSos`. Todas as telas e serviços usam só esses helpers.
    Critério: `rg "role === '|supportOnly"` só dentro dos módulos de perfil; testes unitários da matriz do anexo.
    Feito: `apps/web/src/lib/profile.ts` (novo) e `apps/mobile/lib/user-profile.ts` com os helpers; painel com `role`/`service` novos (guard `/admin` aceita `OPERADOR`, opções Contato e Cuidador na edição/aprovação, status `INACTIVE`); APK sem `supportOnly` (cadastro envia `profileType` `TITULAR`/`CONTATO`/`CUIDADOR`); `admin-data-page.tsx` (tela morta) removida; `auth/profile.spec.ts` com a matriz (10 perfis). Restam fora do módulo só os campos `supportOnly` de compatibilidade (F2.S66), o papel do participante da sala (`OPERATOR`) e o resolvedor `samu-sos.ts`. 27 suítes/93 testes verdes.
    <!-- glpi: plan_start="2026-10-01 08:00" plan_end="2026-10-02 18:00" real_start="2026-09-30 09:13" real_end="2026-09-30 09:18" -->
  - [x] **F2.S61.P2** `@Roles('ADMIN', …)` → `OPERADOR`; `admin-scope.ts` e `permissions.ts` por `service` do operador; `web-profile.ts` com `isContact = contact`.
    Critério: matriz F2.S41 (operador pânico/saúde/ambos, master) inalterada nos testes.
    Feito: `@Roles`, `admin-scope.ts` e `web-profile.ts` no F2.S60.P1; `apps/web/src/admin/permissions.ts` espelha `canActorManageTitular` no PF1.P1. `admin-scope.spec` verde.
    <!-- glpi: plan_start="2026-10-05 08:00" plan_end="2026-10-05 18:00" real_start="2026-09-30 09:13" real_end="2026-09-30 09:18" -->
  - [x] **F2.S61.P3** `panic-events.service.create`: bloqueia só `CONTATO`, `CUIDADOR`, `OPERADOR`, `ADMIN_MASTER`; titular com `contact = true` aciona normalmente.
    Critério: teste — titular A contato de titular B aciona pânico.
    Feito: regra no F2.S60.P1 (`canTriggerOwnAlert`); `panic-events.service.spec.ts` cobre titular-contato liberado (sem consultar vínculo) e contato/cuidador/operador/master barrados.
    <!-- glpi: plan_start="2026-10-05 08:00" plan_end="2026-10-05 12:00" real_start="2026-09-30 10:46" real_end="2026-09-30 10:50" -->
  - [x] **F2.S61.P4** Push, SMS, voz, sala e lembretes: só vínculos `status = ATIVO`, dados lidos de `contactUser`.
    Critério: teste — vínculo encerrado ou pendente não recebe nada.
    Feito: filtros `ATIVO` no F2.S60.P1 (inclui workers de escalonamento e lembrete, antes sem filtro); spec cobre push/SMS e abertura do alerta para `PENDENTE`/`ENCERRADO` e verifica o filtro em toda consulta de vínculo de push, SMS, voz, sala e lembretes.
    <!-- glpi: plan_start="2026-10-05 13:00" plan_end="2026-10-06 12:00" real_start="2026-09-30 10:46" real_end="2026-09-30 10:50" -->
  - [x] **F2.S61.P5** `samu-sos.service`: paciente explícito (`patientBotPanUserId`) sempre que o solicitante tem mais de uma opção (ele mesmo, se titular, e cada titular que apoia); `authorKind = USER` se paciente = solicitante, `CONTACT` se paciente é titular apoiado (contato ou cuidador), `OPERATOR` para operador/master. APK mostra a escolha «Para mim / Para <titular>». `samu-chat.service` usa o mesmo resolvedor.
    Critério: testes `samu-sos.spec` para titular puro, titular-contato, contato de dois titulares, cuidador; UAT com TARM (prefixos `USR`/`CNT`/`OPR` corretos no SAMU, sem mudança lá).
    Feito: resolvedor no F2.S60.P1; `GET /integrations/samu/sos/patients` lista «para mim» + titulares apoiados (mesma regra do SOS); APK (aba 192) mostra a escolha quando há mais de uma opção e sempre envia `patientBotPanUserId`. Sem escolha, titular pede para si (SOS nunca falha por falta de escolha); contato de dois titulares recebe 400. `samu-sos.spec` cobre titular puro, titular-contato, contato de dois titulares, vínculo pendente e cuidador. `samu-chat.service` mantém o autor pelo dono do evento. UAT com TARM em PF7.P1.
    <!-- glpi: plan_start="2026-10-06 08:00" plan_end="2026-10-07 18:00" real_start="2026-09-30 10:50" real_end="2026-09-30 11:05" -->

### F2.S62 — Cadastro e perfis na interface

- [x] **F2.S62** Mesmo caminho de cadastro e acesso para todos os perfis.
  Detalhe: [`anexos/F2_S60_schema_perfis-30_09_26.md`](./anexos/F2_S60_schema_perfis-30_09_26.md) (§ Cadastro)
  Fechamento: APK `v2.22_vc63`; deploy no VM067 por `scripts/deploy-pf2-perfis.sh` (sem migration). 30 suítes / 122 testes unitários verdes na estação.
  <!-- glpi: plan_start="2026-10-05 08:00" plan_end="2026-10-09 18:00" real_start="2026-09-30 11:19" real_end="2026-09-30 11:32" -->
  - [x] **F2.S62.P1** «Não possui acesso? Solicitar cadastro» (web `signup-page.tsx`, na sequência da tela de login) e cadastro do APK: listbox Perfil com **Usuário pânico, Usuário saúde, Usuário pânico & saúde, Contato, Cuidador**. Contato grava `role = CONTATO`, `contact = true`, `service` nulo; Cuidador grava `role = CUIDADOR` + `CaregiverProfile`. Campo **justificativa** (F2.S65.P3). Aceitar `?perfil=CONTATO&convite=<código>` vindo do convite (F2.S63.P2).
    Critério: cadastro de cada perfil pela web e pelo APK chega à fila de aprovação com perfil e justificativa.
    Feito: web e APK com os cinco perfis, justificativa (até 500) e parâmetros `perfil`/`convite`; `RegisterDto.inviteCode` → `ContactsService.consumeInviteCode` cria vínculo `PENDENTE` titular → nova conta e consome o convite (código inválido, expirado ou já usado não bloqueia o cadastro); fila de pendentes mostra a justificativa sob o nome e pré-seleciona o perfil pedido. `contacts-invite.spec.ts` (6 casos).
    <!-- glpi: plan_start="2026-10-05 08:00" plan_end="2026-10-07 18:00" real_start="2026-09-30 11:19" real_end="2026-09-30 11:22" -->
  - [x] **F2.S62.P2** Painel (usuários e pendentes): combo com os nove perfis da tabela «Perfis alvo» + chave **«Também é contato»**. Perfil Contato ⇒ chave marcada e travada. O operador pode estender o papel de contato a qualquer usuário.
    Critério: editar qualquer usuário preserva `contact`; desmarcar encerra vínculos (F2.S63.P4).
    Feito: componente `ContactToggle` (web) em novo usuário, edição, aprovação na tela Usuários e na tela Pendentes; `contactForRole` no `lib/profile.ts`; desmarcar pede confirmação e o backend encerra vínculos `PENDENTE`/`ATIVO` do usuário como contato (`endedBy = OPERADOR`). `users-contact.spec.ts` (5 casos: preserva ao editar e ao trocar perfil, estende, desmarca com cascata, Contato travado).
    <!-- glpi: plan_start="2026-10-07 08:00" plan_end="2026-10-08 18:00" real_start="2026-09-30 11:22" real_end="2026-09-30 11:24" -->
  - [x] **F2.S62.P3** Toda conta nasce com senha definida pela própria pessoa (cadastro) ou, no cadastro assistido pelo operador, com senha temporária + `mustChangePassword`. Nenhum fluxo cria `User` em nome de terceiros com senha padrão.
    Critério: `rg "Trocar123|INVITED_INITIAL"` vazio; `registrationSource = INVITED` deixa de ser gravado.
    Feito: `Trocar123`/`INVITED_INITIAL` já saíram no F2.S60.P1 (contatos viram convite). Conta criada pelo painel (usuários e cuidadores) e senha redefinida pelo operador gravam `mustChangePassword = true`; troca pelo próprio usuário grava `false`. Web ganhou `/trocar-senha` (o `RequireAuth` desvia enquanto a flag estiver ligada); APK já desviava no login. Mínimo da troca alinhado a 8 caracteres. Removido `apps/web/public/index.html` (painel estático antigo, sobrescrito pelo build, com opção «Cadastro por convite»). `users-contact.spec.ts` +2 casos.
    <!-- glpi: plan_start="2026-10-08 08:00" plan_end="2026-10-09 12:00" real_start="2026-09-30 11:24" real_end="2026-09-30 11:26" -->
  - [x] **F2.S62.P4** APK: abas e tela inicial pelo módulo de perfil — titular (pânico/saúde conforme `service`) + aba «Quem eu apoio» se `contact = true`; contato só (alertas, convites, quem apoio); cuidador (titulares saúde) + «Quem eu apoio» se `contact = true`.
    Critério: build numerado; captura de cada combinação do seed.
    Feito: `user-profile.ts` com `showsAlertHome` (só titular), `showsReceivedAlerts` (só contato) e `showsSupportTab` (contato ou convite pendente). Nova aba «Apoio» (`components/SupportPanel.tsx`) nos grupos titular e cuidador: convites pendentes com «Aceitar» (`POST /contacts/invites/:id/accept`, badge com a contagem) e titulares apoiados; aceitar recalcula as abas (`lib/profile-events.ts`). Perfil Contato entra direto em «Alerta» e não vê a aba do botão. Recusa e encerramento pela aba ficam no PF3.P3. APK numerado no fechamento do F2.S62; capturas no UAT com o seed.
    <!-- glpi: plan_start="2026-10-08 08:00" plan_end="2026-10-09 18:00" real_start="2026-09-30 11:26" real_end="2026-09-30 11:28" -->

### F2.S63 — Vínculo de contato

- [x] **F2.S63** Titular escolhe qualquer usuário da base ou convida quem ainda não tem conta; o vínculo só vale após aceite, que liga `contact = true` no convidado.
  Detalhe: [`anexos/F2_S63_vinculo_contato-29_09_26.md`](./anexos/F2_S63_vinculo_contato-29_09_26.md)
  <!-- glpi: plan_start="2026-10-08 08:00" plan_end="2026-10-16 18:00" real_start="2026-09-30 11:35" real_end="2026-09-30 11:48" -->
  - [x] **F2.S63.P1** `GET /contacts/search?name=`: nome exato (sem acento, sem caixa) primeiro; se não houver, similaridade (`pg_trgm`, limiar configurável) com até 5 resultados. Universo: **toda a base** de usuários ativos (com ou sem `contact`), exceto o próprio e os já vinculados; escolher alguém com `contact = false` gera convite, e o aceite liga `contact = true`. Resultado mostra só nome e município. **No máximo duas buscas** por inclusão (contadas no backend por titular, janela de 15 min); depois disso, só entrada manual. Dados (nome, telefone, e-mail) são importados para o formulário **apenas após a escolha**.
    Critério: testes de exato, similar, limite de duas buscas e ausência de CPF/telefone/e-mail na lista.
    Feito: `GET /contacts/search?name=` (só titular; mínimo 2 palavras ou 5 letras; exato por `f_unaccent_lower`, senão `similarity >= CONTACT_SEARCH_MIN_SIMILARITY` (padrão 0,4), até 5; `ContactSearchLog` conta 2 buscas / 15 min → 429) e `GET /contacts/search/:id/preview` (nome, celular, e-mail + `AuditLog CONTACT_DATA_IMPORTED`). Removido `GET /contacts/lookup-by-cpf`. `contacts-search.spec.ts` (7 casos) e e2e da busca sem CPF/telefone/e-mail.
    <!-- glpi: plan_start="2026-10-08 08:00" plan_end="2026-10-09 18:00" real_start="2026-09-30 11:35" real_end="2026-09-30 11:37" -->
  - [x] **F2.S63.P2** Entrada manual (nome, celular, e-mail, CPF opcional) e edição livre dos dados antes de enviar. Quem não tem conta recebe **convite** (`ContactInvite`, SMS + e-mail) com link para «Solicitar cadastro» já com perfil Contato. Ao se cadastrar (qualquer perfil) com o mesmo celular ou CPF, o convite vira vínculo `PENDENTE`.
    Critério: convite → cadastro → vínculo pendente em aparelho limpo.
    Feito: `UserMessageService` (SMS + SMTP transacional, extraído do aviso de aprovação). `POST /contacts` recebe só `contactUserId` + apelido (escolha da busca) e avisa por SMS; `POST /contacts/invite` (entrada manual): celular/CPF de conta existente → vínculo `PENDENTE` com o nome digitado, senão `ContactInvite` de 7 dias com SMS + e-mail `…/signup?perfil=CONTATO&convite=CÓDIGO`; resposta sempre neutra. `POST /contacts/invite/:id/resend` (1×/h via `AuditLog CONTACT_INVITE_SENT`); versões do operador em `for-user/:userId`. Lista traz convites abertos (`kind`), sem CPF, e celular/e-mail do contato só com vínculo `ATIVO`. Cadastro ignora `contactCpfs` e consome convites abertos pelo celular ou CPF. APK: busca (2 tentativas) → escolha → formulário, ou entrada manual; cartão com status, reenviar e cancelar; seção de CPFs de contato saiu do cadastro. Web: `admin-contacts-page` refeita (status, convites, inclusão por usuário ou convite). `contacts-manual-invite.spec.ts` (5 casos).
    <!-- glpi: plan_start="2026-10-12 08:00" plan_end="2026-10-13 18:00" real_start="2026-09-30 11:37" real_end="2026-09-30 11:44" -->
  - [x] **F2.S63.P3** Aceite/recusa no APK («Convites»); aceitar marca `contact = true` (consentimento) e o vínculo fica `ATIVO`. Encerramento por qualquer lado (`endedBy` `CONTATO`/`TITULAR`/`OPERADOR`) com motivo e `AuditLog`; sem exclusão física.
    Critério: vínculo pendente não recebe alerta; encerrado sai de todas as notificações.
    Feito: `POST /contacts/invites/:id/decline` (`ENCERRADO`, `endedBy CONTATO`, `AuditLog CONTACT_INVITE_DECLINED`); `DELETE /contacts/:id` aceita `reason` (`endedBy TITULAR`); `DELETE /contacts/for-user/:userId/:id` do operador (`endedBy OPERADOR`, ator no `AuditLog CONTACT_LINK_ENDED`/`CONTACT_INVITE_CANCELLED`). Rotas novas `GET /contacts/supporting` e `POST /contacts/supporting/:id/leave`; `my-support-links` e `leave-as-contact` ficam como alias até PF6. Aba «Apoio» ganhou «Recusar» e «Deixar» (com motivo). Conferido: todos os disparos de alerta (pânico, escalonamento, voz, sala, SAMU) filtram `status = ATIVO`. `contacts-end.spec.ts` (4 casos).
    <!-- glpi: plan_start="2026-10-13 08:00" plan_end="2026-10-14 18:00" real_start="2026-09-30 11:45" real_end="2026-09-30 11:45" -->
  - [x] **F2.S63.P4** Retirar `contact` de um usuário (operador ou ele mesmo, exceto perfil Contato) encerra os vínculos ativos com `endedBy` correspondente. Co-contatos: só vínculos ativos, só nome (decisão PO para telefone).
    Critério: teste de encerramento em cascata; RN §6 registra a regra de co-contatos.
    Feito: `POST /contacts/supporting/retire` (justificativa obrigatória; `contact = false`, vínculos abertos `ENCERRADO` por `CONTATO`, `AuditLog CONTACT_ROLE_RETIRED`; perfil Contato → 400). Operador desmarcando `contact` agora audita `CONTACT_ROLE_REMOVED` com o ator. Co-contatos (`/contacts/peers` e co-contatos do alerta recebido) só com nome. APK: Perfil › «Deixar de ser contato de emergência» (fora do perfil Contato); telas de co-contatos sem telefone/e-mail. RN-BP §6.1 ganhou «Vínculo e co-contatos». `contacts-retire.spec.ts` (3 casos). Backend: 34 suítes / 141 testes.
    <!-- glpi: plan_start="2026-10-15 08:00" plan_end="2026-10-16 18:00" real_start="2026-09-30 11:46" real_end="2026-09-30 11:48" -->

### F2.S64 — Acesso e senha

- [x] **F2.S64** Senha trocada só por quem prova posse do telefone; troca forçada só por política.
  Detalhe: [`anexos/F2_S64_acesso_senha-30_09_26.md`](./anexos/F2_S64_acesso_senha-30_09_26.md)
  <!-- glpi: plan_start="2026-10-13 08:00" plan_end="2026-10-16 18:00" real_start="2026-09-30 11:49" real_end="2026-09-30 11:52" -->
  - [x] **F2.S64.P1** Esqueci-a-senha: e-mail ou CPF → código SMS de 6 dígitos no celular cadastrado (10 min, 5 tentativas, 1 envio/60 s) → nova senha; revoga refresh tokens. Reativação de conta inativa pelo mesmo fluxo, sem apagar vínculos. Cadastro público nunca assume conta existente.
    Critério: sem código válido nada muda; testes de expiração e tentativas.
    Feito: `PasswordRecoveryService` com `POST /auth/password/start` (resposta neutra; código HMAC em `VerificationCode`, 10 min, 1 envio/60 s por finalidade, códigos anteriores invalidados; `ACCOUNT_REACTIVATION` se conta `INACTIVE`) e `POST /auth/password/complete` (5 tentativas; nova senha, `mustChangePassword = false`, reativa conta, apaga refresh tokens, `AuditLog PASSWORD_RESET_BY_CODE`/`ACCOUNT_REACTIVATED_BY_CODE`). Removido `POST /auth/forgot-password`. Cadastro com e-mail/CPF existente → 409 «Use Esqueci minha senha» (sem recadastro que encerrava vínculos). Login de conta cancelada orienta a reativação. Web `login-page` e APK `forgot-password.tsx` em duas etapas. `password-recovery.spec.ts` (8 casos).
    <!-- glpi: plan_start="2026-10-13 08:00" plan_end="2026-10-14 18:00" real_start="2026-09-30 11:49" real_end="2026-09-30 11:50" -->
  - [x] **F2.S64.P2** `mustChangePassword` só em contingência (operador força) e rotação periódica (`PASSWORD_MAX_AGE_DAYS`, desligado por padrão, calculado por `passwordChangedAt`). Guard no backend: com a marca ativa, só troca de senha, logout e `users/me`.
    Critério: e2e do guard; rotação ligada em homolog com 1 dia força a troca.
    Feito: `password-policy.ts` (`PASSWORD_MAX_AGE_DAYS`, vazio = desligado; sem `passwordChangedAt` não força). `JwtAuthGuard` bloqueia com 403 `PASSWORD_CHANGE_REQUIRED` tudo exceto `POST /auth/change-password`, `POST /auth/logout`, `GET /auth/me` e `GET /auth/client-info` (tokens de serviço passam). Login e `/auth/me` devolvem `mustChangePassword` já considerando a validade. `PATCH /users/:id/force-password-change` com `AuditLog FORCE_PASSWORD_CHANGE`; botão «Forçar troca de senha» em Usuários. Web `ApiClient` e APK `api()` levam o 403 para a troca de senha. `password-change.guard.spec.ts` (6 casos); homolog com `PASSWORD_MAX_AGE_DAYS=1` fica para o UAT no servidor. Backend: 36 suítes / 155 testes.
    <!-- glpi: plan_start="2026-10-15 08:00" plan_end="2026-10-16 18:00" real_start="2026-09-30 11:51" real_end="2026-09-30 11:52" -->

### F2.S65 — Distribuição controlada do APK

> **18/11/2026:** feature **nao executada**. Extraida para **PEND-20261118-001** antes de qualquer arquivo desta linha. Nao marcar S65 como `[x]` no encerramento.

- [ ] **F2.S65** Download só com login: para registrar quem baixou qual app e quando, e para conter instalações sem justificativa. → **PEND-20261118-001**
  Detalhe: [`anexos/F2_S65_distribuicao_apk-29_09_26.md`](./anexos/F2_S65_distribuicao_apk-29_09_26.md)
  - [ ] **F2.S65.P1** Tabela `AppReleaseDownload` (usuário, release, app/variante, versão, data, IP, user-agent, canal `PORTAL`/`APP_UPDATE`); gravada em todo download (portal e admin).
    Critério: cada download gera uma linha; falha de gravação bloqueia o download.
    <!-- glpi: plan_start="2026-10-14 08:00" plan_end="2026-10-15 18:00" -->
  - [ ] **F2.S65.P2** Público-alvo da release por lista de perfis + opção «contatos» (`contact = true`), por app/variante (preparado para mais de um app). Só conta `ATIVO` baixa. Limite de downloads por usuário/dia configurável.
    Critério: contato não baixa release restrita a titulares; segundo app de teste aparece só para o público dele.
    <!-- glpi: plan_start="2026-10-15 08:00" plan_end="2026-10-16 18:00" -->
  - [ ] **F2.S65.P3** Aprovação do cadastro como porta da distribuição: justificativa obrigatória no cadastro; aprovação pelo operador do ramo (saúde ou segurança/pânico); configuração de aprovação automática por perfil (ex.: Contato com convite válido de titular ativo = justificado). Cuidador sempre manual.
    Critério: cadastro sem justificativa recusado; Contato com convite aprovado automaticamente se a opção estiver ligada.
    <!-- glpi: plan_start="2026-10-16 08:00" plan_end="2026-10-20 18:00" -->
  - [ ] **F2.S65.P4** Painel: relatório de downloads com filtros (app, versão, perfil, período, usuário) e exportação CSV.
    Critério: relatório bate com `AppReleaseDownload`.
    <!-- glpi: plan_start="2026-10-20 08:00" plan_end="2026-10-21 18:00" -->

### F2.S66 — Limpeza de código legado

- [x] **F2.S66** Remover o que o schema de F2.S60 tornou morto.
  Detalhe: [`anexos/F2_S66_limpeza_legados-29_09_26.md`](./anexos/F2_S66_limpeza_legados-29_09_26.md)
  Critério: verificação `rg` do anexo vazia; builds backend, web e mobile verdes; `minSupportedBuild` publicado.
  Feito: saíram `supportOnly`/`active` dos DTOs e respostas de usuário, `supportOnly`/`contactCpfs`/`profileType USER` do cadastro (e `notFoundCpfs` da resposta), `ownerType`/`ownerId` do token de dispositivo, aliases `leftAt`/`leaveJustification` e as rotas `my-support-links`/`leave-as-contact`. Distribuição usa `audienceRoles` + `audienceContacts` (painel com caixas por perfil e «quem já é contato»; nada marcado = todos); F2.S65.P2 herda isso e fica só com multi-app. `GET /app-releases/latest` devolve `minSupportedBuild` (env `APP_MIN_SUPPORTED_BUILD`, padrão 65); APK 2.24 abre «Atualizacao obrigatoria» sem «Agora nao» abaixo desse build (APK antigo só vê a atualização comum). SIGS `lookupByCpf` renomeado para `findSigsByCpf`; variáveis do APK renomeadas. As duas verificações `rg` voltam vazias; 37 suítes/159 testes verdes.
  <!-- glpi: plan_start="2026-10-20 08:00" plan_end="2026-10-22 18:00" real_start="2026-09-30 14:50" real_end="2026-09-30 14:58" -->

### F2.S67 — UAT integrado, RN e encerramento

- [x] **F2.S67** Validar todos os perfis ponta a ponta — encerrado PO 18/11 (P2 docs `[x]`; P1 UAT→inventario; P3 arquivo).
  - inicio_real: 2026-10-26 08:00
  - fim_real: 2026-11-18 09:20
  - [ ] **F2.S67.P1** Roteiro do anexo F2.S60 (§ UAT): cadastro de cada perfil, aprovação, download com log, busca e convite de contato, aceite, pânico do titular-contato, SOS «para mim» e «para titular» com TARM respondendo no chat (`USR`/`CNT`/`OPR`), cuidador com titular saúde, operador de cada ramo, esqueci-a-senha.
    Preparado: checklist no anexo F2.S60 § «Checklist do UAT geral» (inclui APK 2.23 → 2.24, `minSupportedBuild`, público da release; download com log fica para F2.S65.P1 / **PEND-20261118-001**) e `scripts/deploy-pf-geral.sh`. Falta a execução no VM067 com a TARM.
    **18/11/2026:** UAT sem retorno → `INVENTARIO_UAT_PARA_PLANO_TESTE_GERAL_2026-11-18.md` / **PEND-20261118-004**.
    <!-- glpi: plan_start="2026-10-22 08:00" plan_end="2026-10-23 18:00" real_start="2026-09-30 15:02" -->
  - [x] **F2.S67.P2** RN-BP §2, §3, §6.1–6.2 e §9; `MODO_CUIDADOR_REGRAS_NEGOCIO.md`; `MODULO_APP_RELEASES.md`.
    Feito: RN-BP §2 (atores opção B, `accountStatus`), §3 (nove perfis, RN-BP-25/26 e §3.1 acesso e senha RN-BP-27…29), RN-BP-21 (paciente explícito), §6.1 (busca, convite, rotas `supporting`), §6.2 (`role = OPERADOR`), §9 (co-contatos e F2.S65 fora). Cuidador ganhou § 0 (C0.1…C0.6). App-releases: público explícito e build mínimo. Flag `BOT_PAN_OPERATOR_PROFILES` (rótulos da opção A) removida do código, `.env.example` e anexo CO4.
    <!-- glpi: plan_start="2026-10-26 08:00" plan_end="2026-10-26 18:00" real_start="2026-09-30 14:59" real_end="2026-09-30 15:02" -->
  - [x] **F2.S67.P3** `git mv` plano e anexos PF para `../legados/`; atualizar `README.md` (18/11/2026).
    - inicio_real: 2026-11-18 09:13
    - fim_real: 2026-11-18 09:20
    <!-- glpi: plan_start="2026-10-27 08:00" plan_end="2026-10-27 18:00" -->

---

## Perfis alvo

| Perfil (UI) | `role` | `service` | `contact` | Alerta próprio | SOS SAMU |
|-------------|--------|-----------|-----------|----------------|----------|
| Usuário pânico | `TITULAR` | `PANIC` | opcional | pânico | para si; para titular apoiado se `contact` |
| Usuário saúde | `TITULAR` | `HEALTH` | opcional | saúde | idem |
| Usuário pânico & saúde | `TITULAR` | `BOTH` | opcional | pânico e saúde | idem |
| Contato | `CONTATO` | nulo | **sempre** | não | só para titular apoiado |
| Cuidador | `CUIDADOR` | nulo | opcional | não | titular saúde vinculado; titular apoiado se `contact` |
| Operador pânico / saúde / ambos | `OPERADOR` | `PANIC`/`HEALTH`/`BOTH` | opcional | não | painel |
| Admin master | `ADMIN_MASTER` | nulo | opcional | não | painel |

Qualquer usuário pode ser convidado (vínculo `PENDENTE`); `contact = true` é exigido para o vínculo ficar `ATIVO`. Quem liga: o próprio cadastro como Contato, o aceite de um convite ou o operador.

## Onde ficou cada ponto da revisão de 30/09

| Pedido do PO | Item |
|--------------|------|
| Base é simulacro; foco em sequência, regras e integração | Premissa; F2.S60 (schema único + reset); F2.S61.P5 e F2.S67.P1 (SAMU) |
| Busca por nome, similaridade, importar após escolha, máx. 2 buscas, manual e edição | F2.S63.P1, F2.S63.P2 |
| Busca alcança toda a base (convidado com `contact = false` passa a `true` no aceite) — revisão 30/09 08:39 | F2.S63.P1, F2.S63.P3 |
| Todo perfil pode ser contato; campo `contact`; perfil CONTATO ⇒ `contact` | F2.S60.P1, F2.S61.P1, F2.S62.P2, tabela «Perfis alvo» |
| Contato e Cuidador em «Solicitar cadastro» | F2.S62.P1 |
| Operador estende papel de contato a qualquer usuário | F2.S62.P2, F2.S63.P4 |
| Sem senha padrão; `mustChangePassword` só para rotação/contingência | F2.S62.P3, F2.S64.P2 |
| Módulo único de perfil com papel agregável | F2.S61.P1 |
| Vínculo considerando `contact` agregável | F2.S63 |
| Download com login para log e controle de distribuição | F2.S65 |

## Riscos e respostas

| Risco | Gatilho | Resposta |
|-------|---------|----------|
| Titular sem pânico | Regra por vínculo reintroduzida | F2.S61.P3 + teste dedicado; UAT F2.S67.P1 |
| SOS com paciente errado | Solicitante com vários vínculos | F2.S61.P5 exige escolha explícita; teste com contato de dois titulares |
| SAMU recebe `authorKind` inválido | Mapeamento `OPERADOR` esquecido | Resolvedor único + `samu-sos.spec`; contrato SAMU inalterado |
| APK antigo em aparelho de teste | Schema novo sem compatibilidade | `minSupportedBuild` + reinstalação pelo portal (F2.S65) |
| Busca por nome expõe pessoas | Varredura por nomes comuns em toda a base | Até 5 resultados, só nome e município, dados só após a escolha, 2 buscas por inclusão, `ContactSearchLog` + `AuditLog` da importação |
| SMS não chega | Gateway fora | Convite também por e-mail; operador reenvia; reset assistido |

## Dependências

```mermaid
flowchart LR
  F2.S60[F2.S60 Schema + reset] --> F2.S61[F2.S61 Perfil e regras]
  F2.S61 --> F2.S62[F2.S62 Cadastro e UI]
  F2.S61 --> F2.S63[F2.S63 Vínculo]
  F2.S62 --> F2.S63
  F2.S61 --> F2.S64[F2.S64 Acesso e senha]
  F2.S62 --> F2.S65[F2.S65 Distribuição]
  F2.S63 --> F2.S66[F2.S66 Limpeza]
  F2.S64 --> F2.S66
  F2.S65 --> F2.S66
  F2.S66 --> F2.S67[F2.S67 UAT integrado]
```

Deploy (VM067, via SSH): backend Bot_Pan → web → APK pelo portal. SAMU: só o script de limpeza de referências (F2.S60.P3); nenhum deploy de código SAMU previsto.

## Referências

- Operadores (opção A anterior): [`contingencia_operadores_cuidador_chat-21_09_26-11_57.md`](./contingencia_operadores_cuidador_chat-21_09_26-11_57.md) · [`anexos/F2_S41_matriz_atores_operadores-21_09_26.md`](./anexos/F2_S41_matriz_atores_operadores-21_09_26.md)
- Perfis titular: [`anexos/F2_S33_perfis_titular-18_09_26.md`](./anexos/F2_S33_perfis_titular-18_09_26.md)
- Chat SAMU: [`anexos/F2_S43_chat_integrado_rn_int05-21_09_26.md`](./anexos/F2_S43_chat_integrado_rn_int05-21_09_26.md)
- Pendências: [`../pendencias/CHECKLIST_PENDENCIAS.md`](../pendencias/CHECKLIST_PENDENCIAS.md) (PEND-20260925-009: aviso de aprovação com link do portal)
