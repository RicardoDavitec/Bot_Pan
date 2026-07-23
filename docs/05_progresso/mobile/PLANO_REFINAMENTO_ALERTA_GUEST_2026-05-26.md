# Plano de Refinamento: Alarme Contínuo para Convidado (Guest) — 2026-05-26

**Objetivo:** Refinar o comportamento de alerta no APK de convidados, transformando a vibração passiva de 60s em um **alarme contínuo tipo chamada telefônica** que só cessa quando o guest reconhece a chamada.

---

## 📋 Estado Atual

### Fluxo Existente
1. **Owner** dispara botão de pânico
2. **Backend** envia notificação push para todos os **guests**
3. **Guest recebe:**
   - Notificação push
   - Vibração contínua por 60s (via `expo-notifications` canal "emergency-alerts")
   - Pode tocar no alerta para ver detalhes
   - Depois, pode reproduzir áudio do owner
4. **Problema:** Vibração para em 60s, sem reconhecimento obrigatório, sem full-screen intent

---

## 🎯 Comportamento Alvo

### Convidado (Guest) deve receber:
1. **Notificação Full-Screen** (like incoming call)
   - Android 12+: Full-screen intent com tela sobre outras apps
   - Botões interativos: **Accept** / **Reject** (não apenas "ver")

2. **Áudio Contínuo**
   - Toca alarme em loop até reconhecimento
   - Som padrão de chamada telefônica ou alarme (ou som customizado)
   - Não para após 60s automaticamente

3. **Reconhecimento Obrigatório**
   - Guest clica **Accept** (confirmou o alerta) ou **Reject** (ignorou/encerrou)
   - Ação envia status de volta ao backend

4. **Owner vê o reconhecimento**
   - Status no painel: "Joana reconheceu em 00:45" ou "Joana rejeitou"
   - Em tempo real (polled a cada 5s, como hoje)

---

## 🛠️ Plano de Implementação

### Fase 1: Backend (Suporte de Status de Reconhecimento)
- [ ] **Adicionar campo em DB:**
  <!-- glpi: plan_start="2026-05-26 07:15:00" plan_end="2026-05-26 07:20:00" real_start="2026-05-26 07:15:00" real_end="2026-05-26 07:20:00" temporal_source="interpolated" -->
  - `acknowledgedBy[]` (lista de guest IDs + timestamp)
  - `acknowledgedAt` (datetime quando o primeiro guest reconheceu)

- [ ] **Novo endpoint POST:**
  <!-- glpi: plan_start="2026-05-26 07:20:00" plan_end="2026-05-26 07:25:00" real_start="2026-05-26 07:20:00" real_end="2026-05-26 07:25:00" temporal_source="interpolated" -->
  - `POST /panic-events/{eventId}/acknowledge`
  - Body: `{ acknowledged: boolean }`
  - Response: `{ eventId, acknowledgedAt, status }`
  - Valida que caller é guest desse panicEvent

- [ ] **Atualizar GET /panic-events/{eventId}:**
  <!-- glpi: plan_start="2026-05-26 07:25:00" plan_end="2026-05-26 07:30:00" real_start="2026-05-26 07:25:00" real_end="2026-05-26 07:30:00" temporal_source="interpolated" -->
  - Retorna `acknowledgedAt` e `acknowledgedBy` lista

### Fase 2: Mobile — Notificação Full-Screen + Áudio
- [ ] **Adicionar dependência:**
  <!-- glpi: plan_start="2026-05-26 07:30:00" plan_end="2026-05-26 07:35:00" real_start="2026-05-26 07:30:00" real_end="2026-05-26 07:35:00" temporal_source="interpolated" -->
  - `react-native-full-screen-notification` OU configurar `CATEGORY_CALL` nativo
  - Alternativa: usar Firebase Cloud Messaging com `sound: "alarm"` (já suportado)

- [ ] **Configurar canal Android avançado (_layout.tsx):**
  <!-- glpi: plan_start="2026-05-26 07:35:00" plan_end="2026-05-26 07:40:00" real_start="2026-05-26 07:35:00" real_end="2026-05-26 07:40:00" temporal_source="interpolated" -->
  ```typescript
  // Novo canal: "emergency-call"
  // - category: "call"
  // - importance: MAX
  // - sound: URI customizada (alarme de chamada)
  // - bypassDnd: true
  // - vibrationPattern: contínua
  // - lightColor: urgent red
  ```

