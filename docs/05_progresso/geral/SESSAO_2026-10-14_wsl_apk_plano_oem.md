# Sessao 2026-10-14 (tarde WSL) — APK S1, diagnostico OEM e S2.P8

Plano vigente: [Auditoria Corretiva](../planos_ativos/auditoria_corretiva_botpan-01_10_26-10_32.md) (S0–S5).
Linha 6: [Protecao OEM](../planos_ativos/protecao_oem_alarme_background-14_10_26-11_51.md).
Sessao manha (VM067): [SESSAO_2026-10-14_s1_seguranca_vida_codigo.md](SESSAO_2026-10-14_s1_seguranca_vida_codigo.md).

## Sumario

- Sincronizacao WSL com `origin`/`gitness` apos a manha na VM067 (S1.P1–P7 no codigo).
- Relato UAT: alarme do contato nao toca com app morto/background no **Poco F5** (HyperOS / Android 15) — OEM + limitacao conhecida item 2.1.
- APK **vitaguard 2.24 vc65** gerado (`bot_pan_vitaguard_v2.24_vc65_14-10-26_08-55.apk`) para aceite S1 no aparelho.
- Diagnostico OEM transformado em plano otimizado (10 fases → S0–S3); decisao PO **hibrida**: S0+Guia Xiaomi absorvidos na Auditoria **S2.P8**; restante = Linha 6 concorrente.
- Antes do push: working tree do plano Auditoria estava corrompido (checkboxes resetados); restaurado do HEAD e reaplico so S2.P8.
- Merge com `origin` trouxe `f470008` (fix falso negativo do worker de retencao no deploy S1).
- Codigo S2.P8 (mic/guia) **nao** implementado nesta sessao — so documentacao e decisao.

## Commits (esta estacao / sincronizados)

| Commit | Mensagem |
|--------|----------|
| `7999c53` | docs: plano OEM hibrido e S2.P8 na auditoria |
| `cdda39e` | merge origin/main (inclui `f470008` fix deploy S1) |
| `3c49e66` / `b7bb123` / `4e8f6aa` | catalogo .cursor / docs (manha WSL, ja no historico) |

## Problemas e decisoes

- Xiaomi/Poco amplifica falha de alarme em background; checklist OEM no anexo.
- `permissions.ts` permanece inconsistente (hotfix do mic = atomo 1 do S2.P8).
- APK e `.sha256` locais nao versionados (gitignore / lixo de release).

## Estado do plano

- S0 `[~]` (P5 aceite em PEND-20261013-001 no fechamento S1).
- S1 `[~]` codigo pronto; deploy/APK em curso de aceite.
- S2 inclui **S2.P8** `[ ]` (hotfix mic + Guia Xiaomi).
- Linha 6 OEM: S0/Guia `[A]` (absorvidos); S1–S3 concorrentes pendentes.

## Proximas acoes

1. **S2.P8 atomo mic** — corrigir `apps/mobile/lib/permissions.ts` + teste.
2. Demais atomos S2.P8 (catch, baseline Poco, guia Xiaomi) + APK.
3. Fechar aceite S1 no aparelho (audio, relogio, PENDING, SIGS) e marcar S1/`S0.P5` quando verde.
4. Depois do S2.P8 estabilizado: Linha 6 **S1.P1** (`device-info`).
