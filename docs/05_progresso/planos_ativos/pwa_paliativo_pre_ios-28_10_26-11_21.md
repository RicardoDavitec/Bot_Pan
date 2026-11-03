# Plano: PWA paliativo pre-iOS e outras bases

> Criado: 28/10/2026 11:21 · Modulo: `web` (+ portal; APIs backend existentes) · Arquivo: `pwa_paliativo_pre_ios-28_10_26-11_21.md`
> **Linha 9 — concorrente explicita** (decisao PO 28/10/2026 11:21, apos esclarecimento PWA ≠ AWS).
> Nao substitui a linha vigente (Auditoria). Nao substitui IPA/App Store nativo.
> Detalhe: [`anexos/PWA_matriz_roteamento_aceitacao-28_10_26.md`](./anexos/PWA_matriz_roteamento_aceitacao-28_10_26.md)

## Decisao de produto

| Plataforma | Destino | Papel |
|------------|---------|--------|
| **Android** | Download APK ja em `/portal/app` | Vertente **completa** (OEM, FSI, bolha, background, camuflagem de sistema) |
| **iOS** | **PWA** (Safari → Adicionar a Tela de Inicio) | Vertente **paliativa**: usabilidade com recursos **possiveis** no browser |
| **Incomum** (desktop, UA ambiguo, WebView) | PWA + override manual | Fallback; usuario pode forcar APK ou PWA |

Aceitacao honesta obrigatoria na UI: iOS/PWA **nao** promete paridade com o APK em alarme com app morto.

## Objetivo

Entregar um cliente web instalavel (PWA) focado no **panico essencial** (cadastro/login ja no portal; convite; disparo; reconhecimento; encerramento; GPS/audio best-effort), e fazer o portal **rotear** na instalacao: Android → APK; iOS/outro → PWA — ate existir app nativo iOS (Expo IPA / App Store), se o PO decidir.

## Relacao com outras linhas

| Linha | Papel |
|-------|--------|
| 1 Auditoria | Continua vigente; este plano **nao** absorve F2.S102.P8 nem manuais F4.S1 |
| 6 OEM | So APK; PWA **fora** do portao OEM |
| 7 Essencial | Roteiro 9 passos ja `[x]` no APK; PWA reusa o mesmo nucleo funcional com checklist proprio |
| 8 Estendida | Painel/chat/camuflagem de ciclo **fora** do MVP PWA |
| 9 (esta) | PWA paliativo + roteamento portal |

## Requisitos de negocio (vinculo)

- Fluxo essencial alinhado a demo Linha 7 e a `docs/01_requisitos/` / `DOMINIO_REGRAS_NEGOCIO.md` (evento, acknowledge, close, contatos) — **sem inventar RN**.
- Item manuais (versao iOS): hoje “so Android” — este plano responde com **PWA paliativa**, nao IPA.
- **ACAO** (F1.S2.P2): se faltar RN explicita “cliente web / PWA / limitacoes iOS”, redigir em `docs/01_requisitos/` antes de fechar homologacao (F4.S1), nao no meio do codigo de disparo.

## Fora de escopo (MVP)

- IPA / App Store / TestFlight / contas Apple Developer como entrega desta linha
- OEM, FSI, overlay, bolha flutuante, camuflagem de launcher, Guia Xiaomi
- Modo Saude / SIGS / cuidador / estacao / sala de chat completa
- Substituir Expo Push do APK; Web Push so **best-effort** na PWA instalada
- Hospedagem AWS ou segundo backend — reusa NestJS + nginx atuais
- Paridade de background com app morto no iPhone

## Viabilidade (codigo atual)


| Capacidade | Viavel na PWA? | Evidencia / ressalva |
|------------|----------------|----------------------|
| Cadastro / login / termos / portal | **Sim** | `apps/web` portal + auth |
| Download APK Android | **Sim** (ja) | `app-download-page.tsx` |
| Roteamento por UA + override | **Sim** | Heuristica + botoes manuais (anexo) |
| Manifest + service worker | **Sim** | Ainda **nao** existe PWA no repo |
| Disparo / ack / close / contatos | **Sim** (API) | Mesmos endpoints do mobile; UI nova no web |
| GPS + mic com aba ativa | **Parcial** | `geolocation` / `getUserMedia`; background fraco |
| Acordar contato (FSI / OEM) | **Nao** | So APK |
| Web Push iOS | **Parcial** | Exige PWA na home (Safari 16.4+); sem garantia operacional |

