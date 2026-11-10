# Plano: PWA paliativo pre-iOS e outras bases

> Criado: 28/10/2026 11:21 · Modulo: `web` (+ portal; APIs backend existentes) · Arquivo: `pwa_paliativo_pre_ios-28_10_26-11_21.md`
> **Linha 9 — concorrente explicita** (decisao PO 28/10/2026 11:21, apos esclarecimento PWA ≠ AWS).
> Nao substitui a linha vigente (Auditoria). Nao substitui IPA/App Store nativo.
> Detalhe: [`anexos/PWA_matriz_roteamento_aceitacao-28_10_26.md`](./anexos/PWA_matriz_roteamento_aceitacao-28_10_26.md)
> **Revisao PO 03/11/2026 14:59:** aproximar a PWA do APK no que o browser permite (casca visual + fluxos ja existentes na API). Matriz MVP de 28/10 permanece congelada. Extensao: [`anexos/PWA_paridade_visual_apk-03_11_26.md`](./anexos/PWA_paridade_visual_apk-03_11_26.md). **F2.S105 `[x]`** em 03/11/2026 15:11. Proximo: **F2.S106.P1**. Homologacao **F4.S1** espera o fim de **F2.S110**.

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
| 8 Estendida | Painel na plateia e camuflagem de ciclo continuam fora. Sala/chat do cidadao entra na extensao **F2.S109**, reusando a API do APK |
| 9 (esta) | PWA paliativo + roteamento portal + extensao visual/funcional **F2.S105–F2.S110** |

## Requisitos de negocio (vinculo)

- Fluxo essencial alinhado a demo Linha 7 e a `docs/01_requisitos/` / `DOMINIO_REGRAS_NEGOCIO.md` (evento, acknowledge, close, contatos) — **sem inventar RN**.
- Item manuais (versao iOS): hoje “so Android” — este plano responde com **PWA paliativa**, nao IPA.
- **ACAO** (F1.S2.P2): se faltar RN explicita “cliente web / PWA / limitacoes iOS”, redigir em `docs/01_requisitos/` antes de fechar homologacao (F4.S1), nao no meio do codigo de disparo.

## Fora de escopo (MVP de 28/10, e o que a revisao de 03/11 nao traz)

- IPA / App Store / TestFlight / contas Apple Developer como entrega desta linha
- OEM, FSI, overlay, bolha flutuante, camuflagem de launcher, Guia Xiaomi
- Estacao movel em segundo plano e GPS com a tela apagada
- Substituir Expo Push do APK; Web Push so **best-effort** na PWA instalada
- Hospedagem AWS ou segundo backend — reusa NestJS + nginx atuais
- Paridade de background com app morto no iPhone
- SIGS e painel da plateia (Linha 8)

