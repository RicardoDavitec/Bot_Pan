# Fontes — titular-saude 0.1.0-homologacao

Não publique este arquivo.

| # | Afirmação | Fonte | Situação |
|---|-----------|-------|----------|
| 1 | Saúde a partir do N3; SAMU só no N4 e com integração | `coverage-capabilities.matrix.ts` | OK |
| 2 | Interruptor só no perfil BOTH; HEALTH já nasce no modo | `apps/mobile/app/(tabs)/profile.tsx` | OK |
| 3 | Perfil Baixo, Medio, Alto | `HEALTH_RISK_LABEL` em `profile.tsx` | OK |
| 4 | SIGS por CPF ou nome | `profile.tsx` mensagem "Nenhum cadastro SIGS" | OK |
| 5 | 3 segundos para cancelar | `index.tsx` COUNTDOWN_SECONDS | OK |
| 6 | Áudio de saúde padrão 45 s, editável no painel | F1.S1.P18; `panic.config.ts` | OK |
| 7 | Portal SAMU e protocolo | `pwa-chat-page.tsx`; `SamuCruActions.tsx` alerta com protocolCode | OK |
| 8 | PWA de saúde existe; modo cuidador na PWA não | `pwa-home-page.tsx`; PEND-20261118-003 | OK |