## Organograma


| Code | Titulo | Status | Plan ini | Plan fim |
|------|--------|--------|----------|----------|
| F1.S2 | Contrato paliativo + matriz + aceite de limitacoes | [x] | 2026-10-28 13:00 | 2026-10-29 12:00 |
| F1.S2.P1 | Congelar matriz APK vs PWA (anexo) | [x] | 2026-10-28 13:00 | 2026-10-28 15:00 |
| F1.S2.P2 | Gap RN / texto de ciencia do usuario | [x] | 2026-10-28 15:00 | 2026-10-28 18:00 |
| F1.S2.P3 | Criterios de deteccao de plataforma + override | [x] | 2026-10-29 09:00 | 2026-10-29 12:00 |
| F2.S101 | Shell PWA no `apps/web` | [x] | 2026-10-29 13:00 | 2026-10-31 18:00 |
| F2.S101.P1 | `manifest.webmanifest` + icones + HTTPS checklist | [x] | 2026-10-29 13:00 | 2026-10-29 18:00 |
| F2.S101.P2 | Service worker minimo (app shell / offline leve) | [x] | 2026-10-30 09:00 | 2026-10-30 18:00 |
| F2.S101.P3 | Rota `/pwa` (ou `/app`) + login reusando auth web | [x] | 2026-10-31 09:00 | 2026-10-31 18:00 |
| F2.S102 | Nucleo essencial titular/contato | [x] | 2026-11-03 09:00 | 2026-11-06 18:00 |
| F2.S102.P1 | Home titular: disparar + estado ativo + encerrar | [x] | 2026-11-03 09:00 | 2026-11-03 18:00 |
| F2.S102.P2 | GPS + audio best-effort no disparo | [x] | 2026-11-04 09:00 | 2026-11-04 18:00 |
| F2.S102.P3 | Contato: lista recebidos + acknowledge | [x] | 2026-11-05 09:00 | 2026-11-05 18:00 |
| F2.S102.P4 | Convites (enviar/aceitar) no minimo do essencial | [x] | 2026-11-06 09:00 | 2026-11-06 18:00 |
| F2.S103 | Roteamento portal na instalacao | [x] | 2026-11-07 09:00 | 2026-11-07 18:00 |
| F2.S103.P1 | Branch Android → APK / iOS-outro → PWA em `/portal/app` | [x] | 2026-11-07 09:00 | 2026-11-07 15:00 |
| F2.S103.P2 | Override manual + copy de limitacoes | [x] | 2026-11-07 15:00 | 2026-11-07 18:00 |
| F2.S104 | Instalacao iOS + Web Push best-effort | [x] | 2026-11-10 09:00 | 2026-11-11 18:00 |
| F2.S104.P1 | Guia Safari “Adicionar a Tela de Inicio” | [x] | 2026-11-10 09:00 | 2026-11-10 18:00 |
| F2.S104.P2 | Web Push opt-in (se suportado) + fallback SMS ja existente | [x] | 2026-11-11 09:00 | 2026-11-11 18:00 |
| F4.S1 | Homologacao e aceite PO | [ ] | 2026-11-12 09:00 | 2026-11-13 18:00 |
| F4.S1.P1 | Checklist iPhone + 1 Android (PWA) + 1 Android (APK) | [ ] | 2026-11-12 09:00 | 2026-11-12 18:00 |
| F4.S1.P2 | Atualizar manuais / item “versao iOS” + decisao go/no-go | [ ] | 2026-11-13 09:00 | 2026-11-13 18:00 |

## Fases e tarefas

### F1.S2 — Contrato paliativo

