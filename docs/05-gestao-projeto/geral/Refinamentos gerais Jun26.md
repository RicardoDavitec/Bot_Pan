# Refinamentos gerais — Jun/2026

> **Fonte de direcao:** este arquivo e a ordem abaixo definem a sequencia de trabalho.  
> **Ligacao telefonica (itens 11.x):** planejada para **depois** dos itens das fases 1–3 — ver [Plano de acao — escalonamento ligacao voz](PLANO_ACAO_ESCALONAMENTO_LIGACAO_VOZ_2026-06-22.md).

---

## Ordem de execucao recomendada

Criterios: **dependencias tecnicas** → **dados cadastrais** → **UX contato** → **operacao/distribuicao** → **tecnico complexo pausado (2.1)** → **escalonamento voz (11.x)** → **grandes features (8.x, 9.x)**.

| Ordem | Fase | Item | Modulo(s) | Status | Depende de |
|-------|------|------|-----------|--------|------------|
| — | ✅ Concluido | 1.1–1.4, 2.2, 5.1–5.3, 6.1 | Mobile / Web | Concluido | — |
| **1** | Cadastro | **10.1** | Mobile, Backend, Web | Concluido | — |
| **2** | Fallback | **2.3** | Backend, Infra | Concluido | 10.1 ✅ |
| **3** | UX contato | **4.1** | Mobile | Concluido | — |
| **4** | Governanca | **3.1** | Mobile, Backend, Web | Concluido | — |
| **5** | Distribuicao | **10.2**, **10.3** | Mobile, Backend | Implementado (QA pendente) | 6.1 (portal APK) ✅ |
| **6** | Web admin | **7.1** | Web | Concluido | — |
| **7** | Push nativo | **2.1** | Mobile, Backend | Pausado | Tentativa vc35; retomar com plano data-only |
| **8** | Escalonamento voz | **11.1–11.5** | Backend, Web, Mobile, Infra | Pendente | **10.1**, **2.3**, **4.1** — [plano voz](PLANO_ACAO_ESCALONAMENTO_LIGACAO_VOZ_2026-06-22.md) |
| **9** | Cuidador | **9.1**, **9.2** | Web, Mobile | Base concluida ✅ (9.3 refinamentos pendente) | 7.1 ✅ |
| **10** | Operacao mapa | **8.1** | Web, Backend, Mobile | Pendente | 9.x desejavel |

> Checkboxes interativos funcionam apenas em **listas** abaixo (sintaxe GFM `- [ ]` / `- [x]`). Na tabela, use os status em texto.

---

## Checklist consolidado

Legenda: `- [x]` concluido | `- [ ]` pendente | sufixo *(pausado)* = adiado, ainda aberto

### Concluidos

- [x] 1.1 — Botao unico panico + liga/desliga
- [x] 1.2 — Remover botoes sem funcao (Respiracao, Pressao, Consciencia)
- [x] 1.3 — Eliminar menu duplicado history[id]
- [x] 1.4 — Contatos veem outros contatos do titular
- [x] 2.2 — Otimizacao bateria
- [x] 5.1 — Agrupar rechamadas em janela unica
- [x] 5.2 — Eliminar botao duplicado Reconhecer
- [x] 5.3 — Mensagem confirmacao reconhecimento reforcada
- [x] 6.1 — Portal download APK no painel WEB

### Pendentes — ordem de execucao

**Fase 1 — 10.1** ✅

- [x] 10.1.a Backend — DTO e validacao email/telefone obrigatorios
- [x] 10.1.b Backend — Replicar USER → EmergencyContact no convite
- [x] 10.1.c Banco — Colunas/constraints; migration se necessario
- [x] 10.1.d Mobile — Formulario convite/aceite com campos obrigatorios
- [x] 10.1.e Web — Painel cadastro contatos alinhado
- [x] 10.1.f QA — Convite E2E; telefone persiste em ambas tabelas

**Fase 1b — 10.4** *(futuro)*

- [ ] 10.4.a Produto — Politica endereco no APP (opcional/postergado/obrigatorio)
- [ ] 10.4.b Backend — Validacao endereco cadastro Web
- [ ] 10.4.c Web — Endereco obrigatorio no formulario usuarios
- [ ] 10.4.d Mobile — Fluxo acordado para coleta de endereco
- [ ] 10.4.e QA — Web bloqueia sem endereco; APP conforme decisao

**Fase 2 — 2.3** ✅

- [x] 2.3.a Infra — `SMS_ENABLED` e credenciais Twilio no servidor
- [x] 2.3.b Twilio — Messaging Service e numeros autorizados (corrigir HTTP 400)
- [x] 2.3.c Backend — Validar `SmsNotificationService` em producao
- [x] 2.3.d QA — `SMS_IMMEDIATE success=true` no DBeaver
- [x] 2.3.e QA — Escalonamento SLA 90s dispara SMS se sem readReceipt

**Fase 3 — 4.1 e 3.1** ✅