A revisao de 03/11 **tira** da lista “fora” apenas o que ja existe na API e cabe no browser: casca visual do APK, fluxo de socorro com contagem e status, contatos/apoio, configuracoes, historico, sala, modo saude e cuidador. Detalhe e criterio de “se a API negar, registrar gap”: anexo de paridade.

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
| F2.S105 | Casca visual no padrao do APK | [x] | 2026-11-04 09:00 | 2026-11-04 18:00 |
| F2.S105.P1 | Contraste dos links Atalhos e Voltar | [x] | 2026-11-04 09:00 | 2026-11-04 11:00 |
| F2.S105.P2 | Tema claro isolado na shell PWA | [x] | 2026-11-04 11:00 | 2026-11-04 13:00 |
| F2.S105.P3 | Cabecalho azul e botao circular de panico | [x] | 2026-11-04 14:00 | 2026-11-04 16:00 |
| F2.S105.P4 | Barra inferior no lugar da lista Atalhos | [x] | 2026-11-04 16:00 | 2026-11-04 18:00 |
| F2.S106 | Fluxo de socorro alinhado ao APK | [x] | 2026-11-05 09:00 | 2026-11-06 12:00 |
| F2.S106.P1 | Contagem de 3 s com cancelar | [x] | 2026-11-05 09:00 | 2026-11-05 11:00 |
| F2.S106.P2 | Gravacao ~30 s na tela, sem bloquear o disparo | [x] | 2026-11-05 11:00 | 2026-11-05 13:00 |
| F2.S106.P3 | Status de entrega dos contatos | [x] | 2026-11-05 14:00 | 2026-11-05 16:00 |
| F2.S106.P4 | GPS em primeiro plano enquanto o evento estiver aberto | [x] | 2026-11-06 09:00 | 2026-11-06 12:00 |
| F2.S107 | Contatos, apoio e detalhe do alerta | [x] | 2026-11-06 13:00 | 2026-11-07 13:00 |
| F2.S107.P1 | Lista de contatos | [x] | 2026-11-06 13:00 | 2026-11-06 15:00 |
| F2.S107.P2 | Convite dentro da aba Contatos | [x] | 2026-11-06 15:00 | 2026-11-06 17:00 |
| F2.S107.P3 | Aba Apoio e selo de convites | [x] | 2026-11-07 09:00 | 2026-11-07 11:00 |
| F2.S107.P4 | Detalhe do alerta recebido | [x] | 2026-11-07 11:00 | 2026-11-07 13:00 |
| F2.S108 | Configuracoes e historico | [x] | 2026-11-07 14:00 | 2026-11-10 13:00 |
| F2.S108.P1 | Aba Configuracoes (conta, sair, ciencia) | [x] | 2026-11-07 14:00 | 2026-11-07 16:00 |
| F2.S108.P2 | Senha, dados pessoais e dispositivos | [x] | 2026-11-07 16:00 | 2026-11-07 18:00 |
| F2.S108.P3 | Historico dos proprios eventos | [x] | 2026-11-10 09:00 | 2026-11-10 11:00 |
| F2.S108.P4 | Detalhe do chamado | [x] | 2026-11-10 11:00 | 2026-11-10 13:00 |
| F2.S111 | Modo camuflado PWA + RN-043/044 | [x] | 2026-11-04 08:22 | 2026-11-04 08:35 |
| F2.S111.P1 | RN-043/044 + avisos SMS/push/voz | [x] | 2026-11-04 08:22 | 2026-11-04 08:28 |
| F2.S111.P2 | PWA toggle + UI disfarçada + CAMOUFLAGE | [x] | 2026-11-04 08:28 | 2026-11-04 08:28 |
| F2.S111.P3 | Badge received/painel/APK + push Docker | [x] | 2026-11-04 08:28 | 2026-11-04 08:35 |
| F2.S109 | Sala, modo saude e chat SAMU | [x] | 2026-11-04 11:39 | 2026-11-04 11:55 |
| F2.S109.P1 | Rotulo e disparo de saude quando o servico ja for HEALTH/BOTH | [x] | 2026-11-04 11:47 | 2026-11-04 11:55 |
| F2.S109.P2 | Lista de salas e abrir sala | [x] | 2026-11-04 11:39 | 2026-11-04 11:50 |
| F2.S109.P3 | Mensagens da sala | [x] | 2026-11-04 11:39 | 2026-11-04 11:50 |
| F2.S109.P4 | Chat SAMU so se a capability ja vier no JWT | [x] | 2026-11-04 11:48 | 2026-11-04 11:55 |
| F2.S110 | Modo cuidador no browser | [ ] | 2026-11-12 09:00 | 2026-11-12 18:00 |
| F2.S110.P1 | Segundo conjunto de abas quando o login ja for de cuidador | [ ] | 2026-11-12 09:00 | 2026-11-12 11:00 |
| F2.S110.P2 | Titulares e alertas do cuidador | [ ] | 2026-11-12 11:00 | 2026-11-12 13:00 |
| F2.S110.P3 | Agenda e chat do cuidador, ou gap se a API negar | [ ] | 2026-11-12 14:00 | 2026-11-12 16:00 |
| F2.S110.P4 | Aviso curto do que continua so no APK | [ ] | 2026-11-12 16:00 | 2026-11-12 18:00 |
| F4.S1 | Homologacao e aceite PO | [ ] | 2026-11-13 09:00 | 2026-11-13 16:00 |
| F4.S1.P1 | Checklist iPhone + 1 Android (PWA) + 1 Android (APK) | [ ] | 2026-11-13 09:00 | 2026-11-13 12:00 |
| F4.S1.P2 | Atualizar manuais / item “versao iOS” + decisao go/no-go | [ ] | 2026-11-13 13:00 | 2026-11-13 16:00 |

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

