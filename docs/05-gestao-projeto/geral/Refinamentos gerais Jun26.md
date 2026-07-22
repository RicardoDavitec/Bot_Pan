# Refinamentos gerais — Jun/2026

> **Fonte de direcao:** este arquivo define o que falta fazer. Detalhes de sessao ficam nos links de referencia.

**Ultima execucao:** 01/07/26 — P8 R1+R2+R3 web responsivo (Eventos + Estacoes + bottom nav).

**Bloqueio atual:** nenhum em mapa/GPS 8.2. **Próximo:** deploy frontend P9 (filtros mapa) + QA; P9 **9.4–9.5** cadastro veículo e popups estação; P1 **10.3.c**.

---

## Indice rapido

| Secao | Conteudo |
|-------|----------|
| [Concluido](#concluido) | Resumo do que ja entregue |
| [P0 — MVP estacoes](#p0--mvp-estacoes) | Deploy + QA 8.1 |
| [P1 — Operacao/QA](#p1--operacao-e-qa) | Throttle bootstrap 10.3.c |
| [P2 — Cuidador 9.3](#p2--cuidador-93) | Refinamentos pos-base |
| [P3 — Pos-MVP](#p3--pos-mvp) | Voz, push, endereco |
| [P4 — Rastreio GPS 8.2](#p4--rastreio-gps-82) | Bases, metricas, estabilidade |
| [P5 — Web limpeza](#p5--web-limpeza) | Remover tabela legada |
| [P6 — Rastreio APK config](#p6--rastreio-apk-config) | Permissoes + logout |
| [P7 — Launcher Android](#p7--launcher-android) | Bolha flutuante (APK) |
| [P8 — Web responsivo](#p8--web-responsivo) | Desktop + tablet + smartphone |
| [P9 — Mapa eventos e unidades](#p9--mapa-eventos-e-unidades-moveis) | Filtros mapa, trilhas, cadastro veiculo |
| [Referencia — estacoes](#referencia--operacao-estacoes) | Rastreio movel (8.1) |
| [Referencias](#referencias) | Planos e sessoes |

---

## Concluido

| Bloco | Itens | Evidencia |
|-------|-------|-----------|
| Mobile base | 1.1–1.4, 2.2 | vc38+ |
| Web eventos | 5.1–5.3, 6.1 | Portal APK |
| Cadastro contato | 10.1 | Email/telefone obrigatorios |
| SMS producao | 2.3 | Twilio funcional |
| UX contato | 4.1, 3.1 | PANIC vs HEALTH + auditoria |
| Versao app | 10.2, 10.3 | Bootstrap + Perfil *(QA parcial)* |
| Web admin | 7.1 | CRUD + Storybook |
| Cuidador base | 9.1, 9.2 | Modo mobile vc40 |
| Estacoes codigo | 8.1.a–e | Backend + Web + Mobile rastreador |
| **9.3 parcial** | a–d, e–h, s–w (codigo) | Busca dinamica Web; self-service mobile; cadastro cuidador |
| **P3 parcial** | 11.x backend base | VoiceNotificationService + worker + TwiML |
| **10.4 parcial** | Web admin | Endereco obrigatorio no cadastro assistido |
| **Mapa ao vivo** | GCP Browser Key + rebuild | `/admin/eventos` operacional em producao (30/06) |
| **Snap to Roads** | Roads API + trilha mapa | QA simulacao OK — trilha segue eixo viario (30/06) |

---

## P0 — MVP estacoes

**Objetivo:** deploy + QA mapa ao vivo.

| Item | Status |
|------|--------|
| Script deploy | ✅ `scripts/deploy-fase8-estacoes.sh` |
| Build backend local | ✅ |
| Deploy servidor | ✅ Mapa ao vivo operacional |
| QA 8.1.f fixa/movel | ✅ Validado em campo |

### Checklist P0

- [x] Executar no servidor: `bash scripts/deploy-fase8-estacoes.sh`
  <!-- glpi: plan_start="2026-06-25 07:45:00" plan_end="2026-06-25 08:00:00" real_start="2026-06-25 07:45:00" real_end="2026-06-25 08:00:00" temporal_source="correlated" -->
- [x] **8.1.f** Estacao fixa visivel no mapa (3 servicos)
  <!-- glpi: plan_start="2026-06-29 07:45:00" plan_end="2026-06-29 08:00:00" real_start="2026-06-29 07:45:00" real_end="2026-06-29 08:00:00" temporal_source="correlated" -->
- [x] **8.1.f** Estacao movel atualiza posicao (~30s GPS + 15s polling)
  <!-- glpi: plan_start="2026-06-29 08:00:00" plan_end="2026-06-29 08:15:00" real_start="2026-06-29 08:00:00" real_end="2026-06-29 08:15:00" temporal_source="correlated" -->
- [x] **8.1.f** Icones corretos por tipo/servico
  <!-- glpi: plan_start="2026-06-29 08:15:00" plan_end="2026-06-29 08:30:00" real_start="2026-06-29 08:15:00" real_end="2026-06-29 08:30:00" temporal_source="correlated" -->

> Roteiro QA: [SESSAO_2026-06-25_FASE_8_1_ESTACOES.md](SESSAO_2026-06-25_FASE_8_1_ESTACOES.md)

---

## P1 — Operacao e QA

| Item | Status |
|------|--------|
| Throttle bootstrap 6h | ✅ Atalho dev: `__DEV__` usa 60s; producao 6h |
| Perfil → Verificar atualizacoes | ✅ `force: true` ignora throttle |
| QA 10.3.c reteste | ⏳ Manual pos-deploy |

### Checklist P1

- [ ] **10.3.c** App desatualizado: modal no bootstrap apos janela
  <!-- glpi: plan_start="2026-06-29 08:30:00" plan_end="2026-06-29 08:45:00" real_start="2026-06-29 08:30:00" real_end="2026-06-29 08:45:00" temporal_source="correlated" -->
- [ ] **10.3.c** App atualizado: sem aviso indevido
  <!-- glpi: plan_start="2026-06-29 08:45:00" plan_end="2026-06-29 08:50:00" real_start="2026-06-29 08:45:00" real_end="2026-06-29 08:50:00" temporal_source="interpolated" -->

---

## P2 — Cuidador 9.3

| Grupo | Escopo | Status |
|-------|--------|--------|
| **A** Web CRUD + busca HEALTH | 9.3.a–d | ✅ Codigo |
| **B** Mobile self-service | 9.3.e–h | ✅ Codigo |
| **C** Horarios por titular | 9.3.i–m | ⏳ Backend (schema + overlap); UI por titular pendente |
| **D** Pernoite | 9.3.n–r | ⏳ Campo `isOvernight` no schema; toggle Web/Mobile pendente |
| **E** Cadastro publico cuidador | 9.3.s–w | ✅ Mobile + backend |

### Checklist P2

- [x] **9.3.a–d** `GET /users/search`; `UserSearchField` dinamico; titulares vinculados visiveis na edicao
  <!-- glpi: plan_start="2026-06-29 08:50:00" plan_end="2026-06-29 08:55:00" real_start="2026-06-29 08:50:00" real_end="2026-06-29 08:55:00" temporal_source="interpolated" -->
- [x] **9.3.e–h** `POST/DELETE /caregivers/me/health-users`; tela mobile busca/vincular
  <!-- glpi: plan_start="2026-06-29 08:55:00" plan_end="2026-06-29 09:10:00" real_start="2026-06-29 08:55:00" real_end="2026-06-29 09:10:00" temporal_source="correlated" -->
- [ ] **9.3.i–m** Editor horarios por titular Web/Mobile + QA overlap
  <!-- glpi: plan_start="2026-06-29 09:10:00" plan_end="2026-06-29 09:25:00" real_start="2026-06-29 09:10:00" real_end="2026-06-29 09:25:00" temporal_source="correlated" -->
- [ ] **9.3.n–r** Toggle pernoite + QA 22:00→07:00
  <!-- glpi: plan_start="2026-06-29 09:25:00" plan_end="2026-08-30 09:10:00" real_start="2026-06-29 09:25:00" real_end="2026-08-30 09:10:00" temporal_source="interpolated" -->
- [x] **9.3.s–w** Seletor perfil no cadastro; `profileType=CUIDADOR`; redirect `(caregiver)`
  <!-- glpi: plan_start="2026-08-30 09:10:00" plan_end="2026-08-30 09:25:00" real_start="2026-08-30 09:10:00" real_end="2026-08-30 09:25:00" temporal_source="correlated" -->

---

## P3 — Pos-MVP

| Bloco | Status | Proximo passo |
|-------|--------|---------------|
| **11.x Voz** | Backend base ✅ | Web admin toggles; opt-in mobile; infra Twilio Voice; E2E |
| **2.1 Push background** | Pausado | Retomar com plano data-only (vc35) |
| **10.4 Endereco Web** | Admin create ✅ | Politica APP + validacao mobile |

**Env voz (producao):** `VOICE_ENABLED`, `VOICE_FROM_NUMBER`, `VOICE_WEBHOOK_BASE_URL`, `panicVoiceEscalationEnabled` em `app-settings.json`.

Detalhes: [Plano voz](PLANO_ACAO_ESCALONAMENTO_LIGACAO_VOZ_2026-06-22.md)

---

## P4 — Rastreio GPS 8.2

**Objetivo:** evoluir rastreio movel pos-vc41 — bases, filtros, background, metricas e estabilidade.

| Bloco | Escopo | Status |
|-------|--------|--------|
| **8.2.a** Estabilidade | FGS, background location, estado persistente | ✅ Codigo + QA vc42 |
| **8.2.b** Config admin | Secao "Rastreio por GPS" em `/admin/config` | ✅ Codigo + deploy |
| **8.2.c** Filtros | Distancia minima + acuracia maxima | ✅ Client + server |
| **8.2.d** Offline | Fila local + reenvio | ✅ Mobile vc44 |
| **8.2.e** Bases | Garagem + base operacional no CRUD estacao | ✅ Codigo *(deploy + migrate)* |
| **8.2.f** Tempo real | SSE estacoes (fallback polling 15s) | ✅ Codigo *(deploy)* |
| **8.2.g** Percurso | Geofence saida/retorno + `StationTrip` | ✅ Codigo *(deploy + migrate)* |
| **8.2.h** Atendimento | Parada >= N min → `StationServiceStop` | ✅ Codigo *(deploy + migrate)* |
| **Mapa ao vivo** | Fix polyline + auth GCP | ✅ Producao (30/06) — Browser Key `…loS4`, rebuild frontend |
| **Snap to Roads** | Trilha alinhada ao eixo viario | ✅ QA simulacao + mapa (30/06) — chave Roads `…xaAo` |

**Resolvido (30/06):** `ApiTargetBlockedMapError` — bundle legado `…vs2i4` substituido por `VITE_GOOGLE_MAPS_API_KEY=…loS4` + Maps JavaScript API na Browser Key. Ver [SESSAO_2026-06-29](SESSAO_2026-06-29_MAPA_EVENTOS_GCP.md) e [GCP chaves](../infra/GCP_VITAGUARD_FRANCA_CHAVES.md).

Plano detalhado: [PLANO_RASTREIO_GPS_ESTACOES_2026-06-26.md](./PLANO_RASTREIO_GPS_ESTACOES_2026-06-26.md)

**Evolucao proposta (8.3 — AVL veicular):** [PLANO_INTEGRACAO_RASTREADOR_VEICULAR_TELTONIKA_FMC130.md](./PLANO_INTEGRACAO_RASTREADOR_VEICULAR_TELTONIKA_FMC130.md) — modelo hibrido FMC130 + celular para SAMU/Prefeitura (justificativa tecnica e funcional).

### Checklist P4 (proximo)

- [x] **8.2.a** FGS + background + persistencia tracking (codigo)
  <!-- glpi: plan_start="2026-08-30 09:25:00" plan_end="2026-08-30 09:40:00" real_start="2026-08-30 09:25:00" real_end="2026-08-30 09:40:00" temporal_source="correlated" -->
- [x] **8.2.a** Build APK vc42 + QA 30 min tela bloqueada
  <!-- glpi: plan_start="2026-08-30 09:40:00" plan_end="2026-08-30 09:55:00" real_start="2026-08-30 09:40:00" real_end="2026-08-30 09:55:00" temporal_source="correlated" -->
- [x] **8.2.b** Variaveis editaveis no painel Web + Snap to Roads
  <!-- glpi: plan_start="2026-08-30 09:55:00" plan_end="2026-08-30 10:10:00" real_start="2026-08-30 09:55:00" real_end="2026-08-30 10:10:00" temporal_source="correlated" -->
- [x] **8.2.b** Deploy servidor (backend + frontend Docker)
  <!-- glpi: plan_start="2026-08-30 10:10:00" plan_end="2026-08-30 10:25:00" real_start="2026-08-30 10:10:00" real_end="2026-08-30 10:25:00" temporal_source="correlated" -->
- [x] **8.2.d** Build APK vc44 (fila offline)
  <!-- glpi: plan_start="2026-08-30 10:25:00" plan_end="2026-08-30 10:40:00" real_start="2026-08-30 10:25:00" real_end="2026-08-30 10:40:00" temporal_source="correlated" -->
- [x] **8.2.e** Resiliencia rede estacao: timeout/retry, NetInfo drain, log rejeicao GPS
  <!-- glpi: plan_start="2026-08-30 10:40:00" plan_end="2026-08-30 10:55:00" real_start="2026-08-30 10:40:00" real_end="2026-08-30 10:55:00" temporal_source="correlated" -->
- [x] **8.2.f** Rastreio alerta usuario: background task + sub-eventos 30s/15m + trilha tracejada no mapa
  <!-- glpi: plan_start="2026-08-30 10:55:00" plan_end="2026-08-30 11:10:00" real_start="2026-08-30 10:55:00" real_end="2026-08-30 11:10:00" temporal_source="correlated" -->
- [x] **Mapa** Fix crash polyline + polylines nativas (commits web)
  <!-- glpi: plan_start="2026-08-30 11:10:00" plan_end="2026-08-30 11:25:00" real_start="2026-08-30 11:10:00" real_end="2026-08-30 11:25:00" temporal_source="correlated" -->
- [x] **GCP** Browser Key `…loS4`: Maps JavaScript API + referrer producao
  <!-- glpi: plan_start="2026-08-30 11:25:00" plan_end="2026-08-30 11:40:00" real_start="2026-08-30 11:25:00" real_end="2026-08-30 11:40:00" temporal_source="correlated" -->
- [x] **Mapa** QA producao `/admin/eventos` apos rebuild frontend (`docker-compose build --no-cache frontend`)
  <!-- glpi: plan_start="2026-08-30 11:40:00" plan_end="2026-08-30 11:55:00" real_start="2026-08-30 11:40:00" real_end="2026-08-30 11:55:00" temporal_source="correlated" -->
- [x] **Roads** QA Snap to Roads — `simulate-station-movement.sh` + trilha no mapa + DBeaver `StationPosition`
  <!-- glpi: plan_start="2026-08-30 11:55:00" plan_end="2026-08-30 12:10:00" real_start="2026-08-30 11:55:00" real_end="2026-08-30 12:10:00" temporal_source="correlated" -->
- [ ] **8.2.c–h** Deploy servidor + migrate completo (se pendente)
  <!-- glpi: plan_start="2026-08-30 12:10:00" plan_end="2026-08-30 12:25:00" real_start="2026-08-30 12:10:00" real_end="2026-08-30 12:25:00" temporal_source="correlated" -->

### Checklist P4.8.3 — Rastreador veicular (proposta)

- [ ] **8.3.a** Cotacao FMC130 + instalacao + chip M2M
  <!-- glpi: plan_start="2026-08-30 12:25:00" plan_end="2026-09-10 00:17:30" real_start="2026-08-30 12:25:00" real_end="2026-09-10 00:17:30" temporal_source="interpolated" -->
- [ ] **8.3.b** PoC Traccar + dispositivo teste
  <!-- glpi: plan_start="2026-09-10 00:17:30" plan_end="2026-09-20 12:10:00" real_start="2026-09-10 00:17:30" real_end="2026-09-20 12:10:00" temporal_source="interpolated" -->
- [ ] **8.3.c–h** Backend AVL + admin + QA piloto 2 viaturas — ver [plano FMC130](./PLANO_INTEGRACAO_RASTREADOR_VEICULAR_TELTONIKA_FMC130.md)
  <!-- glpi: plan_start="2026-09-20 12:10:00" plan_end="2026-09-20 12:25:00" real_start="2026-09-20 12:10:00" real_end="2026-09-20 12:25:00" temporal_source="correlated" -->

---

## P5 — Web limpeza

**Objetivo:** remover tabela legada de eventos do menu e rotas publicas.

| Item | Status |
|------|--------|
| **5.1** Remover link "Eventos (Tabela Legada)" do menu | ✅ |
| **5.1.b** Redirect `/admin/eventos-legado` → `/admin` | ✅ |
| **5.1.c** Manter `admin-events-page.tsx` apenas como referencia (sem rota) | ✅ |

### Checklist P5

- [x] Remover `NavLink` em `admin-layout.tsx`
  <!-- glpi: plan_start="2026-09-20 12:25:00" plan_end="2026-09-20 12:40:00" real_start="2026-09-20 12:25:00" real_end="2026-09-20 12:40:00" temporal_source="correlated" -->
- [x] Trocar rota lazy por `Navigate` em `main.tsx`
  <!-- glpi: plan_start="2026-09-20 12:40:00" plan_end="2026-11-04 12:25:00" real_start="2026-09-20 12:40:00" real_end="2026-11-04 12:25:00" temporal_source="interpolated" -->
- [x] QA: bookmark legado redireciona para mapa ao vivo
  <!-- glpi: plan_start="2026-11-04 12:25:00" plan_end="2026-11-04 12:40:00" real_start="2026-11-04 12:25:00" real_end="2026-11-04 12:40:00" temporal_source="correlated" -->

---

## P6 — Rastreio APK config

**Objetivo:** menu Configuracoes no modo `(station-tracker)` com permissoes e logout.

| Item | Status |
|------|--------|
| **6.1** Tela `(station-tracker)/settings.tsx` | ✅ |
| **6.2** Permissoes GPS background + notificacoes + overlay | ✅ |
| **6.3** Logout (para rastreio antes de sair) | ✅ |
| **6.4** Icone config no header do stack rastreio | ✅ |
| **6.5** Toggle modo flutuante (padrao desligado) | ✅ |

Plano: [PLANO_LAUNCHER_FLUTUANTE_ANDROID.md](../mobile/PLANO_LAUNCHER_FLUTUANTE_ANDROID.md) (secao P6)

---

## P7 — Launcher Android

**Escopo 1ª fase:** bolha flutuante **so Android** — modo Rastreio enquanto GPS ativo. iOS: backlog.

| Fase | Escopo | Status |
|------|--------|--------|
| **7.1** Bolha rastreio | Overlay + abrir `/(station-tracker)` | ✅ vc46 · QA bolha OK |
| **7.1 fix FGS** | Nao iniciar GPS FGS em background (Android 12+) | ✅ vc49 |
| **7.1 QA GPS** | Registro + deslocamento tela bloqueada | ⏳ Q1–Q5 |
| **7.2** Bolha Usuario/Contato + camuflagem kcal | Perfil + deep link + bolha disguised | ✅ vc47 · QA device OK |

Plano: [PLANO_LAUNCHER_FLUTUANTE_ANDROID.md](../mobile/PLANO_LAUNCHER_FLUTUANTE_ANDROID.md)

### Procedimento operacional — rastreio + bolha (SAMU)

**Regra Android 12+:** o Foreground Service de localizacao (**notificacao "VitaGuard — Rastreador"**) so pode ser **iniciado** com o app em **primeiro plano**. Depois de iniciado, GPS e envio continuam em background (bolha visivel, tela bloqueada, outro app aberto).

**Rotina obrigatoria (3 passos):**

1. Abrir o VitaGuard → tocar **Iniciar rastreio** (sempre com app visivel).
2. Confirmar a notificacao persistente **"VitaGuard — Rastreador"** antes de minimizar.
3. **Nao** remover o VitaGuard dos apps recentes durante a viagem; **apos reboot**, abrir o app e confirmar a notificacao antes de sair.

**Indicadores de rastreio realmente ativo** (bolha sozinha nao basta):

| Indicador | Rastreio OK | Rastreio parado |
|-----------|-------------|-----------------|
| Notificacao "Rastreador" | Visivel | Ausente |
| Tela Rastreador | "Ativo — enviando posicao" | "Interrompido" ou "Pausado" |
| DBeaver `StationPosition` | `created_at` ≈ `captured_at` (~30s) | Buracos ou lote atrasado |

**Cenarios operacionais:**

| Cenario | Bolha | GPS enviando | Acao do operador |
|---------|-------|--------------|------------------|
| Minimizar (Home / outro app) | ✅ | ✅ se FGS ativo | Nenhuma |
| Remover dos recentes (kill) | ❌ ate reabrir | ❌ ate reabrir | Abrir VitaGuard em primeiro plano |
| Reboot (celular ligado de novo) | ❌ ate abrir app | ❌ ate abrir app | Abrir VitaGuard → confirmar notificacao |
| Reboot + abrir app | ✅ (toggle persistido) | ✅ apos reconcile (vc49) | Confirmar status "Ativo" |

**Erro conhecido (vc48 e anteriores):** `startLocationUpdatesAsync` rejeitado em background — causa fila offline e trilha atrasada no mapa. **vc49** adia o restart do FGS para quando o app volta ao foreground.

**Limitacoes:** bolha rastreio e atalho visual (overlay); nao substitui o FGS de GPS. Apos kill ou reboot ha **buraco no percurso** ate o operador reabrir o app.

---

## P8 — Web responsivo

**Escopo 1ª fase:** Eventos ao Vivo + Estacoes (tablet + smartphone).

| Fase | Escopo | Status |
|------|--------|--------|
| **R1** | Eventos: drawer + bottom sheet + touch | ✅ codigo |
| **R1 QA** | Aceite portrait 390px / tablet / desktop | ⏳ R4 |
| **R2** | Shell: bottom nav mobile | ✅ codigo |
| **R3** | Estacoes: cards + form 1 coluna | ✅ codigo |
| **R4** | QA multi-dispositivo + deploy | ⏳ |

Plano: [PLANO_WEB_RESPONSIVO_2026-06-30.md](../frontend/PLANO_WEB_RESPONSIVO_2026-06-30.md)

---

## P9 — Mapa eventos e unidades moveis

**Objetivo:** refinar `/admin/eventos` (Eventos ao Vivo) e a base cadastral das unidades moveis — filtros de visualizacao no mapa, controle de trilhas, visibilidade em base/garagem, enriquecimento da tabela de estacoes e popups de status/contato nos icones.

| Item | Escopo | Status |
|------|--------|--------|
| **9.1** Filtro tipo no mapa | **Pânico** → somente viaturas policiais (estações móveis PANIC); **Saúde** → somente estações móveis HEALTH; **Todos** → pânico + saúde. Corrigir rótulos dos botões: **Pânico** e **Saúde** (acentuação) | ✅ Codigo |
| **9.2** Filtro trilhas de rastreio | Toggle de exibicao dos tracados individuais por modo: estacoes moveis saude, panic e usuarios (alerta ativo); opcao agregada **Todos** | ✅ Codigo |
| **9.3** Visibilidade base/garagem | Opcao de exibir ou ocultar estacoes moveis quando estiverem na **base operacional** ou na **garagem** | ✅ Codigo |
| **9.4** Tabela unidades moveis | Enriquecer cadastro/admin com caracterizacao do veiculo (patrimonio, modelo, ano, placa, etc.), dados AVL do rastreador (ex.: Teltonika FMC130 — ~32 parametros) e metadados da estacao: tipo (unidade saude movel vs viatura policial), medico responsavel, horarios, area de atendimento, recursos (USA, USB, etc.) | ⏳ |
| **9.5** Icones estacao — status e contato | Popups/tooltips nos icones de estacao movel com status operacional e facilitadores de contato: nome e telefone de motorista, medico, enfermeiro ou policial responsavel e parceiro em servico na unidade ativa | ⏳ |

Relacionado: [PLANO_INTEGRACAO_RASTREADOR_VEICULAR_TELTONIKA_FMC130.md](./PLANO_INTEGRACAO_RASTREADOR_VEICULAR_TELTONIKA_FMC130.md) (item **9.4** — parametros AVL).

### Checklist P9

- [x] **9.1** Filtro **Pânico** no mapa exibe apenas estações móveis PANIC (viaturas)
  <!-- glpi: plan_start="2026-11-04 12:40:00" plan_end="2026-11-04 12:55:00" real_start="2026-11-04 12:40:00" real_end="2026-11-04 12:55:00" temporal_source="correlated" -->
- [x] **9.1** Filtro **Saúde** exibe apenas estações móveis HEALTH
  <!-- glpi: plan_start="2026-11-04 12:55:00" plan_end="2026-11-04 13:00:00" real_start="2026-11-04 12:55:00" real_end="2026-11-04 13:00:00" temporal_source="interpolated" -->
- [x] **9.1** Filtro **Todos** exibe pânico + saúde (sem misturar com trilhas de usuário fora do escopo do filtro de estação)
  <!-- glpi: plan_start="2026-11-04 13:00:00" plan_end="2026-11-04 13:15:00" real_start="2026-11-04 13:00:00" real_end="2026-11-04 13:15:00" temporal_source="correlated" -->
- [x] **9.1** Rótulos dos botões de visualização com acentuação: **Pânico**, **Saúde**, **Todos**
  <!-- glpi: plan_start="2026-11-04 13:15:00" plan_end="2026-11-10 13:12:51" real_start="2026-11-04 13:15:00" real_end="2026-11-10 13:12:51" temporal_source="interpolated" -->
- [x] **9.2** Toggle trilha estações móveis saúde (on/off)
  <!-- glpi: plan_start="2026-11-10 13:12:51" plan_end="2026-11-16 13:10:42" real_start="2026-11-10 13:12:51" real_end="2026-11-16 13:10:42" temporal_source="interpolated" -->
- [x] **9.2** Toggle trilha estações móveis pânico (on/off)
  <!-- glpi: plan_start="2026-11-16 13:10:42" plan_end="2026-11-22 13:08:34" real_start="2026-11-16 13:10:42" real_end="2026-11-22 13:08:34" temporal_source="interpolated" -->
- [x] **9.2** Toggle trilha usuários / alerta ativo (on/off)
  <!-- glpi: plan_start="2026-11-22 13:08:34" plan_end="2026-11-28 13:06:25" real_start="2026-11-22 13:08:34" real_end="2026-11-28 13:06:25" temporal_source="interpolated" -->
- [x] **9.2** Toggle agregado **Todos** (trilhas)
  <!-- glpi: plan_start="2026-11-28 13:06:25" plan_end="2026-12-04 13:04:17" real_start="2026-11-28 13:06:25" real_end="2026-12-04 13:04:17" temporal_source="interpolated" -->
- [x] **9.3** Toggle exibir estações em base operacional
  <!-- glpi: plan_start="2026-12-04 13:04:17" plan_end="2026-12-10 13:02:08" real_start="2026-12-04 13:04:17" real_end="2026-12-10 13:02:08" temporal_source="interpolated" -->
- [x] **9.3** Toggle exibir estações em garagem
  <!-- glpi: plan_start="2026-12-10 13:02:08" plan_end="2026-12-16 13:00:00" real_start="2026-12-10 13:02:08" real_end="2026-12-16 13:00:00" temporal_source="interpolated" -->
- [ ] **9.4** Schema/backend: campos veiculo (patrimonio, modelo, ano, placa)
  <!-- glpi: plan_start="2026-12-16 13:00:00" plan_end="2026-12-16 13:15:00" real_start="2026-12-16 13:00:00" real_end="2026-12-16 13:15:00" temporal_source="correlated" -->
- [ ] **9.4** Integracao ou mapeamento parametros AVL (FMC130 / futuro 8.3)
  <!-- glpi: plan_start="2026-12-16 13:15:00" plan_end="2027-01-07 01:07:30" real_start="2026-12-16 13:15:00" real_end="2027-01-07 01:07:30" temporal_source="interpolated" -->
- [ ] **9.4** Campos operacionais: tipo unidade, medico responsavel, horarios, area, recursos USA/USB
  <!-- glpi: plan_start="2027-01-07 01:07:30" plan_end="2027-01-28 13:00:00" real_start="2027-01-07 01:07:30" real_end="2027-01-28 13:00:00" temporal_source="interpolated" -->
- [ ] **9.4** UI admin — tabela/formulario unidades moveis atualizado
  <!-- glpi: plan_start="2027-01-28 13:00:00" plan_end="2027-01-28 13:15:00" real_start="2027-01-28 13:00:00" real_end="2027-01-28 13:15:00" temporal_source="correlated" -->
- [ ] **9.5** Popup icone estacao: status + contatos (motorista, medico, enfermeiro, policial, parceiro em servico)
  <!-- glpi: plan_start="2027-01-28 13:15:00" plan_end="2027-01-28 13:30:00" real_start="2027-01-28 13:15:00" real_end="2027-01-28 13:30:00" temporal_source="correlated" -->

---

## Referencia — operacao estacoes (8.1)

| Pergunta | Resposta |
|----------|----------|
| ID dispositivo? | Nao — vincula **usuario** (`trackerUserId`) |
| APK separado? | Nao — rota `(station-tracker)` |
| GPS | A cada **30s**; operador toca **Iniciar rastreio** (app em primeiro plano) |
| Bolha / flutuante | Atalho UX; **nao** inicia GPS — ver [P7 procedimento SAMU](#procedimento-operacional--rastreio--bolha-samu) |
| Mapa web | Polling **15s** + SSE estacoes (fallback polling) |

**Servicos:** `PANIC` · `HEALTH` · `ADMINISTRATIVE`

---

## Sequencia

```mermaid
flowchart LR
  P0["P0 Deploy + QA 8.1"]
  P1["P1 QA 10.3.c"]
  P2["P2 9.3 UI horarios"]
  P3["P3 Voz E2E + push"]
  P4["P4 Rastreio GPS 8.2"]
  P5["P5 Web legado"]
  P8["P8 Web responsivo"]
  P6["P6 Rastreio config"]
  P7["P7 Launcher Android"]

  P0 --> P1 --> P2 --> P3
  P0 --> P4
  P4 --> P5 --> P8 --> P9["P9 Mapa eventos"]
  P4 --> P6 --> P7
```

---

## Referencias

- [Sessao 30/06 — encerramento](SESSAO_2026-06-30_ENCERRAMENTO.md)
- [Plano web responsivo 30/06](../frontend/PLANO_WEB_RESPONSIVO_2026-06-30.md)
- [Plano launcher Android](../mobile/PLANO_LAUNCHER_FLUTUANTE_ANDROID.md)
- [Sessao 29/06 — mapa eventos e GCP](SESSAO_2026-06-29_MAPA_EVENTOS_GCP.md)
- [GCP vitaguard-franca — chaves Maps/Roads](../infra/GCP_VITAGUARD_FRANCA_CHAVES.md)
- Simulacao trilha estacao: `scripts/simulate-station-movement.sh`
- [Sessao 25/06 — Fase 8.1 estacoes](SESSAO_2026-06-25_FASE_8_1_ESTACOES.md)
- [Plano escalonamento voz](PLANO_ACAO_ESCALONAMENTO_LIGACAO_VOZ_2026-06-22.md)
- [Modo cuidador — regras](../../01-arquitetura/backend/MODO_CUIDADOR_REGRAS_NEGOCIO.md)
- [Guia deploy servidor](../infra/GUIA_DEPLOY_SERVIDOR_172_21_31_167.md)
- [Plano rastreio GPS 8.2](./PLANO_RASTREIO_GPS_ESTACOES_2026-06-26.md)
- [Plano integracao rastreador veicular Teltonika FMC130 (proposta 8.3)](./PLANO_INTEGRACAO_RASTREADOR_VEICULAR_TELTONIKA_FMC130.md)