- [x] 4.1.a Mobile — Rotulo/cor/icone PANIC vs HEALTH na lista recebidos
- [x] 4.1.b Mobile — Diferenciacao no detalhe do alerta
- [x] 4.1.c QA — Disparar PANIC e HEALTH; conferir UI contato (vc38, 23/06/26)
- [x] 3.1.a Mobile — Modal justificativa obrigatoria ao sair como contato
- [x] 3.1.b Backend — Campo justificativa + AuditLog antes delecao logica
- [x] 3.1.c Web — Exibir justificativa no admin
- [x] 3.1.d QA — Exclusao gera registro auditoria consultavel (vc38, 23/06/26)

**Fase 4 — 10.2 e 10.3** (QA parcial vc39 — pendente reteste throttle 6h)

- [x] 10.2.a Backend — Endpoint consulta `AppRelease` por plataforma
- [x] 10.2.b Mobile — Bootstrap compara versao local vs servidor
- [x] 10.2.c Mobile — Modal/link download quando desatualizado
- [x] 10.3.a Mobile — Menu configuracoes: Verificar atualizacoes
- [x] 10.3.b Web — Manter registros `AppRelease` atualizados (portal + admin; hint operacional)
- [ ] 10.3.c QA — Simular versao antiga; fluxo download funciona *(parcial 23/06: Perfil OK; bootstrap apos 6h pendente)*

**Fase 5 — 7.1**

- [x] 7.1.e Web — Storybook dos paineis CRUD admin (usuarios, contatos, acessos, config, pendentes)
- [x] 7.1.a Web — Formularios usuarios: filtros, layout, textarea, dispositivos dinamicos
- [x] 7.1.b Web — Contatos: busca titular, filtros compostos, vinculo dinamico
- [x] 7.1.c Web — Acessos e config: filtros, campos numericos, acoes compactas
- [x] 7.1.d QA — Revisao visual paineis CRUD em ambiente real

**Fase 6 — 2.1 (pausado)**

- [ ] 2.1.a Mobile — Retomar path data-only / presenter (ver TENTATIVA vc35) *(pausado)*
- [ ] 2.1.b Backend — Ajustar push duplo primary vs fallback se necessario
- [ ] 2.1.c QA — Auto-abrir modal app morto/minimizado/bloqueado
- [ ] 2.1.d Docs — Registrar resultado em problemas-e-solucoes

**Fase 7 — 11.x ligacao voz** → [plano detalhado](PLANO_ACAO_ESCALONAMENTO_LIGACAO_VOZ_2026-06-22.md)

- [ ] 11.1.a Backend — `VoiceNotificationService` + env vars
- [ ] 11.1.b Backend — Webhooks Twilio + TwiML PT-BR
- [ ] 11.1.c Backend — Extensao `PanicEscalationWorkerService`
- [ ] 11.1.d Prisma — `voiceAlertOptIn` em EmergencyContact
- [ ] 11.1.e Backend — Settings Admin (delay, max, toggle)
- [ ] 11.2.a Web — Admin config escalonamento voz
- [ ] 11.2.b Web — Status tentativas VOICE no painel evento
- [ ] 11.2.c Web — Opt-in no CRUD contato
- [ ] 11.3.a Mobile — Checkbox opt-in + termos LGPD
- [ ] 11.4.a Infra — Numero Twilio Voice + HTTPS webhooks
- [ ] 11.5.a QA — E2E delay 120s, opt-in, readReceipt cancela ligacao
- [ ] 11.5.b Docs — Registrar tentativas e custo operacional

**Fase 8 — 9.x cuidador (base)** ✅

- [x] 9.1.a Backend — Role CUIDADOR + horarios semanais
- [x] 9.1.b Web — CRUD cuidador
- [x] 9.1.d QA — Cadastro/login cuidador
- [x] 9.1.e–g Extensao — Vinculo HEALTH + horarios 00:00 (ver doc regras)
- [x] 9.1.h QA — Vinculos HEALTH + horarios opcionais + rejeicao PANIC
- [x] 9.2.a Mobile — Fluxo modo cuidador
- [x] 9.2.b Backend — APIs especificas se necessario
- [x] 9.2.c QA — Modo cuidador E2E no APK (vc40, 25/06/26)

**Fase 8b — 9.3 refinamentos cuidador** *(futuro — ver secao 9.3 abaixo)*

- [ ] 9.3.a–d Web — Edicao CRUD + busca HEALTH + QA admin
- [ ] 9.3.e–h Mobile/backend — Vinculo titular self-service + QA
- [ ] 9.3.i–m Horarios por titular + conflitos + QA
- [ ] 9.3.n–r Modo pernoite + docs + QA cross-dia
- [ ] 9.3.s–w Mobile/backend — Cadastro publico cuidador na tela Login → Cadastrar-se + QA

**Fase 9 — 8.1 estacoes**

- [ ] 8.1.a Backend — Modelo estacao + geolocalizacao movel
- [ ] 8.1.b Web — CRUD estacao + mapa tempo real
- [ ] 8.1.c Mobile — Rastreador viatura/tablet (se aplicavel)
- [ ] 8.1.d QA — Estacao fixa e movel no mapa

---

## Fase ✅ — Concluido

### Mobile — ambos apps (Usuario e Contato)

