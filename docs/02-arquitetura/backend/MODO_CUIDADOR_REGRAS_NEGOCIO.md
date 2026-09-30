# Modo cuidador — regras de negócio (especificação)

> **Status:** proposta aprovada para implementação (extensão **9.1**).  
> **Implementado hoje:** cadastro admin, role `CUIDADOR`, horários semanais com 3 períodos, sem vínculo com titulares.  
> **Referência operacional:** [Refinamentos gerais Jun26](../../05-gestao-projeto/geral/Refinamentos%20gerais%20Jun26.md) — Fase 8 / item 9.x.  
> **Revisão 30/09/2026 (perfis opção B, PF0–PF6):** ver § 0. Onde o texto abaixo diz `role = USER` ou `service = HEALTH`, leia `role = TITULAR` com `service` `HEALTH` ou `BOTH`.

## 0. Modelo vigente (PF0–PF6)

| ID | Regra |
|----|--------|
| **C0.1** | Cuidador é conta `role = CUIDADOR` + `CaregiverProfile`; sem `service`. Entra pelo «Solicitar cadastro» (web e APK) com senha própria e aprovação **sempre manual**, ou é criado pelo operador com senha temporária + `mustChangePassword`. |
| **C0.2** | Atende só titulares `role = TITULAR` com `service` `HEALTH` ou `BOTH` (lado saúde). Titular `PANIC` → 400 (A2). |
| **C0.3** | Situação pela conta: `User.accountStatus` (`ACTIVE` / `INACTIVE`). `CaregiverProfile.active` saiu no PF0; o painel mostra «Ativo/Inativo» derivado da conta. |
| **C0.4** | Cuidador pode também ser contato (`contact = true`) de qualquer titular pelo vínculo `EmergencyContact` (convite + aceite). O vínculo de cuidado (`CaregiverHealthUser`) e o de contato são independentes. |
| **C0.5** | Cuidador não aciona pânico próprio. SOS pelo titular atendido sai com `authorKind = CONTACT` (paciente = titular escolhido). |
| **C0.6** | APK: abas `(caregiver)` + aba «Apoio» quando `contact = true` ou houver convite pendente. |


---

## 1. Visão geral

```mermaid
flowchart TB
  subgraph admin ["Painel Admin Web"]
    CRUD[CRUD Cuidadores]
    LINK[Vincular usuários HEALTH]
    SCH[Grade horários semanais]
  end

  subgraph data ["Persistência"]
    U_C[Cuidador User<br/>role=CUIDADOR]
    CP[CaregiverProfile]
    SLOT[CaregiverScheduleSlot]
    LINKT[CaregiverHealthUser<br/>proposta]
    U_H[Titular User<br/>service=HEALTH]
  end

  CRUD --> U_C --> CP
  SCH --> SLOT
  LINK --> LINKT
  LINKT --> CP
  LINKT --> U_H

  U_P[Titular User<br/>service=PANIC] -.->|❌ proibido| LINKT

  style LINKT stroke-dasharray: 5 5
  style U_P fill:#ffebee
```

---

## 2. Associação cuidador ↔ titular HEALTH

### 2.1 Regras

| ID | Regra |
|----|--------|
| **A1** | Um cuidador pode cuidar de **1 ou mais** usuários de emergência de saúde (`service = HEALTH`). |
| **A2** | Cuidadores **não** podem ser associados a usuários **Pânico** (`service = PANIC`) e vice-versa. |
| **A3** | Um usuário HEALTH pode ter **zero, um ou mais** cuidadores. |
| **A4** | Associação gerida **somente pelo admin** (mesmo escopo de `/caregivers`). |
| **A5** | Excluir cuidador remove associações (cascade). Excluir titular HEALTH remove vínculos com cuidadores. |

### 2.2 Modelo proposto

```mermaid
erDiagram
  CaregiverProfile ||--|{ CaregiverHealthUser : "atende"
  User ||--o{ CaregiverHealthUser : "titular HEALTH"
  CaregiverProfile ||--|| User : "cuidador"

  CaregiverHealthUser {
    uuid id PK
    uuid caregiverProfileId FK
    uuid healthUserId FK
    datetime createdAt
  }

  User {
    string role "CUIDADOR | TITULAR | ..."
    string service "PANIC | HEALTH | BOTH"
  }
```

**Índices:** `UNIQUE (caregiverProfileId, healthUserId)`; `INDEX (healthUserId)`.

### 2.3 Validação backend (create/update)

