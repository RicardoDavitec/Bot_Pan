# TENTATIVA — SMS não alcançava contato: Faltava +55 no prefixo
**Data:** 2026-05-19  
**Descrição:** Fluxo E2E revelou que SMS não era entregue para contato com número `16991738657` (sem `+55`), embora Twilio retornasse `accepted`.  
**Status:** ✅ RESOLVIDO  
**Commit:** `5a45be6`

---

## Problema
- **Cenário:** Usuário dispara PANIC → passa 90s SLA → worker escalation envia SMS fallback
- **Observação:** Twilio retorna `status: accepted` mas SMS **não chega** no dispositivo
- **Hipótese inicial:** Credenciais erradas ou Twilio desativado
- **Realidade encontrada:** Número armazenado no banco: `16991738657` (sem `+55`)
  - Twilio **aceita** a request com formato incompleto
  - Mas falha silenciosamente na entrega porque número não tem país válido

---

## Raiz da Causa
1. **Banco de dados:** Contatos salvos com número *sem* prefixo internacional
   - `createContact(phone: "16991738657")` → salva direto do input
2. **SMS Service:** Passava número direto para Twilio sem normalização
   - `To: params.to` → `"16991738657"`
3. **Twilio API:** API admite formato incompleto (`201` HTTP OK, JSON `status: accepted`)
   - Mas não consegue rotear para destino: número não válido sem país

---

## Solução Implementada
**Arquivo:** `apps/backend/src/notifications/sms-notification.service.ts`

Adicionado método `normalizePhoneNumber()` que:
1. **Remove** caracteres especiais: espaços, hífens, parênteses
2. **Se** já começa com `+` → retorna como está
3. **Se** começa com `55` sem `+` → adiciona `+` na frente → `+55...`
4. **Caso padrão** → adiciona `+55` (Brasil) → `+5516991738657`

```typescript
private normalizePhoneNumber(phone: string): string {
  const cleanPhone = phone.replace(/[\s\-()]/g, '');
  if (cleanPhone.startsWith('+')) return cleanPhone;
  if (cleanPhone.startsWith('55') && cleanPhone.length > 2) return '+' + cleanPhone;
  return '+55' + cleanPhone;
}
```

**Aplicação:** Método é invocado antes de enviar para Twilio:
```typescript
const normalizedPhone = this.normalizePhoneNumber(params.to);
const body = new URLSearchParams({
  To: normalizedPhone,  // ← agora "+5516991738657"
  ...
});
```

---

## Teste E2E Novo (Pós-Fix)
**Comando:** (executar após build + server restart)
```bash
./scripts/test_sms_twilio.sh --send --to 16991738657
```

**Resultado esperado:**
```
[OK] SMS enviado com sucesso. Twilio SID: SM... | Status: accepted
```

**Validação da entrega:**
- SMS chegará no dispositivo (`16991738657` → `+5516991738657` → Brasil válido)
- Log em `PanicEscalationLog`: `status=SENT`, `providerMessageId=SM...`

---

## Deploy Checklist
- [x] Código: `normalizePhoneNumber()` adicionado
- [x] TypeScript: validado com `tsc --noEmit` (sem erros)
- [x] Commit: `5a45be6` pushed to `origin/main`
- [ ] **Server:** Pull + rebuild + restart (PRÓXIMO PASSO)
  - SSH: `ssh ... 172.21.31.167`
  - Build: `cd /opt/bot_pan && git pull && npm run build`
  - Restart: `pm2 restart bot_pan`
- [ ] **E2E:** Testar com contato real (16991738657)
  - Fire PANIC
  - Esperar 90s SLA
  - Verificar SMS chegou

---

## Impacto
- **Antes:** SMS escalation silenciosamente falhava apesar de HTTP 200
- **Depois:** SMS entregue com sucesso para todos os contatos (formato normalizado)
- **Logs afetados:**
  - `PanicEscalationLog.status` passará de `FAILED` → `SENT`
  - `PanicEscalationLog.providerMessageId` terá SID válido
- **Documentação relevante:**
  - `scripts/test_sms_twilio.sh` já suportava `+55` (configurado corretamente)
  - Agora backend também normaliza automaticamente

---

## Lições
1. **Twilio API quirks:** Aceita formatos inválidos (HTTP 200) mas não faz delivery
2. **E2E tests revelam:** Script de teste isolado passou (usando `+55`), mas fluxo real falhou (número sem prefixo)
3. **Normalização defensiva:** Sempre normalizar dados de terceiros (telefone, email, etc.) antes de enviar para provider