- [x] **F1.S2** Contrato paliativo + matriz + aceite de limitacoes
  Congelar o que a PWA cobre, o que fica so no APK, e o texto de ciencia antes de codigo de produto.
  Aceite: anexo revisado pelo PO; sem ambiguidade “iOS = APK”.
  Detalhe: [`anexos/PWA_matriz_roteamento_aceitacao-28_10_26.md`](./anexos/PWA_matriz_roteamento_aceitacao-28_10_26.md)
  <!-- glpi-legacy: was="S0" -->
    <!-- glpi: code="F1.S2" plan_start="2026-10-28 13:00" plan_end="2026-10-29 12:00" real_start="2026-10-28 11:45" real_end="2026-10-28 11:50" -->

  - [x] **F1.S2.P1** Congelar matriz APK vs PWA
    Criterio: tabela capacidade × plataforma no anexo; colunas Android-APK / iOS-PWA / desktop-PWA.
    Cumprido: anexo marcado `CONGELADO` 28/10/2026 11:45; tres colunas mantidas.
    <!-- glpi-legacy: was="S0.P1" -->
    <!-- glpi: code="F1.S2.P1" plan_start="2026-10-28 13:00" plan_end="2026-10-28 15:00" real_start="2026-10-28 11:45" real_end="2026-10-28 11:46" -->

  - [x] **F1.S2.P2** Gap RN / texto de ciencia
    Criterio: lista de lacunas em `docs/01_requisitos/`; rascunho de aviso na UI (1 paragrafo); **ACAO** documentar RN se PO exigir formalizacao.
    Cumprido: `GAP_PWA_CLIENTE_WEB.md` (GAP-PWA-01..06) + copy UI no anexo; RN formal fica a cargo do PO ate S5.
    <!-- glpi-legacy: was="S0.P2" -->
    <!-- glpi: code="F1.S2.P2" plan_start="2026-10-28 15:00" plan_end="2026-10-28 18:00" real_start="2026-10-28 11:47" real_end="2026-10-28 11:48" -->

  - [x] **F1.S2.P3** Deteccao + override
    Criterio: regras UA/heuristica + sempre botoes “Baixar APK” e “Usar no navegador (PWA)” documentados.
    Cumprido: `install-target.ts` + `npm run test:install-target`; UI dos botoes fica em F2.S103 (contrato documentado).
    <!-- glpi-legacy: was="S0.P3" -->
    <!-- glpi: code="F1.S2.P3" plan_start="2026-10-29 09:00" plan_end="2026-10-29 12:00" real_start="2026-10-28 11:48" real_end="2026-10-28 11:50" -->

### F2.S101 — Shell PWA

- [x] **F2.S101** Shell PWA no `apps/web`
  Base instalavel no mesmo front Vite/nginx, sem segundo deploy stack.
  Aceite: Lighthouse/instalar em Android Chrome e “Adicionar a Tela de Inicio” no Safari; login abre a shell.
  <!-- glpi-legacy: was="S1" -->
    <!-- glpi: code="F2.S101" plan_start="2026-10-29 13:00" plan_end="2026-10-31 18:00" real_start="2026-10-28 11:52" real_end="2026-10-28 11:58" -->

  - [x] **F2.S101.P1** Manifest + icones
    Criterio: nome VitaGuard/Botao do Panico; `start_url` da PWA; icones; checklist HTTPS no servidor atual.
    Cumprido: `public/manifest.webmanifest` + icones 192/512/180; checklist [`anexos/PWA_https_checklist-28_10_26.md`](./anexos/PWA_https_checklist-28_10_26.md); `npm run test:pwa-manifest`.
    <!-- glpi-legacy: was="S1.P1" -->
    <!-- glpi: code="F2.S101.P1" plan_start="2026-10-29 13:00" plan_end="2026-10-29 18:00" real_start="2026-10-28 11:52" real_end="2026-10-28 11:54" -->

  - [x] **F2.S101.P2** Service worker minimo
    Criterio: cache do shell; API de panico **nao** fica so offline-cego (falha explicita se rede cair no disparo).
    Cumprido: `public/sw.js` bypass `/api`; registro so em `isSecureContext`; `npm run test:pwa-sw`.
    <!-- glpi-legacy: was="S1.P2" -->
    <!-- glpi: code="F2.S101.P2" plan_start="2026-10-30 09:00" plan_end="2026-10-30 18:00" real_start="2026-10-28 11:54" real_end="2026-10-28 11:56" -->

  - [x] **F2.S101.P3** Rota + login
    Criterio: usuario autenticado no portal acessa a PWA com o mesmo JWT/sessao web; logout limpa estado.
    Cumprido: `/pwa` com `RequireAuth` + `portal.access`; shell + ciencia + Sair; `npm run test:pwa-route`.
    <!-- glpi-legacy: was="S1.P3" -->
    <!-- glpi: code="F2.S101.P3" plan_start="2026-10-31 09:00" plan_end="2026-10-31 18:00" real_start="2026-10-28 11:56" real_end="2026-10-28 11:58" -->

