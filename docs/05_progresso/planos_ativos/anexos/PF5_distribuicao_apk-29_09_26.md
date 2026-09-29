# Anexo PF5 — Distribuição do APK para todos os perfis

> Fase **PF5** · Plano: [`../correcao_perfis_contato_cuidador-29_09_26-16_47.md`](../correcao_perfis_contato_cuidador-29_09_26-16_47.md) · Módulo: [`../../../02-arquitetura/backend/MODULO_APP_RELEASES.md`](../../../02-arquitetura/backend/MODULO_APP_RELEASES.md)

## Princípio

O APK é assinado e igual para todos; não é segredo. Exigir login para baixar só cria o impasse «preciso do app para ter senha, preciso da senha para baixar o app». A proteção fica na **conta** (PF4), não no binário.

## Canais

| Ordem | Canal | Quando |
|-------|-------|--------|
| 1 | **Google Play** (AAB via skill `deploy-mobile`) | Assim que a ficha estiver publicada; atualização automática, sem «fontes desconhecidas» |
| 2 | **Página pública `/app`** | Sempre; APK `ALL` mais recente + SHA256 + QR code + passo a passo |
| 3 | **Portal logado `/portal/app`** | Mantido para releases restritas (`targetAudience` diferente de `ALL`) e versões anteriores |

## Backend (PF5.P1)

- `GET /app-releases/public/latest/download?platform=ANDROID&variant=vitaguard` sem autenticação.
- Filtro: `artifactKind='DISTRIBUTABLE'`, `published=true`, `format='APK'`, `targetAudience='ALL'`.
- `@Throttle` (ex.: 20/min por IP); cabeçalhos `Content-Disposition`, `X-Checksum-SHA256`.
- `matchesAudience`: `USER` → `role === 'TITULAR'`, `CONTACT` → `role === 'CONTATO'` ou vínculo ativo; remover heurística `registrationSource`.
- `GET /app-releases/latest` (já público) ganha `minSupportedBuild` para o gate PF6.P1 e o aviso de atualização obrigatória no APK.

## Web (PF5.P2 / PF5.P3)

- `/app`: pública, sem layout do portal; botões «Google Play» (se configurado `PLAY_STORE_URL`) e «Baixar APK»; QR code do próprio `/app`; instruções de instalação (reaproveitar o `<details>` de `app-download-page.tsx`).
- `/convite/:token`: valida o token por `GET /contacts/invites/preview/:token` (devolve só nome mascarado do titular e validade); mostra `/app` embutido + botão «Abrir no app» (`vitaguard://convite/<token>`; fallback: copiar código).
- Ajustar textos do SMS/e-mail de aprovação (PEND-20260925-009) e do convite para apontar para `/app`.

## APK

- Intent filter / Expo linking para `vitaguard://convite/*` e `https://<host>/convite/*` (App Links opcional).
- Tela «Convites» (PF4.P3) acessível também pelo login: «Tenho um convite».

## Custo

Nenhuma API paga. Download servido pelo próprio backend/proxy; SMS só no envio do convite (uma mensagem por ação do titular).
