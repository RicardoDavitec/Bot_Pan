# Anexo — Paridade visual e funcional da PWA com o APK

> Anexo da revisao PO 03/11/2026 14:59 no plano `pwa_paliativo_pre_ios-28_10_26-11_21.md` (Linha 9).
> Cobre **F2.S105–F2.S110**. Nao reabre a matriz MVP congelada em 28/10/2026.
> Nao cria regra de negocio: cada tela chama um path que o APK ja usa (`apps/mobile/lib/api.ts`). Se o JWT do portal receber 403, a tarefa registra o gap e para.

## 1. Por que a home atual destoa

A secao **Atalhos** em `apps/web/src/pages/pwa/pwa-home-page.tsx` e uma lista de `<Link>` sem cor. O card usa `--panel` (`#1e293b`). O navegador pinta link nao visitado de azul e visitado de roxo. O mesmo vale para o “Voltar” de recebidos, convites e instalar.

O APK nao tem essa lista. A navegacao e a barra inferior de `apps/mobile/app/(tabs)/_layout.tsx`: fundo `#005BBB`, rotulo branco. Tokens em `apps/mobile/lib/theme.ts`.

## 2. O que entra nesta extensao

| Sessao | Entrega | Referencia no APK | API ja existente |
|--------|---------|-------------------|------------------|
| F2.S105 | Contraste, tema claro so na shell, cabecalho azul, botao circular, barra inferior | `(tabs)/_layout.tsx`, `theme.ts`, botao em `(tabs)/index.tsx` | nenhuma |
| F2.S106 | Contagem 3 s, audio ~30 s, status de contatos, GPS com a aba visivel | `(tabs)/index.tsx` | `POST /panic-events`, `POST /panic-events/:id/audio`, `GET /panic-events/:id/notification-status`, `POST /panic-events/:id/sub-event` |
| F2.S107 | Contatos, convite na mesma aba, Apoio com selo, detalhe do alerta | `(tabs)/contacts.tsx`, `(tabs)/support.tsx`, `(tabs)/received` | `/contacts`, `/contacts/my-invites`, `/contacts/supporting`, `/panic-events/received/:id` |
| F2.S108 | Configuracoes, senha, dispositivos, historico | `(tabs)/profile.tsx`, `(tabs)/history` | `PATCH /auth/me`, `POST /auth/change-password`, `GET /devices`, `GET /panic-events`, `GET /panic-events/:id` |
| F2.S109 | Modo saude, sala, chat SAMU se a capability ja existir | `(tabs)/index.tsx`, `evento-sala.tsx`, `(tabs)/samu.tsx` | `eventType` HEALTH, `/panic-events/rooms`, `/panic-events/:id/room` |
| F2.S110 | Abas de cuidador, ou gap explicito | `app/(caregiver)/` | paths de `caregivers` em `api.ts` |

Barra da F2.S105.P4, nesta ordem, escondendo a aba que o perfil nao tem (mesmas funcoes do APK: `showsAlertHome`, `showsReceivedAlerts`, `showsSupportTab`):

| Rotulo | Rota nesta extensao |
|--------|---------------------|
| Saude | `/pwa` |
| Alerta | `/pwa/recebidos` |
| Chat | entra na F2.S109 (ate la a aba nao aparece) |
| Contatos | lista + convite (F2.S107) |
| Apoio | `/contacts/supporting` + convites recebidos |
| Configuracoes | conta, instalar, sair |

## 3. O que continua so no APK

- Alarme com o app fechado, tela cheia sobre outros apps, bolha flutuante, whitelist de bateria e Guia Xiaomi.
- Camuflagem do icone na gaveta do Android (PWA cobre so UI cosmética + `triggerMode=CAMOUFLAGE` + RN-044 aos respondentes; ver F2.S111).
- GPS com a tela apagada. O ciclo da F2.S106.P4 para quando a aba deixa de estar visivel.
- Push com a mesma forca do FCM. Web Push segue best-effort.
- Estacao movel em segundo plano.
- Google Roads, Directions ou Geocoding em intervalo. O rastro e ponto GPS cru.

## 4. Tema (nao vazar para o admin)

Aplicar so sob `.pwa-shell`. O painel `/admin` permanece no tema escuro atual.

| Token | Valor |
|-------|--------|
| Fundo | `#FFFFFF` |
| Primario / barra / cabecalho | `#005BBB` |
| Texto sobre primario | `#FFFFFF` |
| Texto | `#000000` |
| Card | `#f8f9fa` |
| Borda | `#e0e0e0` |
| Botao de panico | `#dc2626` |

Link e link visitado na shell usam a cor de texto do tema, nunca a cor padrao do navegador.
