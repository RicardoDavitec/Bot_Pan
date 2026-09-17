# Sessão 2026-09-17 — VitaGuard: Safe Vida vs SAMU (UX APK)

> Encerrada: 17/09/2026 · Branch: `main` · Servidor: VM067

## Sumário executivo

Corrigido conflito de UX no APK: bloco SAMU CRU deixou a aba principal (Safe Vida / PÂNICO) e foi para aba **192**. Aba **Alerta** unifica alertas recebidos + histórico (seções recolhíveis). SOS SAMU no servidor exigia usuário `bot-pan-bridge` (seed SAMU).

## Problemas e causas

| Sintoma | Causa |
|---------|--------|
| `samuIntegration: off` | `SAMU_API_BASE_URL=127.0.0.1` dentro do container Bot_Pan |
| SOS “SAMU não confirmou” | SAMU 503 — `bot-pan-bridge@samu.local` ausente |
| Home “só SAMU” | `SamuCruActions` embutido em `index` / Configurações |

## Entregas (código)

- Aba `samu.tsx` (192) + tab condicional `integrationEnabled`
- `SamuCruActions`: chat só após SOS; labels chat interativo / agente SAMU
- `received/index`: Alertas + Histórico (histórico tab oculta)
- `samu-sos.service`: repassa `message` do SAMU no 503
- Removido SAMU da home e perfil

## Ops VM067 (sem secrets no git)

- `SAMU_API_BASE_URL=http://samu_operacional_backend_prod:3700` no `.env` Bot_Pan
- `npm run db:seed` no SAMU (ponte bot-pan-bridge)
- Rebuild Docker backend Bot_Pan + SAMU conforme `DEPLOY_SERVIDOR_INTRANET.md`

## Próximo

- Build/install **novo APK** VitaGuard para validar UX
- UAT: PÂNICO Safe Vida + aba 192 SOS/chat
- Chat multi-parte Safe Vida + convidados + SAMU (fase posterior)
