# Anexo F2.S42 — Cuidador ligado ao titular saúde

> Fase: **F2.S42** · Plano: [`../contingencia_operadores_cuidador_chat-21_09_26-11_57.md`](../contingencia_operadores_cuidador_chat-21_09_26-11_57.md)
> Spec: `Bot_Pan/docs/02-arquitetura/backend/MODO_CUIDADOR_REGRAS_NEGOCIO.md`
> Criado: 21/09/2026 11:57

## 1. Já implementado (baseline)

- Modelo Prisma: `CaregiverProfile`, `CaregiverScheduleSlot`, `CaregiverHealthUser`.
- Admin `/caregivers`: create/update com `healthUserIds[]`.
- `panic-events.service`: cuidador **não** cria pânico; visualização filtrada eventos HEALTH vinculados.
- SOS M2M: `resolveBotPanSosAuthorKind` → `CONTACT` para `role=CUIDADOR`.

## 2. Lacunas F2.S42

| ID | Lacuna | Entrega |
|----|--------|---------|
| L1 | Titular `BOTH` elegível a vínculo | F2.S42.P1 validação `service in (HEALTH, BOTH)` |
| L2 | UX mobile cuidador | F2.S42.P3 APK |
| L3 | Alerta push cuidador em SOS titular | Alinhar com notificações contato (escopo saúde) |
| L4 | Fora de horário (grade) | Ver §3 |
| L5 | Operador saúde vê cuidadores do titular | F2.S41 + mural titular |

## 3. Regras de negócio reforçadas

| ID | Regra |
|----|--------|
| **F2.S42-R1** | Vínculo **proibido** se titular `service=PANIC` (spec A2). |
| **F2.S42-R2** | Titular `BOTH`: cuidador atende **linha saúde**; pânico local permanece contatos/titular. |
| **F2.S42-R3** | SOS pelo cuidador: `authorKind=CONTACT`, paciente = titular vinculado escolhido no app. |
| **F2.S42-R4** | Chat CRU: mesmo `attendanceId` do SOS; display name «Cuidador: {nome}». |
| **F2.S42-R5** | Fora de horário: **contingência MVP** = aviso + SOS permitido (fail-open saúde); **alternativa** = bloquear SOS (`403 CAREGIVER_OFF_DUTY`) — PO escolhe antes CO2.P4. |

## 4. Sequência SOS cuidador (alvo)

```mermaid
sequenceDiagram
  participant APK as APK Cuidador
  participant BP as Bot_Pan API
  participant SAMU as SAMU bridge

  APK->>BP: POST /integrations/samu/sos (HEALTH, titularId)
  BP->>BP: Valida CaregiverHealthUser + SIGS titular
  BP->>SAMU: M2M sos (CONTACT, patient=titular)
  SAMU-->>BP: attendanceId
  BP-->>APK: attendanceId + protocolo
  APK->>BP: POST /integrations/samu/chat
  BP->>SAMU: M2M chat
```

## 5. Testes UAT F2.S42.P4

1. Admin vincula cuidador a titular HEALTH com SIGS.
2. Cuidador loga APK; vê titular; envia SOS saúde com GPS.
3. TARM vê solicitante cuidador e paciente titular.
4. Chat ida/volta TARM ↔ APK cuidador.
5. Tentativa pânico no APK cuidador → bloqueio UI + API.
6. Titular BOTH: pânico local não aparece como ação do cuidador.
7. Remover vínculo admin → cuidador não lista titular (fail-closed).

## 6. Rollback F2.S42

- Flag `CAREGIVER_MODE_ENABLED=false`: esconder login cuidador APK; API `/caregivers/me` retorna 404 ou 403.
- Dados `CaregiverHealthUser` **permanecem** (não apagar em rollback).
