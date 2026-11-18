# Regras de negócio — Botão do Pânico (VitaGuard)

> Fonte: código e docs atuais (cadastro, APK, painel, integração SAMU) + pedido operacional 18/09/2026 (perfis de titular, SIGS obrigatório no modo saúde).  
> Não substitui RN clínico SAMU. Integração CRU: no clone `samu-operacional`, `docs/01_requisitos/rn_integracao_botpan_samu.md` (`RN-INT-*`).  
> Plano de refinamento: `docs/05_progresso/legados/refinamento_cadastro_sigs_perfis-18_09_26-09_53.md` · Perfis opção B, contato e acesso: `docs/05_progresso/planos_ativos/correcao_perfis_contato_cuidador-29_09_26-16_47.md` (PF0–PF7, revisão 30/09/2026).

**IDs:** `RN-BP-*` (produto Bot_Pan). Integração CRU permanece `RN-INT-*` no SAMU.

---

## 1. Princípios

| ID | Regra |
|----|--------|
| **RN-BP-01** | Dois stacks independentes (Postgres, Auth, APK). Bot_Pan não escreve no SIGS; SAMU é o dono da ocorrência CRU e do prontuário SIGS. |
| **RN-BP-02** | Fail-closed com o SAMU: sem flag mestre / sem resposta de capabilities, a UI Bot_Pan **esconde** SOS, chat e `tel:192`. |
| **RN-BP-03** | Pânico (Safe Vida) e Saúde (assistencial) são **modos de produto**, não o mesmo botão com outro rótulo. Evento `PANIC` ≠ evento `HEALTH`. |
| **RN-BP-04** | O **cadastro** é a fonte da verdade do modo do titular. Toggle local no APK **não** pode contradizer o perfil aprovado (hoje contradiz — lacuna RF3/RF5). |
| **RN-BP-05** | Custo Maps: rastro = GPS cru; sem API paga em poll/SOS/GET. Snap/rota só na gravação, opt-in. |

---

## 2. Atores

Modelo **opção B** (PF0, 30/09/2026): `role` diz o tipo de conta; `service` (`PANIC` / `HEALTH` / `BOTH`) diz o escopo e só existe para `TITULAR` e `OPERADOR`; `contact` (booleano) é o papel de contato, agregável a qualquer perfil. O banco garante o modelo com `CHECK` (`role = CONTATO` ⇒ `contact = true`).

| Ator | Persistência | Papel |
|------|--------------|--------|
| Titular | `role = TITULAR` + `service` | Aciona alerta; é o **paciente** na CRU |
| Contato | `role = CONTATO` (só contato) ou qualquer perfil com `contact = true` | Recebe alerta dos titulares com vínculo `ATIVO`; pode pedir SOS por eles; **não** é o paciente |
| Cuidador | `role = CUIDADOR` (+ `CaregiverProfile`) | Só titulares com saúde; ver RN cuidador |
| Operador web | `role = OPERADOR` + `service` | Cadastro, mural, estações, dentro do ramo do `service` |
| Master | `role = ADMIN_MASTER` | Tudo, sem `service` |
| TARM / Regulador | SAMU | Ocorrência 195, busca SIGS, regulação |

Situação da conta (`accountStatus`): `PENDING` (aguarda aprovação), `ACTIVE`, `REJECTED`, `INACTIVE` (cancelada; reativável pelo esqueci-a-senha). Não existe mais `active`, `supportOnly` nem `role = USER`/`ADMIN`.

---

## 3. Perfis (cadastro)

Nove perfis no painel e cinco no «Solicitar cadastro» (web e APK). Todos entram pelo mesmo caminho, com senha definida pela própria pessoa.

| Perfil UI | `role` | `service` | `contact` | Cadastro público |
|-----------|--------|-----------|-----------|------------------|
| **Usuário pânico** | `TITULAR` | `PANIC` | opcional | Sim |
| **Usuário saúde** | `TITULAR` | `HEALTH` | opcional | Sim |
| **Usuário pânico & saúde** | `TITULAR` | `BOTH` | opcional | Sim |
| **Contato** | `CONTATO` | — | sempre | Sim |
| **Cuidador** | `CUIDADOR` | — | opcional | Sim |
| **Operador pânico / saúde / pânico & saúde** | `OPERADOR` | `PANIC` / `HEALTH` / `BOTH` | opcional | Não (só painel) |
| **Master** | `ADMIN_MASTER` | — | opcional | Não |

Pendentes de aprovação (**CADASTRO / Usuários Pendentes de Aprovação**): o cadastro chega com o perfil pedido e a justificativa; o aprovador confirma ou troca o perfil antes de ativar. Sem perfil + SIGS (se saúde/ambos) → não ativa. A chave **«Também é contato»** estende o papel de contato a qualquer usuário; desmarcar encerra os vínculos abertos (`endedBy OPERADOR`).