### F2.S105 — Casca visual no padrao do APK

- [x] **F2.S105** Casca visual no padrao do APK
  A PWA deixa de herdar o tema escuro do painel e passa a seguir `apps/mobile/lib/theme.ts` so dentro de `.pwa-shell`. A lista “Atalhos” vira barra inferior.
  Aceite: link visitado legivel; barra com rotulos do APK; admin (`/admin`) permanece escuro.
  Detalhe: [`anexos/PWA_paridade_visual_apk-03_11_26.md`](./anexos/PWA_paridade_visual_apk-03_11_26.md)
    <!-- glpi: code="F2.S105" plan_start="2026-11-04 09:00" plan_end="2026-11-04 18:00" real_start="2026-11-03 15:07" real_end="2026-11-03 15:11" -->

  - [x] **F2.S105.P1** Contraste dos links
    Criterio: `.pwa-home-nav a` e os “Voltar” das paginas PWA tem cor explicita em `:link` e `:visited` (texto claro ou, apos o P2, texto do tema claro). Sem azul/roxo padrao do navegador sobre o card.
    Cumprido: cor `var(--text)` em `:link`, `:visited` e `:hover`; classe `pwa-back` no Voltar.
    <!-- glpi: code="F2.S105.P1" plan_start="2026-11-04 09:00" plan_end="2026-11-04 11:00" real_start="2026-11-03 15:07" real_end="2026-11-03 15:07" -->

  - [x] **F2.S105.P2** Tema claro isolado
    Criterio: tokens do APK (fundo `#FFFFFF`, primario `#005BBB`, texto `#000000`, card `#f8f9fa`, borda `#e0e0e0`) aplicados so na shell PWA. Portal e admin nao mudam.
    Cumprido: variaveis so em `.pwa-shell`; `:root` do admin segue `#07111f`.
    <!-- glpi: code="F2.S105.P2" plan_start="2026-11-04 11:00" plan_end="2026-11-04 13:00" real_start="2026-11-03 15:08" real_end="2026-11-03 15:08" -->

  - [x] **F2.S105.P3** Cabecalho e botao de panico
    Criterio: cabecalho azul com icone VitaGuard; botao circular vermelho `#dc2626` no lugar do botao pilula “SOS”. Encerrar continua visivel com evento aberto.
    Cumprido: cabecalho `#005BBB` com `/icons/icon-192.png`; botao `PÂNICO` circular; `ENCERRAR` no mesmo circulo quando ha evento aberto.
    <!-- glpi: code="F2.S105.P3" plan_start="2026-11-04 14:00" plan_end="2026-11-04 16:00" real_start="2026-11-03 15:09" real_end="2026-11-03 15:09" -->

  - [x] **F2.S105.P4** Barra inferior
    Criterio: barra fixa no rodape, fundo `#005BBB`, rotulo branco: Saude, Alerta, Contatos, Apoio, Configuracoes. Some a aba que o perfil nao tem (mesma regra de `showsAlertHome` / `showsReceivedAlerts` / `showsSupportTab`). Chat entra na barra em **F2.S109**. A lista “Atalhos” sai da home. Instalar fica em Configuracoes.
    Cumprido: `PwaTabBar` com as cinco abas (Chat fora). Contatos abre `/pwa/convites` ate a F2.S107. Instalar em `/pwa/configuracoes`.
    <!-- glpi: code="F2.S105.P4" plan_start="2026-11-04 16:00" plan_end="2026-11-04 18:00" real_start="2026-11-03 15:10" real_end="2026-11-03 15:10" -->

### F2.S106 — Fluxo de socorro alinhado ao APK