```mermaid
flowchart TD
  Start([healthUserIds[]]) --> Empty{vazio?}
  Empty -->|sim| OK[Permitido — 0 titulares]
  Empty -->|não| Loop[Para cada userId]
  Loop --> Exists{User existe?}
  Exists -->|não| E404[404]
  Exists --> Role{role = TITULAR?}
  Role -->|não| E400[400: só titular]
  Role --> Svc{service HEALTH ou BOTH?}
  Svc -->|PANIC| E400b[400: não associar Pânico]
  Svc -->|HEALTH/BOTH| Dup{Duplicado na lista?}
  Dup -->|sim| E400c[400]
  Dup --> OK2[OK]
  OK2 --> Loop
  OK2 --> Done([Persistir links])
  OK --> Done

  style E400b fill:#ffebee
  style OK fill:#e8f5e9
```

---

## 3. Horários semanais (nova semântica)

### 3.1 Regras

| ID | Regra |
|----|--------|
| **H1** | Cuidador **pode** ter ou **não** ter horários cadastrados (lista de slots **opcional** no create). |
| **H2** | Cada período (Manhã / Tarde / Noite) em cada dia pode estar **ausente** ou **especificado**. |
| **H3** | **Ausente** = intervalo `00:00` – `00:00` (início e fim iguais a meia-noite). **Não gera** slot no banco. |
| **H4** | **Especificado** = início e fim válidos, **não** ambos `00:00`, e **fim > início** (fim `00:00` com início > 0 continua meaning “até meia-noite” → `1440` min). |
| **H5** | Dia da semana **marcado** (checkbox) exige **≥ 1 período especificado** na gravação. |
| **H6** | Dia **desmarcado** na gravação → **nenhum** slot daquele dia é persistido (equivalente a zerar os três períodos). |
| **H7** | Valores **padrão** em cadastro novo: todos os dias desmarcados; todos os períodos `00:00` – `00:00`. |

### 3.2 Semântica visual

```
Dia NÃO marcado (checkbox off)          Dia marcado, períodos ausentes
┌─────────────────────────────┐         ┌─────────────────────────────┐
│ [ ] Terça                   │         │ [✓] Terça                   │
│  M  00:00 – 00:00  (cinza)  │         │  M  00:00 – 00:00           │
│  T  00:00 – 00:00           │         │  T  00:00 – 00:00           │
│  N  00:00 – 00:00           │         │  N  00:00 – 00:00           │
│  → nenhum slot ao salvar    │         │  → ERRO ao salvar (H5)      │
└─────────────────────────────┘         └─────────────────────────────┘

Dia marcado, 1+ períodos OK
┌─────────────────────────────┐
│ [✓] Quarta                  │
│  M  08:00 – 12:00  ✓ slot   │
│  T  00:00 – 00:00  ausente  │
│  N  19:00 – 22:00  ✓ slot   │
└─────────────────────────────┘
```

### 3.3 Fluxo ao salvar (Cadastrar / Salvar alterações)

```mermaid
flowchart TD
  Submit([Botão Cadastrar / Salvar]) --> Prep[prepareRowsForSave]
  Prep --> Unchecked{Dia desmarcado?}
  Unchecked -->|sim| Skip[Ignorar dia — slots = 0]
  Unchecked -->|checked| Periods{Avaliar M/T/N}
  Periods --> Abs{00:00–00:00?}
  Abs -->|sim| SkipP[Não incluir período]
  Abs -->|não| Valid{fim > início?}
  Valid -->|não| Err[Erro PT-BR]
  Valid -->|sim| Add[Incluir slot]
  Skip --> Next
  SkipP --> Next
  Add --> Next{Mais dias?}
  Next -->|sim| Unchecked
  Next --> CheckedDay{Dia marcado sem nenhum slot?}
  CheckedDay -->|sim| Err2[Erro: informe ao menos um período]
  CheckedDay --> AllZero{Todos dias desmarcados?}
  AllZero -->|sim| OK0[OK — cuidador sem horários]
  AllZero -->|não| OK1[OK — persiste slots]

  style Err fill:#ffebee
  style Err2 fill:#ffebee
  style OK0 fill:#e8f5e9
  style OK1 fill:#e8f5e9
```

> **Nota UX:** o “reset” efetivo do dia desmarcado ocorre **no momento da gravação** (H6). A UI pode manter os campos visíveis (desabilitados) até o submit; após sucesso, recarregar estado do servidor.

---

## 4. Estado atual vs. proposto