- [x] **1.1.** Integrar botoes de disparo de panico e chave liga/desliga em um unico botao.
- [x] **1.2.** Retirar botoes sem funcao (Respiracao, Pressao, Consciencia) da janela de emergencia.
- [x] **1.3.** Eliminar icone duplicado `history[id]` na barra de menus.
- [x] **1.4.** Contatos veem informacoes dos outros contatos do mesmo titular.
- [x] **2.2.** Otimizar consumo de bateria.

### Web — eventos ao vivo e portal

- [x] **5.1.** Agrupar rechamadas do mesmo evento em janela unica com contador.
- [x] **5.2.** Eliminar botao duplicado "Reconhecer selecionado".
- [x] **5.3.** Mensagem de confirmacao de reconhecimento reforcada (atendimento efetivo).
- [x] **6.1.** Centro de distribuicao de APKs no painel WEB.

---

## Fase 1 — Cadastro e dados (prioridade maxima)

### **10.1** — Convite contato: e-mail e telefone obrigatorios

| Modulo | Etapas |
|--------|--------|
| **Backend** | DTO convite/contato: `email` e `phone` obrigatorios; validacao; replicar dados do `User` convidado em `EmergencyContact` |
| **Mobile** | Formulario convite/aceite com campos obrigatorios e validacao |
| **Web** | Painel cadastro contatos alinhado aos mesmos campos |
| **Banco** | Garantir colunas e constraints; migracao se necessario |

**Por que primeiro:** pre-requisito de **SMS**, **ligacao voz (11.x)** e fallback offline.

- [x] **10.1.** A janela de convite de contato precisa incluir campos de e-mail e telefone (obrigatorios). O contato salvo na tabela USER deve ser replicado na tabela EmergencyContact.

#### Checklist 10.1

- [x] **10.1.a** Backend — DTO convite/contato: `email` e `phone` obrigatorios com validacao
- [x] **10.1.b** Backend — Ao aceitar convite, replicar dados do `User` em `EmergencyContact`
- [x] **10.1.c** Banco — Colunas e constraints; migration Prisma se necessario
- [x] **10.1.d** Mobile — Formulario convite/aceite: campos obrigatorios + feedback de erro
- [x] **10.1.e** Web — Painel cadastro contatos com mesmos campos obrigatorios
- [x] **10.1.f** QA — E2E convite: telefone/email gravados em USER e EmergencyContact

### **10.4** — Endereco obrigatorio no cadastro Web (implementacao futura)

| Modulo | Etapas |
|--------|--------|
| **Web** | Tornar endereco obrigatorio no cadastro assistido de usuario (hoje rotulo "opcional" apenas na UI) |
| **Backend** | Validar CEP/logradouro/cidade/UF no DTO de cadastro via painel admin |
| **Mobile** | Estudar se endereco pode permanecer opcional ou postergado no cadastro APP (autoatendimento) |
| **Produto** | Decisao: obrigatoriedade total vs coleta em etapa posterior no app |

**Regra de negocio:** no cadastro via **Web admin**, endereco deixa de ser opcional. No **APP**, avaliar opcional ou postergado (ex.: completar perfil apos primeiro login).

- [ ] **10.4.** Endereco obrigatorio no cadastro Web; estudo de opcional/postergado no APP.

#### Checklist 10.4

- [ ] **10.4.a** Produto — Definir politica APP (opcional vs postergado vs obrigatorio)
- [ ] **10.4.b** Backend — Validacao endereco no cadastro assistido Web
- [ ] **10.4.c** Web — Formulario usuarios: endereco obrigatorio + mensagens de erro
- [ ] **10.4.d** Mobile — Implementar fluxo acordado (se postergado: tela completar cadastro)
- [ ] **10.4.e** QA — Cadastro Web bloqueado sem endereco; APP conforme decisao

---

## Fase 2 — Fallback SMS em producao

### **2.3** — Corrigir Twilio SMS (escalonamento existente)

| Modulo | Etapas |
|--------|--------|
| **Infra** | `SMS_ENABLED=true`; `SMS_ACCOUNT_SID`, `SMS_AUTH_TOKEN`, `SMS_MESSAGING_SERVICE_SID` no servidor |
| **Backend** | Validar `SmsNotificationService`; logs `SMS_IMMEDIATE` / `PanicEscalationLog` com `success=true` |
| **Twilio** | Console → Messaging Service; numeros permitidos; corrigir HTTP 400 |
| **QA** | Panico teste → DBeaver `SMS_IMMEDIATE success=true` |

**Referencia:** [`DIAGNOSTICO_FCM_EXPO_2026-06-19.md`](../mobile/DIAGNOSTICO_FCM_EXPO_2026-06-19.md) (SMS `sms_gateway_http_400`); guia operacional: [`GUIA_SMS_TWILIO_PRODUCAO.md`](../../06-guias-rapidos/GUIA_SMS_TWILIO_PRODUCAO.md).

- [x] **2.3.** Corrigir envio SMS Twilio em producao (`SMS_IMMEDIATE` e escalonamento SLA 90s). **Funcional em producao** apos deploy backend + fix telefone contato vinculado (`91a702a`).

#### Checklist 2.3