- [x] **F2.S106** Fluxo de socorro alinhado ao APK
  Mesma sequencia da aba Saude do APK, com as APIs que a PWA ja chama. Sem RN nova.
  Aceite: cancelar nos 3 s nao cria evento; negar GPS/mic ainda dispara; status lista contatos.
    <!-- glpi: code="F2.S106" plan_start="2026-11-05 09:00" plan_end="2026-11-06 12:00" real_start="2026-11-04 06:50" real_end="2026-11-04 06:55" -->

  - [x] **F2.S106.P1** Contagem de 3 s
    Criterio: toque abre contagem com botao Cancelar; so ao zerar chama `POST /panic-events`.
    Cumprido: fase `confirm` com 3 s; Cancelar limpa o timer e nao chama create.
    <!-- glpi: code="F2.S106.P1" plan_start="2026-11-05 09:00" plan_end="2026-11-05 11:00" real_start="2026-11-04 06:50" real_end="2026-11-04 06:51" -->

  - [x] **F2.S106.P2** Audio ~30 s
    Criterio: UI de gravacao (o APK usa 30 s); upload em `POST /panic-events/:id/audio`; falha ou permissao negada nao cancela o evento.
    Cumprido: fase `recording` com contagem; `recordBestEffortAudio` default 30 s + onTick; falha nao desfaz o evento.
    <!-- glpi: code="F2.S106.P2" plan_start="2026-11-05 11:00" plan_end="2026-11-05 13:00" real_start="2026-11-04 06:52" real_end="2026-11-04 06:52" -->

  - [x] **F2.S106.P3** Status de entrega
    Criterio: apos o disparo, `GET /panic-events/:id/notification-status` mostra quem recebeu e quem respondeu, no mesmo espirito da tela de status do APK.
    Cumprido: fase `status` + poll 5 s; lista nome e situacao; ENCERRAR na mesma tela.
    <!-- glpi: code="F2.S106.P3" plan_start="2026-11-05 14:00" plan_end="2026-11-05 16:00" real_start="2026-11-04 06:53" real_end="2026-11-04 06:54" -->

  - [x] **F2.S106.P4** GPS em primeiro plano
    Criterio: com evento aberto e a PWA visivel, envia sub-evento em `POST /panic-events/:id/sub-event` com o ponto GPS cru. Sem Google Roads, Directions ou Geocoding em loop. Aba em segundo plano ou permissao negada: para o ciclo e avisa; o evento permanece.
    Cumprido: `startPanicForegroundTrack` a cada 30 s; pausa com aba oculta ou sem GPS; sem APIs cobradas.
    <!-- glpi: code="F2.S106.P4" plan_start="2026-11-06 09:00" plan_end="2026-11-06 12:00" real_start="2026-11-04 06:54" real_end="2026-11-04 06:55" -->

### F2.S107 — Contatos, apoio e detalhe do alerta

- [x] **F2.S107** Contatos, apoio e detalhe do alerta
  Telas que o APK ja tem nas abas Contatos, Apoio e Alerta, em cima de `/contacts` e `/panic-events/received`.
  Aceite: titular ve a propria lista; contato ve apoio e o detalhe de um alerta.
    <!-- glpi: code="F2.S107" plan_start="2026-11-06 13:00" plan_end="2026-11-07 13:00" real_start="2026-11-04 06:56" real_end="2026-11-04 06:58" -->

  - [x] **F2.S107.P1** Lista de contatos
    Criterio: `GET /contacts` na aba Contatos. Acoes ja existentes na API (renomear, excluir, reenviar) so entram se o mesmo verbo do APK responder 2xx para o JWT do portal.
    Cumprido: `/pwa/contatos` lista + reenviar/remover; aba Contatos aponta para a rota.
    <!-- glpi: code="F2.S107.P1" plan_start="2026-11-06 13:00" plan_end="2026-11-06 15:00" real_start="2026-11-04 06:56" real_end="2026-11-04 06:56" -->

  - [x] **F2.S107.P2** Convite na aba Contatos
    Criterio: o formulario de `/pwa/convites` passa a viver na aba Contatos. Rota antiga redireciona. Aceitar e recusar convite continuam.
    Cumprido: formulario + aceitar/recusar em Contatos; `/pwa/convites` → Navigate para `/pwa/contatos`.
    <!-- glpi: code="F2.S107.P2" plan_start="2026-11-06 15:00" plan_end="2026-11-06 17:00" real_start="2026-11-04 06:57" real_end="2026-11-04 06:57" -->

  - [x] **F2.S107.P3** Aba Apoio
    Criterio: `GET /contacts/supporting` e `GET /contacts/my-invites`. Selo na aba quando houver convite pendente. Deixar o papel so com o `POST` que o APK ja usa (`/contacts/supporting/:id/leave` ou retire).
    Cumprido: `/pwa/apoio` com vinculos, leave/retire e selo na barra.
    <!-- glpi: code="F2.S107.P3" plan_start="2026-11-07 09:00" plan_end="2026-11-07 11:00" real_start="2026-11-04 06:57" real_end="2026-11-04 06:58" -->

  - [x] **F2.S107.P4** Detalhe do alerta recebido
    Criterio: item da lista abre `GET /panic-events/received/:id` com reconhecer / nao posso atender. A lista de `/pwa/recebidos` permanece.
    Cumprido: detalhe embutido na lista (coords + ack + audio + sala); `/pwa/recebidos/:id` redireciona. Hotfix 04/11/2026.
    <!-- glpi: code="F2.S107.P4" plan_start="2026-11-07 11:00" plan_end="2026-11-07 13:00" real_start="2026-11-04 06:58" real_end="2026-11-04 06:58" -->