| Aspecto | Implementado (Jun/26) | Proposto |
|---------|------------------------|----------|
| Vínculo titular | Nenhum | `CaregiverHealthUser` N:N só HEALTH |
| Bloqueio PANIC | — | Validação backend A2 |
| Telefone cuidador | Opcional | **Obrigatório** (10–11 dígitos BR) |
| Padrão novo cadastro | Seg–Sex M+T ativos | Tudo `00:00–00:00`, dias off (H7) |
| Período ausente | flag `enabled` + defaults 08–18 | `00:00–00:00` (H3) |
| Dia desmarcado | `enabled: false` skip | Skip + zerar na gravação (H6) |
| Dia marcado sem hora | Permitido se `enabled` bug | Erro H5 |

---

## 5. Impacto por camada

| Camada | Alterações previstas |
|--------|----------------------|
| **Prisma** | Modelo `CaregiverHealthUser`; migration |
| **Backend** | DTO `healthUserIds`; validação A2; `validateSchedules` H1–H5; remover `@ArrayMinSize(1)` de schedules |
| **Web** | Seção “Usuários HEALTH”; multi-vínculo; refatorar `caregiver-schedule.ts`; defaults 00:00 |
| **Storybook** | Fixtures + mocks `/caregivers` com `healthUsers` |
| **Mobile 9.2** | Modo cuidador: `GET /caregivers/me`, alertas HEALTH dos titulares, tabs dedicadas `(caregiver)` |

---

## 6. Checklist de implementação (9.1 extensão)

- [x] **9.1.e** Prisma + migration `CaregiverHealthUser`
- [x] **9.1.f** Backend: validação HEALTH-only e CRUD de associações
- [x] **9.1.g** Web: UI vínculos HEALTH no cadastro/edição
- [x] **9.1.h** Horários: defaults `00:00`, validação H1–H7 front + back
- [x] **9.1.i** QA: cuidador com 0/1/N titulares HEALTH; rejeitar PANIC; horários opcionais

### 9.2 — Mobile (concluído vc40)

- [x] Modo cuidador `(caregiver)` — login, titulares, escala, alertas HEALTH, perfil
- [x] `GET /caregivers/me`; alertas HEALTH via vínculo; bloqueio disparo próprio

---

## 6b. Roadmap 9.3 — refinamentos *(proposta)*

| ID | Regra / escopo |
|----|----------------|
| **W1** | Admin Web deve permitir **editar** cuidador existente (PATCH completo) |
| **W2** | Busca titular HEALTH **dinâmica ao digitar** (`UserSearchField`) no vínculo |
| **M1** | Cuidador no app pode **buscar e vincular** titular HEALTH (self-service) |
| **M2** | Horários de atendimento **por titular** assistido (não só escala global do perfil) |
| **C1** | **Conflito:** mesmo cuidador não atende 2 titulares no mesmo intervalo (dia + hora sobreposta) |
| **P1** | **Pernoite:** período noite pode terminar na **manhã do dia seguinte** (ex. 22:00 → 07:00) |
| **R1** | **Cadastro público:** link Login → Cadastrar-se deve oferecer perfil **Cuidador**, além de titular (panico/saude), contato de apoio |

Checklist detalhado: [Refinamentos gerais Jun26 — 9.3](../../05-gestao-projeto/geral/Refinamentos%20gerais%20Jun26.md#93--refinamentos-operacionais-cuidador-futuro)

---

## 7. API proposta (extensão)

```json
POST /caregivers
{
  "name": "...",
  "email": "...",
  "cpf": "...",
  "password": "...",
  "healthUserIds": ["uuid-titular-health-1", "uuid-titular-health-2"],
  "schedules": []
}
```

Resposta inclui:

```json
{
  "healthUsers": [
    { "id": "...", "name": "...", "email": "...", "service": "HEALTH" }
  ],
  "schedules": [ ... ]
}
```

---

## 8. Diagrama integrado (cadastro completo)

```mermaid
sequenceDiagram
  participant Admin
  participant Web
  participant API
  participant DB

  Admin->>Web: Dados + titulares HEALTH + grade horários
  Web->>Web: prepareRowsForSave + validateScheduleRows
  Web->>Web: validar healthUserIds (lista local)
  Web->>API: POST /caregivers
  API->>API: validate HEALTH-only
  API->>API: validateSchedules (opcional)
  API->>DB: TX: User CUIDADOR + Profile + Links + Slots
  DB-->>Admin: cuidador com healthUsers[] e schedules[]
```