| ID | Regra |
|----|--------|
| **RN-BP-06** | Todo titular ativo tem um dos três escopos. Não existe «Usuário padrão». |
| **RN-BP-07** | Titular só pânico: APK/web **não** oferecem modo saúde nem evento `HEALTH`. |
| **RN-BP-08** | Titular só saúde: APK/web **não** oferecem botão Safe Vida / evento `PANIC`. |
| **RN-BP-09** | Titular ambos: a UI distingue os dois acionamentos (não um único switch que minta o cadastro). |
| **RN-BP-25** | Pânico e alerta próprio são bloqueados **só pelo perfil** (`CONTATO`, `CUIDADOR`, `OPERADOR`, `ADMIN_MASTER`). Titular com `contact = true` aciona normalmente. |
| **RN-BP-26** | Cadastro público nunca assume conta existente: e-mail ou CPF já cadastrado → 409 «Use Esqueci minha senha». |

### 3.1 Acesso e senha (PF2.P3 / PF4)

| ID | Regra |
|----|--------|
| **RN-BP-27** | Nenhum fluxo cria conta em nome de terceiros com senha padrão. Conta criada pelo operador nasce com senha temporária + `mustChangePassword`. |
| **RN-BP-28** | Esqueci-a-senha: e-mail ou CPF → código SMS de 6 dígitos no celular cadastrado (10 min, 5 tentativas, 1 envio/60 s); a nova senha revoga os refresh tokens. O mesmo fluxo reativa conta `INACTIVE` sem apagar vínculos. |
| **RN-BP-29** | `mustChangePassword` só por contingência (operador força, com `AuditLog`) ou rotação (`PASSWORD_MAX_AGE_DAYS`, desligada por padrão). Com a marca ativa, a API responde 403 `PASSWORD_CHANGE_REQUIRED` a tudo, exceto troca de senha, logout, `GET /auth/me` e `client-info`. |

### 3.2 Implicações no sistema

| Área | Regra |
|------|---------|
| Módulo de perfil | Um por app: `apps/backend/src/auth/profile.ts`, `apps/web/src/lib/profile.ts`, `apps/mobile/lib/user-profile.ts`. Nenhuma comparação solta de `role` fora deles. |
| Cuidador (A2) | Continua **proibido** em só-pânico. Permitido em saúde e em ambos **somente no lado saúde**. |
| Estações `service` | PANIC / HEALTH / ADMINISTRATIVE — não confundir com perfil de pessoa. |
| Hub Eventos / SAMU | `eventType` do evento, não o perfil. Perfil ambos pode gerar os dois tipos. |
| SOS CRU (`RN-INT-13`) | Linha automática de regulação: titular com saúde **e** matrícula SIGS. Só-pânico nunca entra nessa linha. |
| Contatos | Vínculo `EmergencyContact` titular ↔ usuário (§6.1). Pedido de socorro: solicitante = contato; paciente = titular. |
| Distribuição do APK | Público da release por perfis (`audienceRoles`) + «quem é contato» (`audienceContacts`); vazio = todos. `GET /app-releases/latest` informa `minSupportedBuild`. Ver `MODULO_APP_RELEASES.md`. |

---

## 4. SIGS e modo saúde

| ID | Regra |
|----|--------|
| **RN-BP-10** | Titular **Usuário saúde** ou **Usuário pânico & saúde** **só** fica `ACTIVE` com **matrícula SIGS** persistida no Bot_Pan (mínimo). Sem matrícula: não aprovar / não gravar perfil saúde. |
| **RN-BP-11** | Titular só pânico: matrícula SIGS **não** é exigida. |
| **RN-BP-12** | A matrícula identifica o paciente na CRU (`sigsPatientRef` / prontuário). Bot_Pan guarda o código; não duplica o prontuário. |
| **RN-BP-13** | Busca SIGS no cadastro Bot_Pan (RF4.P2, se aprovado): mesmo contrato da mesa TARM (`GET /sigs/patients/search` no SAMU), via M2M. **Não** abrir SQL Server no Prisma do Bot_Pan. |
| **RN-BP-14** | SIGS indisponível no momento do SOS: ocorrência CRU segue; prontuário vazio. No **cadastro**, SIGS indisponível **bloqueia** ativar perfil saúde (não ativar «no escuro»). |

### 4.1 Custo: matrícula avulsa vs busca completa TARM

