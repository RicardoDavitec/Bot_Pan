---
name: backup
description: "Use para criar copia de seguranca, snapshot ou backup do Bot_Pan antes de mudancas relevantes."
argument-hint: "Informe o escopo do backup e o motivo."
---

# Skill: backup

Cria backup organizado do projeto Bot_Pan antes de mudancas grandes ou em momentos de risco.

## Contexto do Bot_Pan
- A base do projeto inclui apps, docs e configuracoes de workspace
- Backups devem preservar a estrutura criada e os documentos principais
- Sempre priorizar rastreabilidade e facilidade de restauracao

## Modo eficiente
- Fazer no maximo 2 perguntas: escopo e destino do backup
- Nao usar comandos destrutivos
- Reportar resultado curto com local do backup e status

## Fluxo minimo obrigatorio
1. Definir o escopo do backup.
2. Gerar copia para area de backup do projeto ou local definido.
3. Registrar o conteudo protegido: raiz, apps, docs e configuracoes.
4. Validar que a copia existe e esta consistente.
5. Sugerir commit no padrao conventional + emoji + PT-BR + data/hora se o backup incluir alteracao versionada.

## Regras essenciais
- Nao sobrescrever backups anteriores sem confirmacao.
- Nao usar backup como substituto de commit.
- Preferir nomes com data e contexto.

## Saida padrao esperada
- Resultado objetivo da acao
- Estado atual do plano/checklist
- Proximo item do plano
- Ideias extras apenas se nao desviarem do fluxo principal

## Ordem fixa de saida
1. Resultado objetivo
2. Estado do plano/checklist
3. Proximo passo
4. Extras opcionais alinhados ao plano