### F2.S108 — Configuracoes e historico

- [x] **F2.S108** Configuracoes e historico
  Aba Configuracoes no lugar do cabecalho solto de Sair/Instalar, mais historico do titular.
  Aceite: sair, trocar senha e ver um evento passado sem sair da PWA.
    <!-- glpi: code="F2.S108" plan_start="2026-11-07 14:00" plan_end="2026-11-10 13:00" real_start="2026-11-04 06:59" real_end="2026-11-04 07:01" -->

  - [x] **F2.S108.P1** Aba Configuracoes
    Criterio: nome da sessao, Sair, link Instalar e o texto de ciencia (`PWA_CIENCIA_LIMITACOES`). Sem atalho flutuante e sem tela de permissao do fabricante.
    Cumprido: Conta/Sair, links de instalacao e ciencia na aba Configuracoes.
    <!-- glpi: code="F2.S108.P1" plan_start="2026-11-07 14:00" plan_end="2026-11-07 16:00" real_start="2026-11-04 06:59" real_end="2026-11-04 06:59" -->

  - [x] **F2.S108.P2** Senha, dados e dispositivos
    Criterio: `POST /auth/change-password`, `PATCH /auth/me` (campos que o APK ja grava) e `GET /devices`. Campo que o backend rejeitar fica de fora, com o erro visivel. Nao criar campo novo.
    Cumprido: nome via PATCH /auth/me, troca de senha e lista GET /devices.
    <!-- glpi: code="F2.S108.P2" plan_start="2026-11-07 16:00" plan_end="2026-11-07 18:00" real_start="2026-11-04 07:00" real_end="2026-11-04 07:00" -->

  - [x] **F2.S108.P3** Historico
    Criterio: `GET /panic-events` lista os eventos do titular, com status e data.
    Cumprido: `/pwa/historico` lista eventos do titular.
    <!-- glpi: code="F2.S108.P3" plan_start="2026-11-10 09:00" plan_end="2026-11-10 11:00" real_start="2026-11-04 07:00" real_end="2026-11-04 07:00" -->

  - [x] **F2.S108.P4** Detalhe do chamado
    Criterio: `GET /panic-events/:id` e `GET /panic-events/:id/notification-status` numa tela de detalhe, no espirito de `history/[id]` do APK.
    Cumprido: `/pwa/historico/:id` com evento + status dos contatos.
    <!-- glpi: code="F2.S108.P4" plan_start="2026-11-10 11:00" plan_end="2026-11-10 13:00" real_start="2026-11-04 07:00" real_end="2026-11-04 07:00" -->

### F2.S109 — Sala, modo saude e chat SAMU