| Opção | Esforço | Risco | Quando |
|-------|---------|-------|--------|
| **A — só matrícula** (texto + validar dígitos / opcional ping SAMU `by-matricula`) | Baixo (~1 P) | Operador erra o código | Mínimo de RN-BP-10 |
| **B — busca idêntica ao TARM** (tipos nome/CPF/CNS/matrícula, operadores eq/starts/contains, modal, perfil endereço) | Médio (~2–3 P) | Precisa M2M `patients:search` no SAMU + tela no Bot_Pan; sem Maps pago | Evita erro de matrícula; reusa `SigsPatientSearchModal` como referência, não copia SQL |
| **C — Bot_Pan liga no sqlteste direto** | Alto + vazamento de fronteira | Proibido (RN-BP-01) | Fora |

**Recomendação do plano:** A no RF4.P1 (gate); B no RF4.P2 se o operador confirmar o custo.

Telas: **CADASTRO / Usuários Pendentes de Aprovação** e **CADASTRO / Usuários**.

---

## 5. Eventos (Safe Vida)

| ID | Regra |
|----|--------|
| **RN-BP-15** | Alerta titular: GPS + áudio (APK), tipo conforme perfil (RN-BP-07…09), contatos avisados (push/SMS nas regras atuais). |
| **RN-BP-16** | Um `PanicEvent` aberto reutilizável na importação/SOS SAMU (janela 30 min, RN-INT-07). |
| **RN-BP-17** | Modo camuflado / ícone disfarçado é **só pânico** (não substitui saúde). |
| **RN-BP-30** | Em evento `CAMOUFLAGE`, chat do **titular** nasce **desligado**; opt-in só após ciência explícita do risco de exposição. Contatos/ops/cuidadores seguem na sala com selo (RN-044). Doc: `rn_003_chat_titular_camuflagem.md` · domínio RN-045. |

Lacuna atual: APK envia `eventType: HEALTH` se o switch local estiver ligado, **mesmo** com `User.service=PANIC`. Isso viola RN-BP-04/07 — corrigir no RF5.

---

## 6. Integração SAMU (resumo; detalhe RN-INT)

Flags no SAMU (Configurações / Integração Botão do Pânico). Default off.

```
Mestre
 ├─ Modo Pânico
 │    ├─ TARM atende direto eventos Pânico     → botão Importar no hub
 │    └─ TARM intermedia pedido de socorro Pânico → SOS na mesa TARM + chat
 └─ Modo Saúde
      ├─ TARM atende direto eventos Saúde
      ├─ TARM intermedia pedido de socorro Saúde
      └─ Regulação recebe linha automática de saúde  → só titular com saúde + SIGS
```

| ID | Regra |
|----|--------|
| **RN-BP-18** | Ligar checkbox **não** altera a busca SIGS genérica da mesa. Altera **origem Bot_Pan**: importar evento, SOS na mesa TARM (Header + ficha), ou linha na regulação. «TARM atende direto» ≠ intermedia SOS. |
| **RN-BP-19** | UAT 18/09: com TARM on e REG auto off o SOS I4 ainda cai na **Fila 1** (`AGUARDANDO_REGULACAO`); Header TARM só muda se o regulador clicar a linha; a ficha Novo atendimento não importa. RF1: intermedia on ⇒ `TARM_REGISTRADO` + Header/ficha; Fila 1 só após Encaminhar. |
| **RN-BP-20** | GPS SOS: obrigatório no APK e estação móvel; opcional no web desktop/fixa (RN-INT-12). |
| **RN-BP-21** | Paciente CRU = titular Bot_Pan; solicitante = quem autenticou o SOS. Quem tem mais de uma opção (ele mesmo, se titular, e cada titular que apoia com vínculo `ATIVO`) escolhe «Para mim / Para <titular>» (`patientBotPanUserId`); sem escolha, o titular pede para si e o contato de dois titulares recebe 400. |

### 6.1 Chat CRU vs contatos Safe Vida (estado 21/09/2026)

| Ator | Safe Vida (pânico local) | Chat SAMU (aba 192 / I4) |
|------|--------------------------|---------------------------|
| Titular (`role = TITULAR`) | Alerta, push/SMS aos contatos com vínculo `ATIVO` | Sim, após SOS para si (`authorKind=USER`) |
| Contato ou cuidador com vínculo `ATIVO` | Push, mural, ações de contato | Sim, após SOS pelo titular (`authorKind=CONTACT`; paciente = titular escolhido) |
| Operador / master | Painel mural/cadastro | M2M marca `OPERATOR` se logar no app; **sem** UI web de chat SAMU hoje |
| Equipe SAMU (TARM, REG, RO, viatura) | Não usa VitaGuard | Chat nativo `AttendanceMessage` na mesa SAMU (fora do APK) |

**Não integrado ainda (RN-INT-05 visão “chat único”):** sala única misturando operador Safe Vida, contatos convidados e CRU no mesmo thread do APK. Hoje são **dois canais**: alerta VitaGuard ↔ contatos; CRU ↔ SAMU após `attendanceId`.