### F2.S102 — Nucleo essencial

- [x] **F2.S102** Nucleo essencial titular/contato
  Reproduzir o nucleo da Linha 7 **dentro da PWA**, reusando APIs Nest.
  Aceite: dry-run T+C1 so na PWA (rede ok, apps em primeiro plano) completa disparo → ack → close.
  <!-- glpi-legacy: was="S2" -->
    <!-- glpi: code="F2.S102" plan_start="2026-11-03 09:00" plan_end="2026-11-06 18:00" real_start="2026-10-28 12:06" real_end="2026-10-28 12:15" -->

  - [x] **F2.S102.P1** Disparo e encerramento titular
    Criterio: criar evento PANIC e close pelo titular; feedback visual claro de ativo/inativo.
    Cumprido: `/pwa` botao SOS + encerrar; `createPanicEvent`/`closePanicEvent`; estado OPEN/ACKNOWLEDGED.
    <!-- glpi-legacy: was="S2.P1" -->
    <!-- glpi: code="F2.S102.P1" plan_start="2026-11-03 09:00" plan_end="2026-11-03 18:00" real_start="2026-10-28 12:06" real_end="2026-10-28 12:10" -->

  - [x] **F2.S102.P2** GPS + audio best-effort
    Criterio: tenta capturar; se negar permissao, dispara mesmo assim com aviso (alinhar regra do APK: nao bloquear titular).
    Cumprido: `getBestEffortPosition` + `recordBestEffortAudio` + upload; falha nao cancela evento; FormData no ApiClient.
    <!-- glpi-legacy: was="S2.P2" -->
    <!-- glpi: code="F2.S102.P2" plan_start="2026-11-04 09:00" plan_end="2026-11-04 18:00" real_start="2026-10-28 12:10" real_end="2026-10-28 12:12" -->

  - [x] **F2.S102.P3** Contato: recebidos + acknowledge
    Criterio: listar alertas; “Estou indo ajudar” / “Nao posso atender” via API existente.
    Cumprido: `/pwa/recebidos` + `acknowledge-alert`.
    <!-- glpi-legacy: was="S2.P3" -->
    <!-- glpi: code="F2.S102.P3" plan_start="2026-11-05 09:00" plan_end="2026-11-05 18:00" real_start="2026-10-28 12:12" real_end="2026-10-28 12:14" -->

  - [x] **F2.S102.P4** Convites minimo
    Criterio: titular convida; contato aceita na PWA (equivalente Apoio → Convites do essencial).
    Cumprido: `/pwa/convites` invite + accept/decline.
    <!-- glpi-legacy: was="S2.P4" -->
    <!-- glpi: code="F2.S102.P4" plan_start="2026-11-06 09:00" plan_end="2026-11-06 18:00" real_start="2026-10-28 12:14" real_end="2026-10-28 12:15" -->

### F2.S103 — Roteamento portal

- [x] **F2.S103** Roteamento portal na instalacao
  Momento de aceitacao/instalacao: Android → APK; iOS/incomum → PWA.
  Aceite: em emulacao UA Android mostra APK; UA iPhone mostra PWA; overrides funcionam.
  <!-- glpi-legacy: was="S3" -->
    <!-- glpi: code="F2.S103" plan_start="2026-11-07 09:00" plan_end="2026-11-07 18:00" real_start="2026-10-28 12:10" real_end="2026-10-28 12:14" -->

  - [x] **F2.S103.P1** Branch em `/portal/app`
    Criterio: default por deteccao; Android mantem fluxo atual de download; iOS CTA para PWA.
    Cumprido: `resolveBrowserInstallTarget` + painel APK ou CTA `/pwa`.
    <!-- glpi-legacy: was="S3.P1" -->
    <!-- glpi: code="F2.S103.P1" plan_start="2026-11-07 09:00" plan_end="2026-11-07 15:00" real_start="2026-10-28 12:10" real_end="2026-10-28 12:12" -->

  - [x] **F2.S103.P2** Override + copy
    Criterio: links/botoes manuais; texto de limitacoes iOS visivel antes de “Abrir PWA”.
    Cumprido: botoes APK/PWA + limpar override; `PWA_CIENCIA_LIMITACOES` no ramo PWA.
    <!-- glpi-legacy: was="S3.P2" -->
    <!-- glpi: code="F2.S103.P2" plan_start="2026-11-07 15:00" plan_end="2026-11-07 18:00" real_start="2026-10-28 12:12" real_end="2026-10-28 12:14" -->

