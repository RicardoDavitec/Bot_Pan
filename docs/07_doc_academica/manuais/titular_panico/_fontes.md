# Fontes — titular-panico 0.1.0-homologacao

Não publique este arquivo.

| # | Afirmação | Fonte (arquivo:trecho) | Situação |
|---|-----------|------------------------|----------|
| 1 | Toque no botão; 3 segundos para cancelar, sem segurar | `apps/mobile/app/(tabs)/index.tsx` COUNTDOWN_SECONDS = 3; subtítulo "Você terá 3 segundos para cancelar." | OK |
| 2 | Modo discreto: Registro alimentar / Registrar refeição | `apps/mobile/lib/camouflage-copy.ts` | OK |
| 3 | Selo "Modo camuflado" para quem recebe | `apps/web/src/lib/pwa-camouflage.ts` camouflageResponderLabel | OK |
| 4 | Chat do titular no modo discreto só depois da confirmação | `apps/mobile/lib/coverage-capabilities.ts` CAMOUFLAGE_CHAT_OPT_IN_COPY | OK |
| 5 | "Avisado" e "Ninguém foi avisado. LIGAR 190" | `apps/mobile/lib/delivery-status.ts`; `index.tsx` nobodyReached | OK |
| 6 | Áudio de pânico padrão 30 s, vindo do painel | `apps/backend/src/config/panic.config.ts`; painel em `config.tsx` | OK |
| 7 | Relógio errado não recusa o alerta | `apps/backend/src/panic-events/panic-events.service.ts` evento ACEITO | OK |
| 8 | Conta pendente de aprovação | texto de login já usado no módulo comum 0.3.0 | OK |
| 9 | 180 e Delegacia da Mulher são rede de apoio, não discagem do botão | critério F1.S1.P1; o app disca 190 no pedido de pânico | OK |

## Decisões que este manual usa

| Decisão | Itens | Estado |
|---------|-------|--------|
| D15 | aviso genérico de celular vigiado | fechada |
| D18 | sem URL direta do arquivo | fechada |
| D31 | chat e Portal Pânico a partir do N2 | fechada |
| D35 | duração do áudio vem do painel | fechada no P18; aceite no aparelho no próximo APK |
