# Resumo executivo — Bot_Pan

Atualizado em **25/09/2026**. Substitui o texto do ciclo de 6 semanas (abril–maio/2026), que falava em HTML simples, Next.js futuro e redirecionamento de `/api/health` para `/login`.

## Situação atual

O Bot_Pan (Botão do Pânico / VitaGuard) está em operação de homologação no host `172.21.31.167`, isolado do SAMU Operacional (Postgres 5532, API 3690, web 3691). O painel é **React + Vite**. O app móvel é **Expo 54** (pacote `br.gov.sp.franca.vitaguard`).

A métrica **83,8% (31/37)** do checklist das 6 semanas é **histórica**. O trabalho corrente está em `docs/05_progresso/planos_ativos/`.

## O que o sistema faz hoje

- Alerta de pânico e pedido de socorro de saúde, com áudio no acionamento e rastro GPS (~30 s) enquanto o evento está aberto.
- Modo discreto / camuflagem no app; fila offline local (AsyncStorage) para o rastro.
- Painel de eventos ao vivo, salas de comunicação e políticas públicas (`/politicas/`).
- Integração com o SAMU por flags + M2M (importação TARM, SOS, chat, `tel:192`) — **não** webhook genérico. A demo ao vivo ainda depende do mural SAMU (**PEND-20260923-002**).
- OSRM para rastro/rota. Google Roads permanece desligado (incidente de custo 08/2026).

## Domínio e health

O backend local responde em `/health`. O estado do proxy público (`panico.franca.sp.gov.br`) **não** foi reconfirmado nesta data. Se `/api/health` ainda redirecionar para login, é ajuste de Nginx no servidor — não do resumo antigo.

## Próximos focos

1. Fechar o mural/importação SAMU (**PEND-20260923-002**).
2. Higiene Git e RIPD (pendências 25/09).
3. Manter Roads desligado; billing GCP em **PEND-20260915-001** (SAMU).

## Observação

Este arquivo acompanha o estado de produção/homologação, não o cronograma de 6 semanas.
