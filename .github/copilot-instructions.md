# Instruções de uso de skills no workspace Bot_Pan

- Conteúdo canónico dos skills: pastas em **`.cursor/skills/<nome>/SKILL.md`** (ver `.cursor/skills/README.md`). Em `.github/skills/` há apenas redirecionamentos.
- Sempre que a solicitação envolver documentação, use primeiro o skill `documentar`.
- Sempre que a solicitação envolver backup, use primeiro o skill `backup`.
- Sempre que a solicitação envolver erro, tentativa, falha, build, deploy ou configuração técnica, use primeiro o skill adequado: `registrar-tentativa`, `build-backend`, `build-web`, `build-mobile`, `deploy-backend`, `deploy-web` ou `deploy-mobile`.
- Sempre que a solicitação envolver encerramento de sessão ou resumo do dia, use primeiro o skill `encerrar-sessao`.
- Sempre que a solicitação envolver auditoria de documentação ou revisão de links/estrutura, use primeiro o skill `revisar-docs`.
- Em pedidos combinados, execute os skills na ordem solicitada pelo usuário.
- Não usar `--force` em tarefas de documentação ou backup sem autorização explícita.
- Seguir o padrão de commit rígido definido em `AGENTS.md`, com conventional commits, git emoji, PT-BR e data/hora.