- [ ] **Handler de notificação (listener _layout.tsx):**
  <!-- glpi: plan_start="2026-05-26 07:40:00" plan_end="2026-05-26 07:45:00" real_start="2026-05-26 07:40:00" real_end="2026-05-26 07:45:00" temporal_source="interpolated" -->
  - Ao receber notificação com tag "panic_guest"
  - Tocar áudio em loop (`expo-av` ou `react-native-audio-recorder-player`)
  - Abrir tela de aceitar/rejeitar (modal ou full-screen)
  - Parar áudio SOMENTE quando guest clica botão

- [ ] **Tela de Reconhecimento (nova):**
  <!-- glpi: plan_start="2026-05-26 07:45:00" plan_end="2026-05-26 07:50:00" real_start="2026-05-26 07:45:00" real_end="2026-05-26 07:50:00" temporal_source="interpolated" -->
  - Arquivo: `app/(tabs)/received/acknowledge-modal.tsx`
  - Exibição:
    - Nome do contato que disparou alerta
    - Localização (mapa estático rápido OU endereço do geocoding)
    - Botões centralizados: **✓ ACEITAR** | **✗ REJEITAR**
  - Ações:
    - Click "Aceitar" → POST `/panic-events/{eventId}/acknowledge` + fechar + stop áudio
    - Click "Rejeitar" → POST `/panic-events/{eventId}/acknowledge` com `acknowledged: false` + fechar

### Fase 3: Integração Backend — Sync
- [ ] **Broadcast para owner (via polled ou WebSocket):**
  <!-- glpi: plan_start="2026-05-26 07:50:00" plan_end="2026-05-26 07:55:00" real_start="2026-05-26 07:50:00" real_end="2026-05-26 07:55:00" temporal_source="interpolated" -->
  - Owner vê "Joana reconheceu em 00:45" no painel
  - Atualizar [index.tsx](apps/mobile/app/(tabs)/index.tsx) seção NotificationStatusItem
  - Mostrar: `contactName, received, **acknowledged**, acknowledgedAt, readAt`

### Fase 4: Testes
- [ ] Build APK release (sem Metro)
  <!-- glpi: plan_start="2026-05-26 07:55:00" plan_end="2026-05-26 08:00:00" real_start="2026-05-26 07:55:00" real_end="2026-05-26 08:00:00" temporal_source="interpolated" -->
- [ ] Teste 1: Guest recebe notificação, áudio toca, aceita → backend registra
  <!-- glpi: plan_start="2026-05-26 08:00:00" plan_end="2026-05-26 08:15:00" real_start="2026-05-26 08:00:00" real_end="2026-05-26 08:15:00" temporal_source="correlated" -->
- [ ] Teste 2: Rejeita em vez de aceitar → backend registra
  <!-- glpi: plan_start="2026-05-26 08:15:00" plan_end="2026-05-26 08:20:00" real_start="2026-05-26 08:15:00" real_end="2026-05-26 08:20:00" temporal_source="interpolated" -->
- [ ] Teste 3: Owner vê status em tempo real
  <!-- glpi: plan_start="2026-05-26 08:20:00" plan_end="2026-05-26 08:35:00" real_start="2026-05-26 08:20:00" real_end="2026-05-26 08:35:00" temporal_source="correlated" -->
- [ ] Teste 4: Toca in background + foreground (locked screen scenario)
  <!-- glpi: plan_start="2026-05-26 08:35:00" plan_end="2026-05-26 08:50:00" real_start="2026-05-26 08:35:00" real_end="2026-05-26 08:50:00" temporal_source="correlated" -->

---

## 📁 Arquivos a Criar/Modificar

| Arquivo | Tipo | Descrição |
|---------|------|-----------|
| `apps/mobile/app/(tabs)/received/acknowledge-modal.tsx` | **NOVO** | Modal/full-screen de reconhecimento |
| `apps/mobile/app/_layout.tsx` | MOD | Adicionar canal "emergency-call", handler de áudio em loop |
| `apps/mobile/lib/api.ts` | MOD | Novo método `acknowledgeAlert(eventId, acknowledged)` |
| `apps/mobile/app/(tabs)/index.tsx` | MOD | Atualizar display NotificationStatus com campo `acknowledged` |
| (Backend) Schema prisma | MOD | Adicionar `acknowledgedAt`, `acknowledgedBy[]` em PanicEvent |
| (Backend) Rota POST `/panic-events/{id}/acknowledge` | **NOVO** | Endpoint de reconhecimento |