- [x] **F2.S109** Sala, modo saude e chat SAMU
  So o que o APK ja chama. Se o JWT do portal receber 403, a tarefa registra o gap e nao inventa rota nem regra.
  Aceite: titular HEALTH ve o rotulo de saude; sala abre quando ` /panic-events/rooms ` responder; SAMU ausente nao quebra a home.
  <!-- glpi: code="F2.S109" plan_start="2026-11-10 14:00" plan_end="2026-11-11 16:00" real_start="2026-11-04 11:39" real_end="2026-11-04 11:55" -->

  - [x] **F2.S109.P1** Modo saude
    Criterio: se `user.service` ja for `HEALTH` ou `BOTH`, o botao e o `eventType` seguem o APK (`HEALTH`). Perfil so PANIC permanece PANIC. Sem perfil de risco novo.
    Cumprido: `resolvePwaAlertKind` + labels na home; `eventType`/`triggerMode` HEALTH (camuflagem continua CAMOUFLAGE).
    <!-- glpi: code="F2.S109.P1" plan_start="2026-11-10 14:00" plan_end="2026-11-10 16:00" real_start="2026-11-04 11:47" real_end="2026-11-04 11:55" -->

  - [x] **F2.S109.P2** Salas
    Criterio: aba ou entrada Chat lista `GET /panic-events/rooms` e abre com `POST /panic-events/:id/room/open`. 403 vira texto “indisponivel nesta versao web”, sem endpoint novo.
    Cumprido: aba Chat + abrir sala; tambem embutido em Alertas recebidos e home do titular (pedido PO 04/11).
    <!-- glpi: code="F2.S109.P2" plan_start="2026-11-10 16:00" plan_end="2026-11-10 18:00" real_start="2026-11-04 11:39" real_end="2026-11-04 11:50" -->

  - [x] **F2.S109.P3** Mensagens da sala
    Criterio: `GET/POST /panic-events/:id/room` para o mural. Par privado (`/room/pair`) so se o GET do par responder. Reusar o componente web de sala se ele ja falar com essa API.
    Cumprido: reuso de `EventRoomPanel` (mural + par) na PWA.
    <!-- glpi: code="F2.S109.P3" plan_start="2026-11-11 09:00" plan_end="2026-11-11 12:00" real_start="2026-11-04 11:39" real_end="2026-11-04 11:50" -->

  - [x] **F2.S109.P4** Chat SAMU
    Criterio: a aba Chat mostra o intercambio SAMU apenas quando a capability que o APK consulta ja vier no JWT. Sem capability, a aba fica na sala do socorro e o bloco SAMU nao aparece.
    Cumprido: `useSamuCapabilities` + `SamuCruActions` fail-closed; sem feature, so sala do socorro + aviso.
    <!-- glpi: code="F2.S109.P4" plan_start="2026-11-11 13:00" plan_end="2026-11-11 16:00" real_start="2026-11-04 11:48" real_end="2026-11-04 11:55" -->

### F2.S110 — Modo cuidador no browser

- [ ] **F2.S110** Modo cuidador no browser
  Espelha as abas de `apps/mobile/app/(caregiver)/` quando o login ja entra nesse modo no APK. Estacao movel fica de fora.
  Aceite: cuidador ve as abas proprias; titular comum nao ve esse conjunto.
    <!-- glpi: code="F2.S110" plan_start="2026-11-11 11:30" plan_end="2026-11-13 08:00" -->

  - [ ] **F2.S110.P1** Troca de conjunto de abas
    Criterio: a mesma condicao que o APK usa para abrir `(caregiver)` escolhe a barra da PWA. Sem condicao nova.
    <!-- glpi: code="F2.S110.P1" plan_start="2026-11-11 11:30" plan_end="2026-11-11 15:30" -->

  - [ ] **F2.S110.P2** Titulares e alertas
    Criterio: telas de titulares e alertas chamam os mesmos paths de `caregivers` no `apps/mobile/lib/api.ts`. 403 registra gap e esconde a acao.
    <!-- glpi: code="F2.S110.P2" plan_start="2026-11-11 15:30" plan_end="2026-11-12 09:30" -->

  - [ ] **F2.S110.P3** Agenda e chat
    Criterio: agenda e chat do cuidador so com os endpoints que o APK ja usa. Se faltar permissao no JWT web, a tela explica e nao cria API.
    <!-- glpi: code="F2.S110.P3" plan_start="2026-11-12 09:30" plan_end="2026-11-12 12:30" -->

  - [ ] **F2.S110.P4** Aviso do que fica no APK
    Criterio: Configuracoes (ou o banner ja existente) diz, em uma frase, que alarme com app fechado, bolha, overlay e protecao do fabricante existem somente no APK. Sem prometer paridade.
    <!-- glpi: code="F2.S110.P4" plan_start="2026-11-12 13:00" plan_end="2026-11-13 08:00" -->

### F4.S1 — Homologacao

