# Implementação: Alarme Contínuo para Guest (Convidado) — 2026-05-26

**Status:** Implementação Completa - Pronto para Testes  
**Data de Conclusão:** 2026-05-26

---

## ✅ O Que Foi Implementado

### Backend (NestJS + Prisma)
1. **Schema Prisma:**
   - ✅ Nova tabela `PanicEventAcknowledge` com campos:
     - `panicEventId`: Ref ao evento
     - `contactUserId`: Quem reconheceu
     - `status`: ACKNOWLEDGED | REJECTED
     - `acknowledgedAt`: Timestamp do reconhecimento
     - `responseTimeS`: Tempo em segundos até reconhecimento

2. **Novo Endpoint:**
   - ✅ `POST /panic-events/{id}/acknowledge-alert` 
   - DTO: `{ status: 'ACKNOWLEDGED' | 'REJECTED' }`
   - Retorna: ID, panicEventId, status, acknowledgedAt, responseTimeS

3. **Serviço:**
   - ✅ Método `acknowledgeAlert(contactUserId, panicEventId, status)` implementado
   - Validação: Verifica se contactUserId é um contato autorizado
   - Broadcast: Atualiza painel ao vivo via `events$.next()`

### Mobile (React Native + Expo)
1. **Contexto Global:**
   - ✅ `AlertContext` + `AlertProvider` para gerenciar modal de alerta

2. **Componente Modal:**
   - ✅ `AcknowledgeAlertModal.tsx` com:
     - Ícone de alerta 🚨 + som em loop
     - Vibração contínua (até reconhecimento)
     - Botões: ✓ Reconhecer || ✗ Rejeitar
     - Mostra nome, endereço, localização do owner

3. **Integração:**
   - ✅ Handler de notificação (`_layout.tsx`) disparando modal
   - ✅ Busca automática de detalhes do evento via `panicEvents.getReceived()`
   - ✅ Para som/vibração ao reconhecer

4. **API Client:**
   - ✅ Novo método `panicEvents.acknowledgeAlert(eventId, status)`

---

## 🎯 Fluxo End-to-End (MVP)

```
1. OWNER dispara botão de pânico
2. BACKEND envia notificação push para guests
3. GUEST recebe notificação
   ├─ 🔔 {Vibração contínua começa}
   ├─ 🎵 {Som/Alarme toca em loop}
   └─ 📱 {Modal aparece sobre todas as apps}
4. GUEST clica "✓ Reconhecer"
   ├─ POST /panic-events/{id}/acknowledge-alert
   ├─ 🔔 {Vibração para}
   ├─ 🎵 {Som para}
   └─ 📱 {Modal fecha}
5. OWNER vê no painel (polled a cada 5s):
   └─ "Joana reconheceu em 00:45"
```

---

## 🧪 Próximas Etapas de Teste

### Fase 1: Compilação & Build
- [ ] Backend: `npm run build` (NestJS)
  <!-- glpi: plan_start="2026-05-26 08:00:00" plan_end="2026-05-26 08:40:00" real_start="2026-05-26 08:00:00" real_end="2026-05-26 08:40:00" temporal_source="estimated" -->
- [ ] Mobile: `npm run build` (React Native)
  <!-- glpi: plan_start="2026-05-26 08:40:00" plan_end="2026-05-26 09:20:00" real_start="2026-05-26 08:40:00" real_end="2026-05-26 09:20:00" temporal_source="estimated" -->
- [ ] APK release: `eas build --platform android --profile release` (ou local)
  <!-- glpi: plan_start="2026-05-26 09:20:00" plan_end="2026-05-26 10:00:00" real_start="2026-05-26 09:20:00" real_end="2026-05-26 10:00:00" temporal_source="estimated" -->

### Fase 2: Teste E2E Manual
1. **Setup:**
   - Owner: Conta com 1+ contatos
   - Guest: Instalado como contato do Owner

2. **Cenário 1: Alerta Completo**
   - Owner dispara pânico
   - Guest recebe notificação
   - ✓ Áudio/vibração contínua toca?
   - ✓ Modal aparece?
   - ✓ Owner name/address exibido?
   - Guest clica "Reconhecer"
   - ✓ Áudio/vibração para?
   - ✓ Owner vê "reconhecido" em tempo real?

3. **Cenário 2: Rejeição**
   - Repetir Cenário 1, mas clickar "Rejeitar"
   - ✓ Backend registra rejection?
   - ✓ Owner vê "rejeitado"?

4. **Cenário 3: Background/Locked Screen**
   - Guest com app fechado
   - Owner dispara alerta
   - ✓ Notificação full-screen aparece (Android)?
   - ✓ Áudio/vibração toca mesmo com tela trancada?

5. **Cenário 4: Múltiplos Convidados**
   - 3+ contatos recebem alerta
   - Cada um reconhece em tempos diferentes
   - ✓ Owner vê lista completa: "João (00:30), Maria (01:15), Pedro (02:05)"

### Fase 3: Relatório de Issues
Se encontrar problemas, registrar em `docs/03-compilacao/`:
- Arquivo: `TESTE_ALERTA_ACKNOWLEDGEEMENT_2026-05-26.md`
- Incluir: Bug, passos para reproduzir, esperado vs real