### F2.S104 — iOS install + push

- [x] **F2.S104** Instalacao iOS + Web Push best-effort
  Guia de instalacao e push apenas onde o SO permitir; SMS continua canal de verdade do backend.
  Aceite: iPhone segue o guia e abre atalho; push documentado como opcional/best-effort.
  <!-- glpi-legacy: was="S4" -->
    <!-- glpi: code="F2.S104" plan_start="2026-11-10 09:00" plan_end="2026-11-11 18:00" real_start="2026-10-28 12:12" real_end="2026-10-28 12:16" -->

  - [x] **F2.S104.P1** Guia Safari
    Criterio: passos ilustrados/texto no portal e na PWA; sem exigir conta Apple Developer.
    Cumprido: `PwaSafariGuide` em `/pwa/instalar` e `/portal/app` (ramo PWA); detecta standalone.
    <!-- glpi-legacy: was="S4.P1" -->
    <!-- glpi: code="F2.S104.P1" plan_start="2026-11-10 09:00" plan_end="2026-11-10 18:00" real_start="2026-10-28 12:12" real_end="2026-10-28 12:14" -->

  - [x] **F2.S104.P2** Web Push opt-in
    Criterio: se `PushManager` + instalado, registra; senao UI explica SMS/abrir PWA; **nao** quebra APK Expo/FCM.
    Cumprido: `tryWebPushOptIn` so com `VITE_VAPID_PUBLIC_KEY`; sem VAPID explica SMS; SW `push`/`notificationclick`; sem tocar DeviceToken Expo.
    <!-- glpi-legacy: was="S4.P2" -->
    <!-- glpi: code="F2.S104.P2" plan_start="2026-11-11 09:00" plan_end="2026-11-11 18:00" real_start="2026-10-28 12:14" real_end="2026-10-28 12:16" -->

### F4.S1 — Homologacao

- [ ] **F4.S1** Homologacao e aceite PO
  Prova em aparelhos reais e decisao de liberar em producao-teste.
  Aceite: checklist do anexo Passou; manuais atualizados; go/no-go registrado na sessao.
  <!-- glpi-legacy: was="S5" -->
    <!-- glpi: code="F4.S1" plan_start="2026-11-12 09:00" plan_end="2026-11-13 18:00" -->

  - [ ] **F4.S1.P1** Checklist triplo
    Criterio: iPhone PWA (essencial em foreground); Android PWA smoke; Android APK inalterado (regressao download).
    Parcial em 28/10/2026: convite sem link do portal; alarme no celular de quem disparou; instalacao desktop/tablet opaca; iPhone recebe SMS e registra o pedido, sem sirene e sem aviso com a PWA em segundo plano. Reparos e par VAPID prontos no codigo, aguardando rebuild. Congelamento de botoes do APK (pior com icone flutuante) e anterior a PWA e fica fora deste rebuild.
    <!-- glpi-legacy: was="S5.P1" -->
    <!-- glpi: code="F4.S1.P1" plan_start="2026-11-12 09:00" plan_end="2026-11-12 18:00" -->

  - [ ] **F4.S1.P2** Manuais + go/no-go
    Criterio: item “versao iOS” nos manuais aponta PWA paliativa; PO assina liberacao ou lista gaps.
    <!-- glpi-legacy: was="S5.P2" -->
    <!-- glpi: code="F4.S1.P2" plan_start="2026-11-13 09:00" plan_end="2026-11-13 18:00" -->

## Proximo passo

1. **Rebuild neste servidor** (backend + frontend) e, em seguida, repetir **F4.S1.P1**.
2. Linha vigente permanece Auditoria (**F2.S102.P8** mic + Guia Xiaomi). O congelamento de botoes do APK fica para um ciclo do aplicativo, nao deste rebuild.

## Integracao GLPI

Homologacao (`--homolog` / ticket 5621): retro-scan do plano → validate → apply sob pedido; followup ao fechar cada S.