- [ ] **F4.S1** Homologacao e aceite PO
  Prova em aparelhos reais e decisao de liberar em producao-teste. Roda depois de **F2.S110**.
  Aceite: checklist do anexo Passou, incluindo a secao 6 (paridade visual); manuais atualizados; go/no-go registrado na sessao.
  <!-- glpi-legacy: was="S5" -->
    <!-- glpi: code="F4.S1" plan_start="2026-11-13 08:00" plan_end="2026-11-16 09:00" -->

  - [ ] **F4.S1.P1** Checklist triplo
    Criterio: iPhone PWA (essencial em foreground + barra e contraste); Android PWA smoke; Android APK inalterado (regressao download). Itens visuais: secao 6 do anexo de matriz.
    Parcial em 28/10/2026: convite sem link do portal; alarme no celular de quem disparou; instalacao desktop/tablet opaca; iPhone recebe SMS e registra o pedido, sem sirene e sem aviso com a PWA em segundo plano. Reparos e par VAPID prontos no codigo, aguardando rebuild. Congelamento de botoes do APK (pior com icone flutuante) e anterior a PWA e fica fora deste rebuild.
    <!-- glpi-legacy: was="S5.P1" -->
    <!-- glpi: code="F4.S1.P1" plan_start="2026-11-13 08:00" plan_end="2026-11-13 12:00" -->

  - [ ] **F4.S1.P2** Manuais + go/no-go
    Criterio: item “versao iOS” nos manuais aponta PWA paliativa, com o que a extensao **F2.S105–F2.S110** cobriu e o que continua so no APK. PO assina liberacao ou lista gaps.
    <!-- glpi-legacy: was="S5.P2" -->
    <!-- glpi: code="F4.S1.P2" plan_start="2026-11-13 12:00" plan_end="2026-11-16 09:00" -->

### F2.S111 — Modo camuflado PWA + visibilidade (RN-043/044)

- [x] **F2.S111** Modo camuflado PWA
  Criterio: titular camufla UI na PWA; evento `CAMOUFLAGE`; contatos/cuidadores/ops veem selo; titular nunca recebe alarme proprio.
  <!-- glpi: code="F2.S111" plan_start="2026-11-04 08:22" plan_end="2026-11-04 08:35" real_start="2026-11-04 08:22" real_end="2026-11-04 08:35" -->

  - [x] **F2.S111.P1** Regras + canais
    Criterio: RN-043/044 no dominio; SMS/Web Push/Expo/voz/escalonamento avisam camuflagem aos respondentes.
    <!-- glpi: code="F2.S111.P1" plan_start="2026-11-04 08:22" plan_end="2026-11-04 08:28" real_start="2026-11-04 08:22" real_end="2026-11-04 08:28" -->

  - [x] **F2.S111.P2** PWA camuflada
    Criterio: toggle em Configuracoes; home disfarçada; `createPanicEvent` com `CAMOUFLAGE`.
    <!-- glpi: code="F2.S111.P2" plan_start="2026-11-04 08:28" plan_end="2026-11-04 08:28" real_start="2026-11-04 08:28" real_end="2026-11-04 08:28" -->

  - [x] **F2.S111.P3** Superficies + ship
    Criterio: badge received PWA/APK + painel live; commit/push; Docker no servidor; APK rebuild se UI mobile mudou.
    <!-- glpi: code="F2.S111.P3" plan_start="2026-11-04 08:28" plan_end="2026-11-04 08:35" real_start="2026-11-04 08:28" real_end="2026-11-04 08:35" -->

**Hotfix (04/11/2026 09:29):** titulo da janela/manifest so `VitaGuard`; em modo camuflado `document.title` + marca do header = `Calorias Facil` (sem expor Botao do Panico / Safe Vida).

## Proximo passo

1. **F2.S110.P1** — modo cuidador no browser (troca de abas).
2. **PEND-20261104-001** — Mostrar no mapa em Alertas recebidos.
3. Homologacao **F4.S1.P1** so depois de **F2.S110**. Espelhar RN-044 no samu-operacional sob pedido.

## Integracao GLPI

Homologacao (`--homolog` / ticket 5621): retro-scan do plano → validate → apply sob pedido; followup ao fechar cada S.