- [x] **2.3.a** Infra — Definir `SMS_ENABLED=true`, `SMS_ACCOUNT_SID`, `SMS_AUTH_TOKEN`, `SMS_MESSAGING_SERVICE_SID`
- [x] **2.3.b** Twilio — Revisar Messaging Service; corrigir causa do HTTP 400
- [x] **2.3.c** Backend — Confirmar `SmsNotificationService` normaliza telefone BR (+55)
- [x] **2.3.d** QA — Panico teste: `PanicNotificationLog` com `SMS_IMMEDIATE success=true`
- [x] **2.3.e** QA — Evento OPEN sem readReceipt apos 90s: SMS escalonado em `PanicEscalationLog`

---

## Fase 3 — UX e governanca contato

### **4.1** — Diferenciar panico e saude na tela de alertas (contato)

| Modulo | Etapas |
|--------|--------|
| **Mobile** | Lista/detalhe recebidos: rotulo, cor ou icone por `eventType` (`PANIC` vs `HEALTH`) |
| **Backend** | Garantir `eventType` no payload push/SMS (ja enviado) |

- [x] **4.1.** As mensagens de alerta na tela de alertas devem diferenciar panico e saude.

#### Checklist 4.1

- [x] **4.1.a** Mobile — Lista recebidos: badge/rotulo visual por `eventType`
- [x] **4.1.b** Mobile — Tela detalhe: titulo e cor distintos PANIC vs HEALTH
- [x] **4.1.c** QA — Disparar PANIC e HEALTH; contato identifica tipo corretamente ✅ vc38 23/06/26 ✅ vc38 23/06/26

### **3.1** — Cancelamento de papel de contato com auditoria

| Modulo | Etapas |
|--------|--------|
| **Mobile** | Modal com pergunta obrigatoria e campo justificativa antes da exclusao |
| **Backend** | Campo justificativa em `EmergencyContact`; `AuditLog` antes da delecao logica |
| **Web** | Exibir justificativa no historico admin (opcional) |

- [x] **3.1.** Contato que eliminar cadastro responde: "Por que esta deixando o papel de contato de \<nome\>?" — salvar em auditoria e campo especifico antes da delecao logica.

#### Checklist 3.1

- [x] **3.1.a** Mobile — Modal com pergunta dinamica (`<nome do usuario>`) e campo justificativa obrigatorio
- [x] **3.1.b** Backend — Persistir justificativa em `EmergencyContact` antes da delecao logica
- [x] **3.1.c** Backend — Registrar `AuditLog` com acao de cancelamento de contato
- [x] **3.1.d** Web — Exibir justificativa no historico admin
- [x] **3.1.e** QA — Cancelamento sem justificativa bloqueado; com justificativa gera auditoria ✅ vc38 23/06/26

#### Encerramento Fase 3 (23/06/26)

- **APK QA:** `bot_pan_vitaguard_v2.09_vc38_23-06-26_13-32.apk`
- **Commit:** `15fada0` — alertas PANIC/HEALTH + sair papel contato + migration `leave_justification`
- **Validado:** badges por tipo de alerta; modal justificativa; admin exibe saida de contato
- **Deploy:** backend + migration via `scripts/deploy-fase3-vc38.sh`

---

## Fase 4 — Distribuicao e versao do app

### **10.2** / **10.3** — Verificacao de versao

| Modulo | Etapas |
|--------|--------|
| **Backend** | Endpoint consulta `AppRelease` por plataforma |
| **Mobile** | Bootstrap: comparar `versionCode` / versao com servidor; modal/link download |
| **Mobile** | Menu configuracoes: "Verificar atualizacoes" |
| **Web** | Manter `AppRelease` atualizado (portal 6.1 ✅) |

- [x] **10.2.** Ao rodar o app, verificar versao contra `AppRelease` (Android/Apple); opcao abrir pagina de download.
- [x] **10.3.** Opcao verificar/instalar atualizacoes no menu de configuracoes.

#### Checklist 10.2 / 10.3

- [x] **10.2.a** Backend — GET `/app-releases/latest` por plataforma/variante
- [x] **10.2.b** Mobile — Bootstrap: comparar `versionCode`/`version` com resposta API
- [x] **10.2.c** Mobile — Modal ou deep link para pagina de download (portal 6.1)
- [x] **10.3.a** Mobile — Item "Verificar atualizacoes" em configuracoes/perfil
- [x] **10.3.b** Web — Processo operacional: publicar nova versao em `AppRelease` (admin distribuicao)
- [ ] **10.3.c** QA — App desatualizado exibe aviso; app atualizado nao exibe *(parcial vc39 23/06: Perfil + app atualizado OK; reteste bootstrap apos 6h)*

#### QA 10.3.c — reteste throttle (bootstrap)

1. **Preparar:** admin com APK publicado `buildNumber` **maior** que o instalado (ex. 40 vs vc39).
2. **Abrir app** sem usar Perfil (nao forcar checagem) — **6 h ou mais** apos ultima consulta automatica.
3. **Esperado:** modal de atualizacao no bootstrap (se divergencia) ou silencio (se atualizado).
4. **Atalho para testar antes das 6h:** Perfil → Verificar atualizacoes (`force: true`, ignora throttle).

---

## Fase 5 — Web administrativo

### **7.1** — CRUD: caixas de edicao adequadas