---

## 🚨 Considerações Críticas

1. **Áudio em Background:**
   - Usar `expo-av` com `{ shouldPlay: true, isLooping: true }`
   - Testar sleep mode / locked screen

2. **Full-Screen Intent (Android 12+):**
   - Requer permissão `SCHEDULE_EXACT_ALARM` ou usar Firebase FCM (mais simples)
   - Alternativa: uso native module com `setCategory(Notification.CATEGORY_CALL)`

3. **Parar Áudio Seguro:**
   - Implementar cleanup em `useEffect` caso modal seja fechada indiretamente
   - Evitar múltiplos plays simultâneos

4. **Estado Broadcast:**
   - Owner vê mudança de status em polled a cada 5s (existente)
   - Não necessário WebSocket; poll é suficiente para esse ciclo

---

## ✅ Checklist

- [ ] Plano validado pelo usuário
  <!-- glpi: plan_start="2026-05-26 08:50:00" plan_end="2026-05-26 08:55:00" real_start="2026-05-26 08:50:00" real_end="2026-05-26 08:55:00" temporal_source="interpolated" -->
- [ ] Schema backend atualizado (prisma)
  <!-- glpi: plan_start="2026-05-26 08:55:00" plan_end="2026-05-26 09:00:00" real_start="2026-05-26 08:55:00" real_end="2026-05-26 09:00:00" temporal_source="interpolated" -->
- [ ] Endpoint POST `/panic-events/{id}/acknowledge` implementado
  <!-- glpi: plan_start="2026-05-26 09:00:00" plan_end="2026-05-26 09:15:00" real_start="2026-05-26 09:00:00" real_end="2026-05-26 09:15:00" temporal_source="correlated" -->
- [ ] Modal de reconhecimento criado (acknowledge-modal.tsx)
  <!-- glpi: plan_start="2026-05-26 09:15:00" plan_end="2026-05-26 09:20:00" real_start="2026-05-26 09:15:00" real_end="2026-05-26 09:20:00" temporal_source="interpolated" -->
- [ ] Handler de áudio em loop integrado
  <!-- glpi: plan_start="2026-05-26 09:20:00" plan_end="2026-05-26 09:25:00" real_start="2026-05-26 09:20:00" real_end="2026-05-26 09:25:00" temporal_source="interpolated" -->
- [ ] Canal Android "emergency-call" configurado
  <!-- glpi: plan_start="2026-05-26 09:25:00" plan_end="2026-05-26 09:30:00" real_start="2026-05-26 09:25:00" real_end="2026-05-26 09:30:00" temporal_source="interpolated" -->
- [ ] Tela guest [index.tsx](apps/mobile/app/(tabs)/received/index.tsx) atualizada para mostrar `acknowledged`
  <!-- glpi: plan_start="2026-05-26 09:30:00" plan_end="2026-05-26 09:45:00" real_start="2026-05-26 09:30:00" real_end="2026-05-26 09:45:00" temporal_source="correlated" -->
- [ ] Testes E2E executados
  <!-- glpi: plan_start="2026-05-26 09:45:00" plan_end="2026-05-26 13:45:00" real_start="2026-05-26 09:45:00" real_end="2026-05-26 13:45:00" temporal_source="interpolated" -->
- [ ] Build release APK validado
  <!-- glpi: plan_start="2026-05-26 13:45:00" plan_end="2026-05-26 17:45:00" real_start="2026-05-26 13:45:00" real_end="2026-05-26 17:45:00" temporal_source="interpolated" -->

---

## 🔗 Referências

- Estrutura atual: `/docs/05-gestao-projeto/frontend/FLUXO_CICLO_PANICO_EVENTO_25-05-26.md`
- API mobile: `apps/mobile/lib/api.ts`
- Notificações: `apps/mobile/app/_layout.tsx` (lines 45-64)
- Guest received: `apps/mobile/app/(tabs)/received/index.tsx`

**Data de Criação:** 2026-05-26  
**Responsável:** Implementation Agent  
**Status:** Planejamento
