# Sessão 2026-09-23 — UAT da sala e refinamentos

> Encerrada: 23/09/2026 16:56 · Branch: `main`  
> Complementa [`SESSAO_2026-09-23_sala_socorro.md`](SESSAO_2026-09-23_sala_socorro.md) (SL0–SL3, manhã).

## Sumário executivo

UAT da sala no painel e no VitaGuard, implementação das pendências 001 e 003–008, bump **2.16 / versionCode 57** para o APK local, e registro dos refinamentos do teste das 16:53. SL4 segue aberto. O mural SAMU permanece em **PEND-20260923-002**.

## Commits (hoje, desta continuação)

| Hash | Item |
|------|------|
| `90c0f1c` | UAT da sala e pendências de refinamento |
| `aa03800` | Sala na aba 192, rodapé e código do evento |
| `2cef583` | Merge com o bump 2.15 vc56 do remoto |
| `6aadc4c` | Bump VitaGuard 2.16 vc57 |
| *(este)* | Encerramento e pendências 009–012 |

## Entregue

- Painel `0.2.3` (build 3) no ar: coluna Sala de Comunicação, rodapé, fundo sólido, código público do evento, GPS do notebook sem exigência de estação móvel.
- Fonte do VitaGuard com aba 192, sala, preferências e versão 2.16 vc57 no GitHub.
- Pendências novas, ainda sem código: **PEND-20260923-009** a **012**.

## Problemas

| Sintoma | Causa / correção |
|---------|------------------|
| Instalação apontou o APK do SAMU | O bloco do PowerShell saiu de `samu-operacional/scripts/build-mobile-apk.sh`. O VitaGuard sai de `Bot_Pan` com `./scripts/build-mobile-apk.sh vitaguard`, pacote `br.gov.sp.franca.vitaguard`. |
| `apps/mobile/android/` sujo | Prebuild local. Fora do commit. |
| Aba 192, lista com pedido fechado, campo encoberto, status `OPEN` | Registrado em **PEND-20260923-009** a **012**. Código não alterado nesta sessão. |

## Decisões

- O botão do chat usa o tipo em português: `Entrar no Chat: Pânico 23/09/26, 11:22:14`.
- Prazo das pendências 009–012: 03/10/2026 18:00.
- Não gerar APK nesta máquina. O build fica no WSL local do operador.

## Próximas ações

- Implementar **PEND-20260923-009** a **012** e gerar o APK VitaGuard  no WSL local.
- **PEND-20260923-002**: mural do Painel TV do SAMU.
- SL4 continua `[~]`. SL5 só depois do UAT fechado.
