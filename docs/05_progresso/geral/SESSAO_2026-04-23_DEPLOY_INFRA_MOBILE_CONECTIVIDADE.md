# SESSAO 2026-04-23 - Deploy, infra e conectividade mobile

## Sumario executivo
- Realinhamento operacional consolidado para Bot_Pan:
  - backend em `3690`
  - frontend em `3691`
  - postgres em `5532->5432`
- Porta e banco corretos para DBeaver confirmados e documentados.
- Documentacao de infra atualizada e publicada no remoto.
- Erro "Sem conexao" do app mobile isolado como problema de rota/TLS no caminho de rede do dispositivo ate `api-panico.franca.sp.gov.br`.

## Commits do dia
- `4297112` - `🔧 chore(infra): registrar portas validadas do Bot_Pan_23_04_26-15_09`

## Problemas encontrados
1. DBeaver tentando porta/servico incorreto no servidor (confusao entre `5532` e `5535`).
2. App mobile com mensagem "Sem conexao" mesmo com backend e banco saudaveis.
3. Acesso ao dominio da API variando por origem de rede, com falha SSL no dispositivo (`ERR_SSL_PROTOCOL_ERROR`).

## Decisoes tomadas
1. Congelar oficialmente `5532` como porta do Postgres do Bot_Pan no host.
2. Registrar que `5535` pertence a outro stack e nao deve ser usado neste projeto.
3. Manter endpoint mobile em `https://api-panico.franca.sp.gov.br` e tratar o incidente como tema de borda/rede (DNS/TLS/roteamento), nao de backend/app.

## Estado do plano/checklist
- Validacao de backend, frontend e banco: concluida.
- Correcao de acesso DBeaver: concluida.
- Documentacao operacional das portas: concluida.
- Fechamento do erro mobile em campo: pendente de ajuste de rede/DNS/TLS para dispositivos.

## Proximas acoes (dia seguinte)
1. Validar resolucao DNS do dominio da API no dispositivo afetado e no caminho externo.
2. Confirmar cadeia de proxy/TLS na borda usada pelo celular.
3. Reexecutar teste no mobile abrindo `https://api-panico.franca.sp.gov.br/health` no navegador do aparelho antes do login no app.
4. Registrar evidencia final de correcao (prints/logs curtos) em docs de infra.

## Observacao
- Nao houve alteracao de runtime backend neste fechamento; apenas documentacao e consolidacao operacional.
