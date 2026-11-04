# Anexo — Matriz PWA paliativo, roteamento e aceitacao

> Anexo do plano `pwa_paliativo_pre_ios-28_10_26-11_21.md` (Linha 9).
> **Status F1.S2.P1:** `CONGELADO` em 28/10/2026 11:45 (America/Sao_Paulo).
> Alterar a tabela da secao 1 so com nota de revisao + aceite PO. A tabela abaixo **nao** foi reaberta.
> **Revisao 03/11/2026 14:59 (PO):** extensao **F2.S105–F2.S110** (casca visual e funcoes que o browser ja alcanca). Detalhe em [`PWA_paridade_visual_apk-03_11_26.md`](./PWA_paridade_visual_apk-03_11_26.md). Homologacao **F4.S1** passou para 13/11/2026, depois dessa extensao.

## 1. Matriz de capacidades (MVP) — congelada

| Capacidade | Android APK | iOS PWA | Desktop / incomum PWA |
|------------|-------------|---------|------------------------|
| Cadastro / login / termos (portal) | Sim (via portal) | Sim | Sim |
| Instalar / atalho | APK sideload | Adicionar a Tela de Inicio | Atalho browser (opcional) |
| Disparo PANIC (foreground) | Sim | Sim (aba/PWA aberta) | Sim (aba aberta) |
| Encerrar evento (titular) | Sim | Sim | Sim |
| Contato: ver alerta + acknowledge | Sim | Sim (se PWA aberta / push ok) | Sim se aberto |
| Convite / aceite contato | Sim | Sim (MVP F2.S102.P4) | Sim |
| GPS no disparo | Sim + background tasks | Best-effort (permissao + foreground) | Best-effort |
| Audio ~30 s | Sim | Best-effort (`getUserMedia`) | Best-effort |
| Push acordando aparelho | Expo/FCM + OEM | Web Push **parcial** (PWA instalada) | Fraco / n/a |
| FSI / overlay / bolha / OEM | **Sim (so APK)** | **Nao** | **Nao** |
| Camuflagem de launcher | Sim | Nao (cosmetico web no maximo) | Nao |
| Chat/sala / cuidador / estacao | Fora MVP PWA | Fora | Fora |

**Regra de ouro:** falha de permissão na PWA **não** deve impedir o disparo do titular (mesmo espirito do APK).

## 2. Roteamento na instalacao (`/portal/app`)

### Deteccao (congelada F1.S2.P3)

| Sinal | Destino default |
|-------|-----------------|
| Override `localStorage` `installTargetOverride` = `apk`\|`pwa` | Vence a heuristica |
| UA / Client Hints indica Android | **APK** (UI atual de download) |
| iPhone / iPod | **PWA** |
| iPad (incluindo Macintosh + `maxTouchPoints` > 1) | **PWA** |
| Outro / desktop / desconhecido | **PWA** + aviso “Se for Android, baixe o APK” |

Codigo: `apps/web/src/lib/install-target.ts` (`detectInstallTarget`).  
Teste automatico: `npm run test:install-target` em `apps/web`.

### Override obrigatorio (UI em F2.S103)

- Botao/link **Baixar APK (Android)** sempre visivel (ou no `<details>` em iOS).
- Botao/link **Usar no navegador / Abrir PWA** sempre visivel no Android (smoke / preferencia).
- Preferencia opcional em `localStorage` (`installTargetOverride`) — chave `INSTALL_TARGET_OVERRIDE_KEY`.

### Copy de ciencia (congelado F1.S2.P2 — UI)

Fonte: `docs/01_requisitos/GAP_PWA_CLIENTE_WEB.md`. Ajuste fino de tom so em F4.S1.P2 (manuais).

> No iPhone e em outros aparelhos sem o aplicativo Android, você usa a versão web (PWA). Ela permite pedir socorro e responder alertas com o navegador aberto ou com o atalho na tela inicial. Recursos de proteção avançada (alarme com o app fechado, configurações do fabricante) existem **somente no aplicativo Android (APK)**.

## 3. Checklist de homologacao (F4.S1.P1)

| # | Cenario | Criterio Passou |
|---|---------|-----------------|
| 1 | Portal com UA Android | Mostra download APK; override PWA disponivel |
| 2 | Portal com UA iPhone | Mostra CTA PWA + ciencia; APK ainda acessivel |
| 3 | iPhone: instalar atalho Safari | Abre PWA em modo standalone (ou documenta limitacao) |
| 4 | Titular PWA dispara (rede ok) | Evento criado no backend; painel/logs veem o evento |
| 5 | Contato PWA reconhece | Acknowledge registrado |
| 6 | Titular PWA encerra | Evento fechado |
| 7 | GPS/mic negados | Disparo ainda ocorre; aviso exibido |
| 8 | Android APK regressao | Download + login APK intactos apos mudanca do portal |
| 9 | Android PWA smoke | Login + disparo ou ack em Chrome (nao precisa OEM) |

## 4. Fora do aceite desta linha

- Prova OEM / app morto / FSI
- Paridade Web Push = FCM
- Publicacao App Store
- Demo Linha 8 (painel na plateia) via PWA

## 5. Backlog pos-MVP (nao checkbox desta linha)

- IPA Expo / App Store como vertente iOS **nativa** (substitui ou coexiste com PWA)
- Web Push + VAPID no backend com modelo de token separado do Expo
- Feature flag `PWA_ESSENTIAL_ENABLED` no admin
- Telemetria de quantos usuarios iOS vs Android no portal

## 6. Revisao 03/11/2026 — itens a mais no checklist F4.S1.P1

A secao 3 (nove itens do MVP) continua valida. Depois de **F2.S110**, o mesmo aceite inclui:

| # | Cenario | Criterio Passou |
|---|---------|-----------------|
| 10 | Home PWA, link ja visitado | Texto do tema, legivel; sem azul/roxo padrao do navegador |
| 11 | Barra inferior | Rotulos do APK em branco sobre `#005BBB`; aba some se o perfil nao tiver o papel |
| 12 | Disparo | Contagem de 3 s cancela sem criar evento; negar GPS/mic ainda dispara |
| 13 | Admin `/admin` | Tema escuro do painel intacto |

Itens 10–13 nao prometem alarme com app fechado nem bolha. Isso segue na secao 4.
