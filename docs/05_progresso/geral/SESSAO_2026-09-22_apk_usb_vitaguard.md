# Sessão 2026-09-22 — APK USB VitaGuard (esta estação WSL)

> Encerrada: 22/09/2026 15:10 · Branch: `main`  
> Complementa [`SESSAO_2026-09-22_sobre_sala_socorro.md`](SESSAO_2026-09-22_sobre_sala_socorro.md) (Sobre + plano SL, outra máquina).

## Sumário executivo

Equalização GitHub/Gitness neste WSL, builds USB VitaGuard (vc52 → vc54 → **2.14 / vc55**) e AAB vc52 para o Play. Código novo do dia (cuidador, senha, Sobre, plano SL) veio dos remotos; aqui só bump de versão + artefatos locais.

## Commits (hoje, visíveis neste clone)

| Hash | Item |
|------|------|
| `f202d46` | UAT CO0–CO2 e CO3.P5 no teclado |
| `7b142c7` | Escala, busca de cuidador e teclado |
| `6d4a9d2` | Nova senha, pessoas e endereço |
| `251eef1` | Registro AAB/APK VitaGuard vc52 |
| `5145bb8` | Aba Sobre e versão progressiva do painel |
| `1953f98` | Bump VitaGuard 2.14 vc55 (esta estação) |
| `61eb530` / `00e304b` | Plano SL0–SL5 + merge |

## Entregue (local, não git)

| Artefato | Pacote |
|----------|--------|
| `releases/mobile/apk/bot_pan_vitaguard_v2.14_vc55_22-09-26_14-07.apk` | `br.gov.sp.franca.vitaguard` |
| `releases/mobile/aab/bot_pan_vitaguard_v2.11_vc52_22-09-26_10-42.aab` | mesmo (Play; SHA1 pendente) |

## Problemas

| Sintoma | Causa / correção |
|---------|------------------|
| AAB SHA1 `FC:97:E6:C1:…` ≠ doc `71:F3:7F:38:…` | Upload key desta estação (`~/.secrets`) ≠ chave do último Play vc50. Conferir Console antes de enviar. |
| `apps/mobile/android/` sujo | `expo prebuild`. Fora do commit. |
| Hashes `.apk.sha256` untracked | Artefato local; não commitados. |

## Decisões

- USB usa variante **vitaguard** (loja), não paralelo.
- APK/AAB não entram no git.

## Próximas ações

1. **CO3.P5** — UAT chat RN-INT-05 no APK 2.14.
2. **SL0.P1** — 23/09 08:00 (plano da sala; ver sessão Sobre/SL).
3. Conferir upload key no Play Console antes de subir o AAB.