| Modulo | Etapas |
|--------|--------|
| **Web** | Revisar formularios usuarios e contatos: largura, textarea, layout responsivo |

- [x] **7.1.** Reorganizar caixas de edicao CRUD nos paineis admin (usuarios, contatos, acessos, config): filtros, busca dinamica, campos proporcionais ao dado. *(implementado 24/06; QA 7.1.d concluido)*

#### Checklist 7.1

- [x] **7.1.e** Web — Storybook dos paineis CRUD admin (mock API + auth)
- [x] **7.1.a** Web — Usuarios: caixa Filtros, formulario seccionado, tabela editavel, dispositivos dinamicos
- [x] **7.1.b** Web — Contatos: busca titular; filtros compostos Nome/Email/CPF/Telefone; vinculo dinamico
- [x] **7.1.c** Web — Acessos: filtros avancados; acoes em listbox; config campos numericos
- [x] **7.1.d** QA — Revisao visual com dados reais longos (nome, endereco, email) em ambiente real

> Ver item **10.4** para endereco obrigatorio no cadastro Web (regra futura; UI ainda exibe "opcional").

---

## Fase 6 — Push background (pausado, retomar depois)

### **2.1** — App em background / auto-abrir alerta

| Modulo | Etapas |
|--------|--------|
| **Mobile** | Retomar plano data-only / presenter nativo (nao repetir armadilhas vc27–vc35) |
| **Backend** | Ajustar push duplo se necessario (`primary` vs `fallback`) |
| **Docs** | Seguir [`TENTATIVA_2026-06-22_...VC35.md`](../../03-compilacao/problemas-e-solucoes/TENTATIVA_2026-06-22_MOBILE_ALARM_BACKGROUND_FSI_PLANOS_A_I_VC35.md) secao 9 |

- [ ] **2.1.** App em background — **NAO concluido** *(pausado)* (16–22/06: Planos A–I + permissoes vc35). Push chega e toque abre app; **auto-abrir modal/FSI falha** com app morto/minimizado/bloqueado. **Retomar apos fases 1–5.** Ver tentativa mal-sucedida (link acima).

#### Checklist 2.1

- [ ] **2.1.a** Mobile — Garantir entrega via path `primary` data-only (nao repetir armadilhas hibrido vc27–vc31) *(pausado)*
- [ ] **2.1.b** Mobile — `PanicNotificationPresenter` + FSI nativo em background/morto
- [ ] **2.1.c** Backend — Revisar push duplo: fallback silencioso ou delay se necessario
- [ ] **2.1.d** QA — App morto: auto-abrir modal sem toque na notificacao
- [ ] **2.1.e** QA — Tela bloqueada e minimizado
- [ ] **2.1.f** Docs — Atualizar TENTATIVA ou encerrar item 2.1 com evidencia

---

## Fase 7 — Escalonamento por ligacao telefonica (planejado)

> **Implementacao posterior.** Plano completo: [**PLANO_ACAO_ESCALONAMENTO_LIGACAO_VOZ_2026-06-22.md**](PLANO_ACAO_ESCALONAMENTO_LIGACAO_VOZ_2026-06-22.md)

### **11.1** — Backend: voz Twilio + worker escalonamento

| Modulo | Etapas (resumo) |
|--------|-----------------|
| **Backend** | `VoiceNotificationService`; webhooks Twilio; extensao `PanicEscalationWorkerService`; logs `VOICE_*` |
| **Prisma** | `EmergencyContact.voiceAlertOptIn` |
| **Backend** | Settings Admin: `panicVoiceEscalationEnabled`, `panicVoiceDelaySeconds`, `panicVoiceMaxAttempts` |