---

## 📊 Configurações Atualizadas

### Backend
- Schema Prisma: ✅ Sincronizado via `npm run db:push`
- Controller: ✅ Novo endpoint POST `:id/acknowledge-alert`
- Service: ✅ Método `acknowledgeAlert()` implementado

### Mobile
- _layout.tsx: ✅ AlertProvider wrapping + handler notificação
- API: ✅ `panicEvents.acknowledgeAlert()`
- Context: ✅ `AlertContext` para modal
- Component: ✅ `AcknowledgeAlertModal` completo
- TypeScript: ✅ Sem erros (validado com `tsc --noEmit`)

---

## 🔗 Arquivos Modificados

### Backend
- `apps/backend/prisma/schema.prisma` → +PanicEventAcknowledge table
- `apps/backend/src/panic-events/panic-events.service.ts` → +acknowledgeAlert()
- `apps/backend/src/panic-events/panic-events.controller.ts` → +POST/:id/acknowledge-alert
- `apps/backend/src/panic-events/dto/acknowledge-alert.dto.ts` → NOVO
- `apps/backend/src/panic-events/dto/index.ts` → Export AcknowledgeAlertDto

### Mobile
- `apps/mobile/app/_layout.tsx` → AlertProvider + modal rendering
- `apps/mobile/lib/api.ts` → +panicEvents.acknowledgeAlert()
- `apps/mobile/contexts/AlertContext.tsx` → NOVO
- `apps/mobile/components/AcknowledgeAlertModal.tsx` → NOVO

---

## 🚀 Checklist Before Release

- [ ] Backend compila sem warnings
  <!-- glpi: plan_start="2026-05-26 10:00:00" plan_end="2026-05-26 10:40:00" real_start="2026-05-26 10:00:00" real_end="2026-05-26 10:40:00" temporal_source="estimated" -->
- [ ] Mobile compila (tsc + metro bundler)
  <!-- glpi: plan_start="2026-05-26 10:40:00" plan_end="2026-05-26 11:20:00" real_start="2026-05-26 10:40:00" real_end="2026-05-26 11:20:00" temporal_source="estimated" -->
- [ ] APK gerado sucesso (release mode)
  <!-- glpi: plan_start="2026-05-26 11:20:00" plan_end="2026-05-26 12:00:00" real_start="2026-05-26 11:20:00" real_end="2026-05-26 12:00:00" temporal_source="estimated" -->
- [ ] E2E teste positivo (4 cenários acima)
  <!-- glpi: plan_start="2026-05-26 12:00:00" plan_end="2026-05-26 12:40:00" real_start="2026-05-26 12:00:00" real_end="2026-05-26 12:40:00" temporal_source="estimated" -->
- [ ] Backend registra acknowledgements corretamente
  <!-- glpi: plan_start="2026-05-26 12:40:00" plan_end="2026-05-26 13:20:00" real_start="2026-05-26 12:40:00" real_end="2026-05-26 13:20:00" temporal_source="estimated" -->
- [ ] Owner vê status em tempo real
  <!-- glpi: plan_start="2026-05-26 13:20:00" plan_end="2026-05-26 14:00:00" real_start="2026-05-26 13:20:00" real_end="2026-05-26 14:00:00" temporal_source="estimated" -->
- [ ] Audio/Vibração com continuidade = OK
  <!-- glpi: plan_start="2026-05-26 14:00:00" plan_end="2026-05-26 14:40:00" real_start="2026-05-26 14:00:00" real_end="2026-05-26 14:40:00" temporal_source="estimated" -->
- [ ] Modal fecha ao reconhecer = OK
  <!-- glpi: plan_start="2026-05-26 14:40:00" plan_end="2026-05-26 15:20:00" real_start="2026-05-26 14:40:00" real_end="2026-05-26 15:20:00" temporal_source="estimated" -->
- [ ] Nenhum crash em foreground/background = OK
  <!-- glpi: plan_start="2026-05-26 15:20:00" plan_end="2026-05-26 16:00:00" real_start="2026-05-26 15:20:00" real_end="2026-05-26 16:00:00" temporal_source="estimated" -->

---

## 📝 Notas de Implementação

1. **Áudio em Loop:** Usa `expo-av` com `isLooping: true` + re-trigger a cada 3s (fallback)
2. **Vibração Contínua:** Usa `Vibration.vibrate([...], true)` sem timeout de 60s
3. **Modal Full-Screen:** SafeAreaView + overlay usando Context (simples, cross-platform)
4. **Timestamp:** Backend calcula `responseTimeS = (acknowledgedAt - createdAt) / 1000`
5. **Retry:** Se requisição falhar, modal fica aberta permitindo retry

---

## ⚠️ Limitações MVP

- Não há ringtone customizado carregado (usa WAV inline de 1KB)
- Modal overlay é Z-index, não native full-screen (funciona no Android 12+)
- Owner name vem de `eventData.userId` (precisa backend retornar user.name)
- Sem persistência de histórico de acknowledgements na tela local

---

**Próximo:** Ir para testes E2E em APK release.
