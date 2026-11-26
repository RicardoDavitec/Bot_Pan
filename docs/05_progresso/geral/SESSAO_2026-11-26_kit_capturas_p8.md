# Sessao 2026-11-26 — kit de capturas F1.S1.P8

Tarde. A manha desta data esta em [`SESSAO_2026-11-26_aceite_linha11.md`](SESSAO_2026-11-26_aceite_linha11.md).

## Sumario

F1.S1.P8 ficou `[x]` as 13:40. O PO aceitou as capturas ao vivo (Edge e adb no Poco F5, aplicativo 2.30) no lugar do Playwright. O nivel gravado voltou a N4 as 13:34. O HTML e as figuras foram publicados para o frontend e enviados aos remotos (`bd11bc6`).

## Commits desta tarde

- `1dd3af9` kit de capturas aceito
- `ced85c7` HTML em `apps/web/public/manuais` e figuras em `apps/web/public/capturas`
- `84b0630` versao 2.30 (70) no registro do aplicativo
- `bd11bc6` texto do implemente-continuo no AGENTS

GitHub e Gitness em `bd11bc6`.

## Problemas

- Recarregar a PWA do Poco abriu a tela de login. O voltar do Chrome devolveu a sessao. A tecla voltar do Android nao foi usada.
- Trazer o Chrome para a frente encontrou a tela bloqueada. O PO desbloqueou.
- axe, pa11y e veraPDF nao estao instalados nesta estacao.

## Decisoes

- Aceite do PO as 13:40: o kit ao vivo cumpre o P8. Playwright nao e dependencia do repositorio.
- O aplicativo Android e a figura principal de quem usa o celular. A PWA fica no paragrafo do navegador e do iPhone, e quando a tela e outra (no N1 e no N2 a aba da PWA se chama Panico e a do aplicativo continua Saude). A troca de ordem nos guias nao foi feita nesta sessao.
- Nivel devolvido a N4 — Integrado SAMU (chat, saude, SAMU e portal completo ligados).

## Proximas acoes

- F1.S1.P10 aberto: leitura dos manuais por pelo menos uma pessoa de cada perfil, alem de axe/pa11y, veraPDF e revisao de privacidade. F1.S1 permanece `[~]`.
- No servidor, se o frontend ainda nao foi reconstruido depois de `bd11bc6`: `git pull origin main` e `docker compose up -d --build frontend`.