- [ ] **11.1.** Backend — servico de ligacao Twilio Voice, webhooks TwiML PT-BR e worker pos-SLA (sem ligacao no T0). → [Plano secao 4 — Fases 1–2](PLANO_ACAO_ESCALONAMENTO_LIGACAO_VOZ_2026-06-22.md#4-fases-de-implementacao)

#### Checklist 11.1

- [ ] **11.1.a** Backend — Criar `VoiceNotificationService` (POST Twilio Calls API)
- [ ] **11.1.b** Backend — Webhook TwiML PT-BR + validacao `X-Twilio-Signature`
- [ ] **11.1.c** Backend — Estender `PanicEscalationWorkerService` (pos-SLA, sem readReceipt)
- [ ] **11.1.d** Prisma — Campo `voiceAlertOptIn` em `EmergencyContact`
- [ ] **11.1.e** Backend — `app-settings.json`: toggle, delay, max attempts
- [ ] **11.1.f** Backend — Logs `PanicEscalationLog` channel `VOICE`

### **11.2** — Web: configuracao e visibilidade

| Modulo | Etapas (resumo) |
|--------|-----------------|
| **Web** | Admin config toggles voz; painel evento — status ultima ligacao; opt-in no CRUD contato |

- [ ] **11.2.** Web Admin — configurar escalonamento voz e exibir tentativas no painel. → [Plano secao 4 — Fase 3](PLANO_ACAO_ESCALONAMENTO_LIGACAO_VOZ_2026-06-22.md#4-fases-de-implementacao)

#### Checklist 11.2

- [ ] **11.2.a** Web — Formulario Admin: `panicVoiceEscalationEnabled`, delay, max
- [ ] **11.2.b** Web — Painel evento ao vivo: ultima tentativa VOICE (status, duracao)
- [ ] **11.2.c** Web — CRUD contato: editar/visualizar `voiceAlertOptIn`

### **11.3** — Mobile: opt-in e termos

| Modulo | Etapas (resumo) |
|--------|-----------------|
| **Mobile** | Checkbox opt-in ligacao emergencia; link LGPD; integrar com **10.1** |

- [ ] **11.3.** Mobile — opt-in explicito para ligacoes de emergencia (LGPD). → [Plano secao 4 — Fase 4](PLANO_ACAO_ESCALONAMENTO_LIGACAO_VOZ_2026-06-22.md#4-fases-de-implementacao)

#### Checklist 11.3

- [ ] **11.3.a** Mobile — Checkbox opt-in no fluxo convite/aceite contato
- [ ] **11.3.b** Mobile — Link para termos/LGPD sobre ligacoes automaticas
- [ ] **11.3.c** Backend/Mobile — Persistir opt-in via API contato
- [ ] **11.3.d** QA — Opt-in false: nenhuma ligacao disparada

### **11.4** — Infra: numero Voice e deploy

| Modulo | Etapas (resumo) |
|--------|-----------------|
| **Infra** | Numero Twilio `VOICE_FROM_NUMBER`; env vars; HTTPS webhooks nginx → backend |

- [ ] **11.4.** Infra — numero outbound Twilio Voice e variaveis de ambiente em producao. → [Plano secao 5.4](PLANO_ACAO_ESCALONAMENTO_LIGACAO_VOZ_2026-06-22.md#54-infra--deploy)

#### Checklist 11.4

- [ ] **11.4.a** Infra — Contratar/configurar numero Twilio Voice (`VOICE_FROM_NUMBER`)
- [ ] **11.4.b** Infra — Env vars producao: `VOICE_ENABLED`, credenciais Twilio
- [ ] **11.4.c** Infra — URL HTTPS publica webhooks nginx → backend
- [ ] **11.4.d** Twilio — Console apontando webhooks para producao

### **11.5** — QA e documentacao operacional

| Modulo | Etapas (resumo) |
|--------|-----------------|
| **QA** | E2E: delay 120s, opt-in, readReceipt cancela ligacao |
| **Docs** | Registrar tentativas; atualizar custo operacional |

- [ ] **11.5.** Validacao E2E e registro operacional do canal voz. → [Plano secao 4 — Fase 5](PLANO_ACAO_ESCALONAMENTO_LIGACAO_VOZ_2026-06-22.md#4-fases-de-implementacao)

#### Checklist 11.5

- [ ] **11.5.a** QA — Panico sem reconhecer: ligacao apos delay configurado (ex. 120s)
- [ ] **11.5.b** QA — readReceipt antes do delay: ligacao nao dispara
- [ ] **11.5.c** QA — Caller ID e mensagem TwiML compreensiveis
- [ ] **11.5.d** Docs — Registrar tentativa se falhar; atualizar custo operacional

---

## Fase 8 — Modo cuidador (escopo amplo)

### **9.1** — Web: tipo usuario Cuidador

| Modulo | Etapas |
|--------|--------|
| **Backend** | Role `CUIDADOR`; cadastro; horarios semanais; **associacao HEALTH (proposta 9.1.e)** |
| **Web** | CRUD cuidador; **vinculos HEALTH + horarios 00:00 (proposta 9.1.f–g)** |

- [x] **9.1.** Criar tipo de usuario "Cuidador", cadastro independente, horarios de atendimento semanais. *(Web + backend 16/06/26; QA 9.1.d ✅ 25/06/26)*

#### Checklist 9.1

- [x] **9.1.a** Backend — Role `CUIDADOR` e permissoes
- [x] **9.1.b** Backend — Modelo horarios semanais de atendimento
- [x] **9.1.c** Web — CRUD cadastro cuidador
- [x] **9.1.d** QA — Admin cadastra cuidador; login isolado funciona
- [x] **9.1.e** Backend — Associacao cuidador ↔ titulares HEALTH (N:N); bloquear PANIC
- [x] **9.1.f** Web — UI vinculo usuarios HEALTH no CRUD cuidador
- [x] **9.1.g** Horarios — defaults 00:00–00:00; dia marcado exige ≥1 periodo; horarios opcionais
- [x] **9.1.h** QA — Vinculos HEALTH + horarios opcionais + rejeicao PANIC

> Especificacao: [Modo cuidador — regras de negocio](../../01-arquitetura/backend/MODO_CUIDADOR_REGRAS_NEGOCIO.md)

### **9.2** — Mobile: modo cuidador

| Modulo | Etapas |
|--------|--------|
| **Mobile** | Fluxo login/navegacao modo cuidador |
| **Backend** | APIs especificas se necessario |

- [x] **9.2.** Criar modo "cuidador" no aplicativo.

#### Checklist 9.2

- [x] **9.2.a** Mobile — Fluxo login/navegacao dedicado modo cuidador
- [x] **9.2.b** Backend — Endpoints especificos se necessario
- [x] **9.2.c** QA — Cuidador acessa funcoes previstas sem perfil titular/contato

#### Encerramento Fase 9.1 / 9.2 (25/06/26)

- **APK QA:** `bot_pan_vitaguard_v2.09_vc40_25-06-26_10-10.apk`
- **Commit base:** `149a1fa` — modo cuidador 9.2 + telefone obrigatorio
- **Validado:** APK abre modo cuidador; titulares, escala, alertas HEALTH e perfil funcionais; sem fluxo titular/contato
- **Pendencias conhecidas:** edicao/vinculo HEALTH no painel Web; autonomia cuidador no app → **9.3**

### **9.3** — Refinamentos operacionais cuidador *(futuro)*

Escopo ampliado apos QA vc40: corrigir gaps do admin Web, dar autonomia ao cuidador no mobile e evoluir modelo de horarios (por titular, conflitos, pernoite).

| Modulo | Etapas |
|--------|--------|
| **Web** | Corrigir edicao CRUD; busca dinamica titular HEALTH; horarios por titular (admin) |
| **Mobile** | Vincular titular HEALTH; horarios por titular; pernoite; **cadastro publico cuidador** |
| **Backend** | APIs self-service; slots por titular; validacao conflitos; pernoite; registro `CUIDADOR` |

- [ ] **9.3.** Refinar operacao cuidador: admin Web + autonomia mobile + horarios avancados.

#### Checklist 9.3.1 — Web: CRUD e vinculo HEALTH

Problema reportado: edicao inline de cuidadores cadastrados falha; vinculo titular HEALTH sem busca acessivel (apenas campo de nome, sem busca dinamica).

- [ ] **9.3.a** Web — Corrigir fluxo **Salvar alteracoes** na tabela (PATCH dados + healthUserIds + horarios)
- [ ] **9.3.b** Web — `UserSearchField` com **busca dinamica ao digitar** para titulares HEALTH (cadastro e edicao)
- [ ] **9.3.c** Web — Garantir lista `healthUserOptions` carregada e filtrada (`role=USER`, `service=HEALTH`)
- [ ] **9.3.d** Web — QA admin: editar nome/email/telefone; adicionar/remover titular HEALTH; persistir apos reload

#### Checklist 9.3.2 — Mobile: titulares assistidos (self-service)

- [ ] **9.3.e** Backend — `POST/DELETE /caregivers/me/health-users` (ou PATCH) com validacao HEALTH-only
- [ ] **9.3.f** Mobile — Tela busca titular HEALTH (autocomplete ao digitar) e adicionar a lista assistidos
- [ ] **9.3.g** Mobile — Remover titular da lista (com confirmacao)
- [ ] **9.3.h** Mobile — QA cuidador vincula titular HEALTH sem passar pelo admin

#### Checklist 9.3.3 — Horarios por titular e conflitos

Regra: cuidador **nao** pode atender dois titulares HEALTH no **mesmo intervalo** (mesmo dia da semana + periodo/horario sobreposto).

- [ ] **9.3.i** Backend — Modelo horarios **por titular** (`CaregiverHealthUser` + slots ou tabela dedicada)
- [ ] **9.3.j** Backend — Validacao de **sobreposicao** entre titulares do mesmo cuidador
- [ ] **9.3.k** Mobile — UI cadastro/edicao horarios **por titular** assistido
- [ ] **9.3.l** Web — Admin visualizar/editar horarios por titular (opcional, alinhado ao mobile)
- [ ] **9.3.m** QA — Tentativa de horario coincidente para 2 titulares → erro PT-BR

#### Checklist 9.3.4 — Modo pernoite (noite → manha seguinte)

Periodo noturno pode iniciar no dia N (ex. 22:00) e terminar no dia N+1 (ex. 07:00) — flag **pernoite**.

- [ ] **9.3.n** Backend — Semantica pernoite: slot com `endDayOffset=1` ou equivalente; validacao conflitos cross-dia
- [ ] **9.3.o** Web — UI periodo noite com toggle **Pernoite** e fim no dia seguinte
- [ ] **9.3.p** Mobile — Mesma UX pernoite na edicao por titular
- [ ] **9.3.q** Docs — Atualizar [Modo cuidador — regras](../../01-arquitetura/backend/MODO_CUIDADOR_REGRAS_NEGOCIO.md) (H8+ pernoite, conflitos)
- [ ] **9.3.r** QA — Pernoite seg–ter 22:00–07:00 persiste e nao conflita erroneamente com terca manha

#### Checklist 9.3.5 — Mobile: cadastro publico cuidador (Login → Cadastrar-se)

Hoje o link **"Não tem conta? Cadastrar-se"** na tela de login abre registro apenas para titular (com toggle contato de apoio). Deve incluir **Cuidador** como perfil, junto com usuario saude, panico e contato.

Estado atual (`register.tsx`): switch "Sou apenas contato de apoio"; sem opcao cuidador; cuidadores so via admin (`ASSISTED_PANEL`).

- [ ] **9.3.s** Produto — Politica cadastro cuidador pelo app (ex.: `PENDING` + aprovacao admin vs `ACTIVE` imediato; titulares HEALTH na hora ou depois)
- [ ] **9.3.t** Backend — Registro self-service `CUIDADOR` (extensao `/auth/register` ou rota dedicada); telefone obrigatorio; criar `User` + `CaregiverProfile`
- [ ] **9.3.u** Mobile — Seletor **Tipo de perfil** no cadastro: titular panico, titular saude (HEALTH), contato de apoio, **cuidador**
- [ ] **9.3.v** Mobile — Formulario cuidador: telefone obrigatorio; sem CPFs de contatos emergencia; termos/fluxo adequados ao perfil
- [ ] **9.3.w** QA — Login → Cadastrar-se como cuidador → login → redireciona para `(caregiver)`; nao exibe fluxo titular/contato

---

## Fase 9 — Estacoes de acompanhamento (escopo amplo)

### **8.1** — Estacoes fixas/movel no mapa

| Modulo | Etapas |
|--------|--------|
| **Backend** | Modelo estacao; geolocalizacao tempo real (movel) |
| **Web** | CRUD + mapa |
| **Mobile** | Rastreador movel (viatura/tablet) se aplicavel |

- [ ] **8.1.** Controle de Estacao de Acompanhamento (movel ou fixa), geolocalizada, mapa tempo real, cadastro completo.

#### Checklist 8.1

- [x] **8.1.a** Backend — Modelo `Station` (fixa/movel, contato, horarios, lat/lng)
- [x] **8.1.b** Backend — API rastreio tempo real para estacao movel
- [x] **8.1.c** Web — CRUD estacao + selecao no mapa (clique ou manual)
- [x] **8.1.d** Web — Mapa eventos ao vivo com estacoes e movimentacao movel
- [x] **8.1.e** Mobile — App rastreador viatura/tablet (chip GPS) se aplicavel
- [ ] **8.1.f** QA — Estacao fixa no mapa; movel atualiza posicao em tempo real

#### 8.1 — Operacao: rastreio movel e icones

**Como funciona hoje (implementado):**

| Pergunta | Resposta |
|----------|----------|
| Precisa de ID do dispositivo? | **Nao.** O rastreio vincula **usuario** (`trackerUserId`), nao celular/tablet especifico. |
| APK separado? | **Nao.** Mesmo APK VitaGuard; tela `(station-tracker)` abre se o usuario logado for rastreador de estacao movel. |
| Novo tipo de usuario? | **Nao.** Qualquer `User` ativo pode ser rastreador; admin associa no CRUD `/admin/estacoes`. |
| Prioridade no login | Cuidador → Rastreador de estacao → Titular/contato. |
| Envio GPS | App a cada **30s** via `POST /stations/me/position` (perm. localizacao foreground). |
| Estacao fixa | Lat/lng definidos no admin; **nao** enviam GPS. |
| Painel web no celular? | **So visualizacao** (mapa ao vivo). **Nao** envia GPS hoje; rastreio exige app nativo. |

**Servicos da estacao (`service`):** `PANIC` | `HEALTH` | `ADMINISTRATIVE`

| Tipo | Servico | Icone no mapa |
|------|---------|---------------|
| Movel | Saude | Ambulancia (Flaticon) |
| Movel | Panico | Viatura policial (Flaticon) |
| Movel | Administrativo | Van/servico (SVG) |
| Fixa | Saude | Hospital (SVG) |
| Fixa | Panico | Delegacia (SVG) |
| Fixa | Administrativo | Prefeitura/colunas (SVG) |

---

## Diagrama — visao da sequencia

```mermaid
flowchart TD
  DONE["✅ Fase concluida<br/>1.x 2.2 5.x 6.1"]
  F1["Fase 1 — 10.1 telefone/email"]
  F2["Fase 2 — 2.3 SMS producao"]
  F3["Fase 3 — 4.1 + 3.1 UX contato"]
  F4["Fase 4 — 10.2 10.3 versao app"]
  F5["Fase 5 — 7.1 web CRUD"]
  F6["Fase 6 — 2.1 push background<br/>pausado"]
  F7["Fase 7 — 11.x ligacao voz<br/>PLANO_ACAO"]
  F8["Fase 8–9 — 9.1–9.2 base ✅<br/>9.3 refinamentos<br/>8.1 estacoes"]

  DONE --> F1 --> F2 --> F3 --> F4 --> F5
  F5 --> F6
  F5 --> F7
  F2 --> F7
  F1 --> F7
  F3 --> F7
  F5 --> F8
```

---

## Referencias

- [Plano de acao — escalonamento ligacao voz](PLANO_ACAO_ESCALONAMENTO_LIGACAO_VOZ_2026-06-22.md)
- [Guia integracao Firebase/Expo/FCM](../../06-guias-rapidos/GUIA_INTEGRACAO_FIREBASE_EXPO_FCM_PUSH.md)
- [Tentativa alarme background vc35](../../03-compilacao/problemas-e-solucoes/TENTATIVA_2026-06-22_MOBILE_ALARM_BACKGROUND_FSI_PLANOS_A_I_VC35.md)
- [Diagnostico FCM/Expo](../mobile/DIAGNOSTICO_FCM_EXPO_2026-06-19.md)
