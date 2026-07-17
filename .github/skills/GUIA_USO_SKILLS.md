# Guia de uso dos skills — Bot_Pan

## Mapa rápido
- `build-mobile`: gerar APK release no WSL e comando `adb install` para PowerShell Windows.
- `empacotar-apk`: alias de `build-mobile` para empacotamento de APK.
- `commit`: mensagem de commit com gitmoji, conventional commits, PT-BR sem acento e timestamp.
- `documentar`: progresso, plano, guia, decisão e documentação operacional.
- `registrar-tentativa`: erro, falha, tentativa de build, deploy ou configuração.
- `revisar-docs`: auditoria de estrutura, nomes e links em `docs/`.
- `encerrar-sessao`: resumo do dia e fechamento de trabalho.
- `backup`: cópia de segurança antes de mudanças relevantes.
- `glpi-followup`: ITILFollowup no chamado GLPI do projeto (CLI `tools/glpi/glpi`).

CLI GLPI: `tools/glpi/README.md` · hierarquia: `.glpi/hierarchy.yaml` · docs: `docs/00-GLPI/`.

## Frases recomendadas
- Build mobile / APK: "gere o apk release e me passe o comando adb para o powershell"
- Commit: "faça commit e push seguindo o padrao corporativo"
- Documentar: "documente o plano da semana"
- Registrar tentativa: "registre essa falha de build"
- Revisar docs: "audite a documentação do projeto"
- Encerrar sessão: "encerre a sessão de hoje"
- Backup: "faça backup do projeto"
- GLPI: "envie follow-up no GLPI com o resumo da sessao"

## Regras
- Use o skill que mais combina com o objetivo principal.
- Em pedidos compostos, siga a ordem do pedido do usuário.
- Prefira respostas curtas e objetivas.
