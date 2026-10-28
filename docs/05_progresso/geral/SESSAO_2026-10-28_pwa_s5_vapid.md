# Sessao 2026-10-28 — PWA S5 parcial, VAPID e reparos

## Sumario executivo

**S5.P1** ficou parcial. O codigo desta sessao deixa backend e frontend prontos para rebuild. O checklist continua aberto ate o reteste. O `.env` com o par VAPID nao entra no Git. Scripts locais em `pmf/` tambem ficam de fora.

## Problemas

- Convite por SMS sem link direto do portal e sem frisar o Safari.
- O celular de quem disparou tambem tocava o alarme (pior no modo camuflado).
- Instalacao da PWA no computador e no tablet nao estava explicita.
- No iPhone o SMS chega e a PWA registra o pedido, mas nao ha sirene nem aviso com o atalho em segundo plano.
- APK: botoes e campos congelam de vez em quando, pior com o icone flutuante. Problema anterior a PWA. Nao entra neste rebuild.

## Decisoes

- Par VAPID no `.env` do servidor (nao vai para o Git). Build do frontend recebe a chave publica. Backend recebe o par e o subject.
- Tabela `WebPushSubscription`, separada do token Expo. `POST /web-push/subscriptions` grava a inscricao.
- Disparo de panico envia Web Push aos contatos, alem do Expo e do SMS.
- Quem disparou e o titular do evento nao entram nesse envio. O mesmo token Expo deixa de ficar preso na conta anterior.
- Convite SMS (conta nova e conta existente) inclui `https://panico.franca.sp.gov.br/portal/app` e a palavra SAFARI.
- Guia de instalar no iPhone/iPad, no Android (PWA) e no computador/tablet, com botao de instalar quando o navegador oferece.
- Com a PWA aberta, toca um alarme ate 45 s. Com o atalho fechado, o iPhone so consegue mostrar a notificacao do sistema. Sirene continua no APK.

## Rebuild neste servidor

```text
cd /home/ricardodavid/deploys/Bot_Pan
npx prisma migrate deploy --schema=apps/backend/prisma/schema.prisma
docker compose up -d --build backend frontend
```

Depois do rebuild: no aparelho do contato, abrir a PWA, tocar em ativar notificacoes, e disparar um alerta de outra conta. O celular de quem disparou nao deve tocar sirene.

## Commits da sessao

- `feat(web): ligar vapid e reparos do teste pwa` (este fechamento). Commits anteriores do dia fecharam S0–S4.

## Proximas acoes

Repetir **S5.P1**. O congelamento do APK fica para um ciclo do aplicativo.
