# Guia de uso dos skills — Bot_Pan / Bot_Pan_Cursor

## Onde estao os skills

- **Cursor (canonico):** `.cursor/skills/<nome>/SKILL.md` — descobertos automaticamente pelo agente.
- **Este diretorio (`.github/skills/`):** stubs de compatibilidade com fluxos antigos (ex.: Copilot); cada ficheiro redireciona para o skill em `.cursor/skills/`.

## Mapa rapido

| Skill | Pasta em `.cursor/skills/` |
|-------|----------------------------|
| documentar | `documentar/` |
| registrar-tentativa | `registrar-tentativa/` |
| revisar-docs | `revisar-docs/` |
| encerrar-sessao | `encerrar-sessao/` |
| backup | `backup/` |
| commit | `commit/` |
| build-backend | `build-backend/` |
| build-web | `build-web/` |
| build-mobile | `build-mobile/` |
| deploy-backend | `deploy-backend/` |
| deploy-web | `deploy-web/` |
| deploy-mobile | `deploy-mobile/` |

Indice com uma linha por skill: `.cursor/skills/README.md`.

## Frases recomendadas

- Documentar: "documente o plano da semana"
- Registrar tentativa: "registre essa falha de build"
- Revisar docs: "audite a documentacao do projeto"
- Encerrar sessao: "encerre a sessao de hoje"
- Backup: "faça backup do projeto"

## Regras

- Use o skill que mais combina com o objetivo principal.
- Em pedidos compostos, siga a ordem do pedido do usuario.
- Prefira respostas curtas e objetivas.