**EmergencyContact:** permanece cadastro do titular (`userId` dono); não duplica prontuário SIGS. Contato **não** substitui matrícula do titular em modo saúde.

**Vínculo e co-contatos (PF3 — 30/09/2026):**

- Vínculo nasce `PENDENTE` (escolha na busca, entrada manual com conta existente ou convite consumido no cadastro) e só recebe alertas depois do aceite (`ATIVO`). Recusa e encerramento (`ENCERRADO`) guardam `endedBy` (`CONTATO`, `TITULAR`, `OPERADOR`, `SISTEMA`), motivo e `AuditLog`; não há exclusão física.
- Inclusão: busca por nome em toda a base (`GET /contacts/search`, exato sem acento e depois similaridade, até 5 resultados só com nome e município, 2 buscas / 15 min) ou entrada manual. Quem ainda não tem conta recebe `ContactInvite` (SMS + e-mail, 7 dias) com link para «Solicitar cadastro»; o cadastro com o mesmo celular ou CPF transforma o convite em vínculo `PENDENTE`. Aceitar liga `contact = true`.
- Rotas do contato: `GET /contacts/supporting` (quem eu apoio), `POST /contacts/supporting/:id/leave` (deixar, com motivo), `POST /contacts/invites/:id/accept|decline`.
- Retirar `contact` encerra todos os vínculos abertos da pessoa: pelo operador (`endedBy OPERADOR`) ou por ela mesma na tela Perfil (`endedBy CONTATO`, motivo obrigatório). Perfil **Contato** (`role = CONTATO`) não retira o papel; deixa cada vínculo ou cancela a conta.
- **Co-contatos** (`GET /contacts/peers`): o contato vê os outros contatos **ativos** do mesmo titular, **só o nome**. Telefone e e-mail dos co-contatos ficam ocultos até decisão do PO.
- Titular vê celular e e-mail do contato só com vínculo `ATIVO`; o CPF do contato nunca aparece na lista.

### 6.2 Operadores web Safe Vida (opção B — PF0/PF1, 30/09/2026)

Operação web: `role = OPERADOR` + `service` (`PANIC` | `HEALTH` | `BOTH`) — rótulos UI **Operador pânico / saúde / pânico & saúde**; `ADMIN_MASTER` sem ramo. O operador só gerencia titulares do seu ramo. Matriz em `apps/web/src/admin/permissions.ts`, espelho API `admin-scope.ts`. Substitui a opção A do CO1 (`role = ADMIN` + `supportOnly`) e a flag `BOT_PAN_OPERATOR_PROFILES` (removida no PF6).

---

## 7. GPS e estações

| ID | Regra |
|----|--------|
| **RN-BP-22** | Estação `FIXED`: coordenadas de cadastro; sem rastreio contínuo. |
| **RN-BP-23** | Estação `MOBILE`: rastreador GPS (APK de estação); SOS no web exige GPS. |
| **RN-BP-24** | Notebook: GPS obrigatório **somente** se vinculada como móvel ou viewport touch; desktop fino = opcional. |

---

## 8. APK VitaGuard

| Mudança de cadastro/SIGS | Mexe no APK? |
|--------------------------|--------------|
| Matrícula SIGS só no painel web | **Não** (gate no backend) |
| Três perfis + impedir HEALTH se cadastro é pânico | **Sim** — remover/ignorar switch local; UI conforme perfil |
| Titular ambos (dois acionamentos) | **Sim** — home/perfil |
| Mensagem se saúde sem SIGS | **Sim** (texto); bloqueio já no backend |
| Flags SAMU SOS/chat/192 | Já no APK (I2–I5); rebuild só se mudar contrato |

**RF5** lista os itens de APK. Sem alteração de `apps/mobile` no refinamento de flags SAMU (I6–I8) — confirmado 18/09.

---

## 9. Fora deste contrato

- Unificar login Bot_Pan ↔ Senhas/SIGS.
- PABX/WebRTC na TARM.
- Cutover SIGS produção (S9 SAMU).
- Religar Roads API.
- Cuidador para titular só-pânico.
- Telefone e e-mail de co-contatos (aguarda decisão do PO; hoje só o nome).
- Log de download, aprovação por ramo e relatório de distribuição (PF5, fora do fechamento PF6/PF7).

---

## 10. Referências

- Descrição funcional VitaGuard: `docs/DESCRICAO_FUNCIONAL_SISTEMA_2026-05-20.md`
- Cuidador: `docs/02-arquitetura/backend/MODO_CUIDADOR_REGRAS_NEGOCIO.md`
- Análise 06/05/2026: `docs/05_progresso/geral/RELATORIO_2026-05-06_ANALISE_REGRAS_NEGOCIO_FLUXOS_ADEQUACOES.md`
- Integração: plano I0–I8 no SAMU `integracao_funcional_botpan_samu-16_09_26-16_50.md`
