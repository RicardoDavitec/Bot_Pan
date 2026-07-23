# Sessao 19/06/2026 — encerramento (item 2.1 alarme background contato)

## Sumario executivo

Dia dedicado ao **item 2.1** — alarme push ao contato com app morto/minimizado/bloqueado. Ciclo de planos A–G identificou trade-off **hibrido (entrega ~2s)** vs **data-only (OEM ignora)**. **Plano G (push duplo vc33)** e **Plano H (reenvio hibrido configuravel via Admin)** implementados, commitados e **deploy/rebuild concluidos pelo usuario**. **Teste de campo amanha** — validar `EXPO_RESPONSE`, `EXPO_REMINDER` e reconhecimento.

## Commits do dia

| Commit | Descricao |
|--------|-----------|
| `fbd019c` | Plano A — fluxo notificacao/modal vc26 |
| `bd476a6` | Plano B — FSI lock screen vc27 |
| `c3c2474` | Plano C — push data-only vc28 |
| `e421f53` | Plano D — presenter nativo sync vc30 |
| `759f5db` | Plano E — push hibrido vc31 |
| `a3c98ce` | Plano F — data-only persistente vc32 (regressao entrega) |
| `13cf948` | **Plano G** — push duplo FCM vc33 |
| `67d2c44` | **Plano H** — worker reenvio + Admin config |

## Resultados de campo (19/06)

| Versao | Resultado |
|--------|-----------|
| vc31 | Entrega OK; notificacao ~2s |
| vc32 | Regressao — parou de receber |
| vc33 + Plano H (deploy) | **Teste pendente (amanha)** |

## Decisoes tecnicas

1. **Nao alternar** so hibrido ou so data-only — usar **duplo** no disparo (G).
2. **Reenvio** so **hibrido** a cada N segundos (default 30, max 6) enquanto OPEN sem readReceipt (H).
3. Config Plano H via **Admin → Configuracoes** (`app-settings.json`) — **sem restart** backend.
4. Push pos-reconhecimento ao **dono** confirmado (nao e SMS).
5. **WAV ~10s** no mobile — pendente (vc34); reenvio H e mitigacao parcial do som curto.

## Deploy / artefatos

| Item | Status |
|------|--------|
| Backend Plano G+H em producao | OK (usuario confirmou rebuild/deploy) |
| APK vc33 local | `releases/mobile/apk/bot_pan_vitaguard_v2.09_vc33_19-06-26_13-58.apk` |
| Admin config Plano H | `/admin/config` — intervalo, max, toggle |

## Proximas acoes (amanha)

1. Admin: intervalo **15s** para teste rapido; reenvio **Ligado**.
2. Contato: APK **vc33**, app **morto**.
3. Titular: disparar panico; aguardar reenvios (~15–45s).
4. DBeaver — `PanicNotificationLog`:
   - `EXPO_RESPONSE` (x2 por contato no T0)
   - `EXPO_REMINDER` a cada intervalo
   - parada apos `READ_RECEIPT`
5. Reconhecer — som/notificacoes param; evento `ACKNOWLEDGED`.
6. Documentar resultado em `DIAGNOSTICO_FCM_EXPO_2026-06-19.md`.

## Item 2.1 checklist

**Parcial** — infra + planos G/H deployados; **validacao E2E amanha**.

## Referencias

- [`DIAGNOSTICO_FCM_EXPO_2026-06-19.md`](../mobile/DIAGNOSTICO_FCM_EXPO_2026-06-19.md)
- [`GUIA_CORRIGIR_FCM_EXPO_PASSO_A_PASSO.md`](../../03-compilacao/mobile/GUIA_CORRIGIR_FCM_EXPO_PASSO_A_PASSO.md)
