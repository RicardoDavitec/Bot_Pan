# Sessao 17/06/2026 — encerramento

## Sumario executivo

Sessao focada em **entender por que o alarme background falhou** apos varias correcoes (v2.02–v2.08) e **definir estrategia definitiva** para o item **2.1** (app morto). Conclusao: estavamos em circulo nas mudancas JS; o proximo passo e **H1 FCM** (`google-services.json` + credencial Expo), nao outra variante de `panic-alarm-loop`.

## Commits do dia (17/06)

| Commit | Descricao |
|--------|-----------|
| `d7db533` | v2.04 — restaurar pulsos background |
| `9fa5fb0` | v2.06 — headless task |
| `f83bb95` | v2.07 — restaurar 7301f1f + acknowledge |
| `3d2eafc` | v2.08 — separar foreground/background + push max |
| `620d9a3` | v2.09 vc21 — infra H1 Firebase (plugin, verify script, docs) |

**Ultimo push:** `620d9a3` em `main`.

## O que foi decidido

1. **`google-services.json` nunca existiu no repo** — lacuna desde o inicio para app morto; nao foi delete acidental.
2. **“Background OK” no 7301f1f** provavelmente era app **minimizado**, nao swipe away.
3. **Firebase nao compete com PostgreSQL** — FCM e canal de entrega push Android; Prisma continua sendo o banco.
4. **Parar de repetir** correcoes JS/pulsos ate validar entrega FCM.
5. Estrategia consolidada em `docs/05-gestao-projeto/mobile/ESTRATEGIA_ALARM_BACKGROUND_H1_2026-06-17.md`.

## Problemas em aberto

| Item | Estado |
|------|--------|
| 2.1 Background app morto | **Bloqueado** — aguarda `google-services.json` real + FCM V1 no Expo |
| Build v2.09 vc21 | Script `verify-fcm-setup.sh` impede build sem JSON |
| Foreground pos-reconhecimento (v2.08) | Parcialmente corrigido; **nao revalidado** apos ultimo fix |
| Deploy backend `android.priority: max` | Confirmar se producao ja tem o bloco |

## Proximas acoes (ao retomar)

1. Colocar `apps/mobile/google-services.json` (Firebase Console).
2. Upload FCM V1 no expo.dev → Credentials Android.
3. `APP_VARIANT=vitaguard ./scripts/verify-fcm-setup.sh` → build APK vc21+.
4. Teste E2E com **swipe away** (nao so minimizar).
5. Consultar `PanicNotificationLog` no evento de teste.
6. Apos 2.1 OK → item **10.1** no checklist.

## Documentos criados/atualizados nesta sessao

- `ESTRATEGIA_ALARM_BACKGROUND_H1_2026-06-17.md` (novo)
- `SESSAO_2026-06-17_ENCERRAMENTO.md` (este arquivo)
- Referencias cruzadas em `RASTREIO_ALARM_BACKGROUND_2026-06-16.md` e `BACKGROUND_EXECUCAO_2.1_2026-06-16.md`

## Checklist Refinamentos Jun26

- [x] 1.1–1.4, 2.2
  <!-- glpi: plan_start="2026-06-17 08:00:00" plan_end="2026-06-19 08:00:00" real_start="2026-06-17 08:00:00" real_end="2026-06-19 08:00:00" temporal_source="interpolated" -->
- [ ] **2.1** — H1 FCM (JSON + Expo + rebuild + teste app morto)
  <!-- glpi: plan_start="2026-06-19 08:00:00" plan_end="2026-06-19 08:15:00" real_start="2026-06-19 08:00:00" real_end="2026-06-19 08:15:00" temporal_source="correlated" -->
- [ ] 10.1+ (apos 2.1)
  <!-- glpi: plan_start="2026-06-19 08:15:00" plan_end="2026-06-19 08:30:00" real_start="2026-06-19 08:15:00" real_end="2026-06-19 08:30:00" temporal_source="correlated" -->

---

## Continuacao tarde (17/06 — encerramento 16:53)

### O que foi feito nesta continuacao

1. Identificado `google-services.json` antigo com package errado (`com.botaopanico.mobile` / projeto `botao-do-panico-franca`).
2. Orientacao para criar projeto Firebase **novo** do zero.
3. Usuario configurou projeto **`vitaguard-franca`** com package correto.

### Estado Firebase / FCM (atual)

| Item | Valor | Status |
|------|-------|--------|
| Projeto Firebase | `vitaguard-franca` | OK |
| Project number (remetente) | `838125757351` | OK |
| Package Android | `br.gov.sp.franca.vitaguard` | OK |
| `apps/mobile/google-services.json` | Arquivo local correto | OK (ainda **untracked** no git) |
| FCM V1 (conta de servico) | Upload Expo | **BLOQUEADO** |
| Build APK vc21+ | `verify-fcm-setup.sh` + build | Pendente (pode rodar sem FCM V1) |
| Teste push app morto | E2E swipe away | Pendente (depende FCM V1 no Expo) |

### Bloqueio atual — politica da organizacao Google (sem equipe TI)

Projeto `vitaguard-franca` (conta municipal) bloqueia FCM V1 com `iam.disableServiceAccountKeyCreation`. **Nao ha TI municipal** para liberar excecao.

**Decisao:** recriar Firebase com **Gmail pessoal fora da org** → novo `google-services.json` + FCM V1 → upload Expo. Ver `FCM_FIREBASE_H1_SETUP.md`.

### Caminhos para amanha

1. **Unico caminho viavel:** Firebase novo com Gmail pessoal (nao @prefeitura).
2. Gerar FCM V1 + upload Expo → Credentials → `br.gov.sp.franca.vitaguard`.
3. `verify-fcm-setup.sh` → build → teste swipe away.

### Ultimo commit no repo

`4a5f261` — docs estrategia H1 (ainda nao inclui `google-services.json` nem docs desta tarde).

### Proximas acoes (18/06)

1. Resolver FCM V1 com TI ou alternativa dev.
2. Upload FCM V1 em expo.dev → Credentials → Android → `br.gov.sp.franca.vitaguard`.
3. Validar `verify-fcm-setup.sh` e build APK.
4. Teste E2E app morto + `PanicNotificationLog`.
5. Decidir se commita `google-services.json` (permitido pelo guia Expo; arquivo publico).
