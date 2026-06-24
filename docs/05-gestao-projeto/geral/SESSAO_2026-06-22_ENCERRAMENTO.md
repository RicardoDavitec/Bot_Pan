# Sessao 22/06/2026 — encerramento (docs refinamentos, voz, FCM)

## Sumario executivo

Sessao focada em **documentacao operacional** e **planejamento** apos teste de campo do **vc35** (permissoes FSI/overlay OK, auto-abrir background ainda falha). Entregues: tentativa mal-sucedida Planos A–I, guia completo Firebase/Expo/FCM, plano de acao escalonamento por **ligacao telefonica**, reorganizacao do checklist de refinamentos com ordem logica de execucao e sub-itens granulares por modulo. **Codigo mobile vc35** ja commitado (`24e4a3b`); **implementacao voz adiada** para apos itens 10.1, 2.3 e 4.1.

## Commits do dia

| Commit | Descricao |
|--------|-----------|
| `24e4a3b` | Mobile vc35 — tela Permissoes de alerta (FSI, overlay, push, GPS, mic) |
| `0db05b4` | TENTATIVA vc35 Planos A–I; guia Firebase/Expo/FCM; DIAGNOSTICO + Refinamentos 2.1 |
| *(esta sessao)* | Plano voz; refinamentos reordenados + checklists; encerramento |

## Resultados de campo / decisoes

| Topico | Resultado |
|--------|-----------|
| Item **2.1** | **NAO concluido** — push chega, toque abre; FSI/overlay concedidos nao alteram auto-abrir |
| Causa raiz 2.1 | Push hibrido bypassa `PanicNotificationPresenter`; foreground OK via JS, nao FSI nativo |
| Permissoes vc35 | Tela `/alert-permissions` validada; nao resolve 2.1 sozinha |
| Escalonamento voz | **Planejado** (itens 11.1–11.5) — pos-SLA ~120s, Twilio Voice, opt-in LGPD |
| Ordem refinamentos | **10.1** → **2.3** SMS → **4.1/3.1** → **10.2/10.3** → **7.1** → retomar **2.1** → **11.x** voz |

## Documentos criados/atualizados

| Documento | Conteudo |
|-----------|----------|
| [`TENTATIVA_2026-06-22_...VC35.md`](../../03-compilacao/problemas-e-solucoes/TENTATIVA_2026-06-22_MOBILE_ALARM_BACKGROUND_FSI_PLANOS_A_I_VC35.md) | Cronologia a84399f→vc35; armadilhas; hipoteses retomada 2.1 |
| [`GUIA_INTEGRACAO_FIREBASE_EXPO_FCM_PUSH.md`](../../06-guias-rapidos/GUIA_INTEGRACAO_FIREBASE_EXPO_FCM_PUSH.md) | Guia passo a passo Firebase, Expo, FCM, arquivos repo |
| [`PLANO_ACAO_ESCALONAMENTO_LIGACAO_VOZ_2026-06-22.md`](PLANO_ACAO_ESCALONAMENTO_LIGACAO_VOZ_2026-06-22.md) | Fases 0–6; checklist por modulo; Twilio Voice |
| [`Refinamentos gerais Jun26.md`](Refinamentos%20gerais%20Jun26.md) | Ordem execucao; itens 2.3 e 11.x; checklists consolidado + por fase |

## Artefatos locais (fora do git)

| Item | Caminho |
|------|---------|
| APK vc35 | `releases/mobile/apk/bot_pan_vitaguard_v2.09_vc35_22-06-26_13-39.apk` |

## Item 2.1 checklist

**`[~]` Parcial** — entrega push OK; auto-abrir pendente. Retomar apos fases 1–5 do refinamento.

## Proximo passo (continuidade)

> **Atualizado em 16/06/2026:** itens **10.1**, **2.3**, **3.1** e **4.1** concluidos — ver [`SESSAO_2026-06-23_FASES_3_4_MOBILE.md`](SESSAO_2026-06-23_FASES_3_4_MOBILE.md) e [`Refinamentos gerais Jun26.md`](Refinamentos%20gerais%20Jun26.md).

1. **7.1** — Web: reorganizar caixas de edicao CRUD (Storybook em `apps/web` para iteracao visual).
2. Retomar **2.1** (auto-abrir FSI em background) quando conveniente.
3. Iniciar **11.x** voz apos validacao operacional de **10.1** + **2.3** + **4.1** (pre-requisitos atendidos).

## Referencias

- [`Refinamentos gerais Jun26.md`](Refinamentos%20gerais%20Jun26.md)
- [`PLANO_ACAO_ESCALONAMENTO_LIGACAO_VOZ_2026-06-22.md`](PLANO_ACAO_ESCALONAMENTO_LIGACAO_VOZ_2026-06-22.md)
- [`DIAGNOSTICO_FCM_EXPO_2026-06-19.md`](../mobile/DIAGNOSTICO_FCM_EXPO_2026-06-19.md)
