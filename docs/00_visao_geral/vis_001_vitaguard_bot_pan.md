---
id: VIS-001
tipo: visao
titulo: "VitaGuard Bot_Pan — plataforma de emergencia em saude"
codigo: F1.S90.P1
status: rascunho
versao: 0.1.0
data: 2026-11-10
autor: Ricardo
classificacao: interno
---
# VitaGuard Bot_Pan — plataforma de emergencia em saude

## Objetivo

Proteger pessoas em risco (pânico / violência) e pacientes de alto risco em saúde: ao acionar o app, o sistema avisa contatos, registra localização e áudio, e permite monitoramento operacional em tempo real, com integração fail-closed ao SAMU Operacional.

## Escopo

**Dentro do escopo:**

- App mobile Android (Expo / pacote `br.gov.sp.franca.vitaguard`) e PWA paliativa (vertente iOS/browser)
- Backend NestJS + Prisma + PostgreSQL
- Painel web (Vite/React) com eventos ao vivo (SSE)
- Modos de produto PANIC e HEALTH; contatos, cuidador, operadores
- Rastro GPS; OSRM na gravação; sem Google Roads em loop
- Integração SAMU por flags + M2M (não webhook genérico)

**Fora do escopo (desta visão):**

- Escrever no SIGS ou no banco do SAMU a partir do Bot_Pan
- Religar Google Roads / APIs pagas de mapa em poll
- Substituir o RIPD protocolado (existe minuta técnica)

## Partes interessadas

| Papel | Nome ou área | Interesse |
|---|---|---|
| Titular | Usuário do app | Acionar alerta e ser localizado |
| Contato / cuidador | Rede de apoio | Receber alerta e acompanhar |
| Operador / master | Painel Bot_Pan | Cadastro, mural, estações |
| SAMU (TARM/regulador) | samu-operacional | Ocorrência CRU / SIGS |
| Controlador | Pref. Franca | Serviço público e LGPD |

## Contexto (C4 nível 1)

```mermaid
flowchart LR
  TIT["Titular / Contato\nAPK ou PWA"] --> API["Backend NestJS\nBot_Pan"]
  OP["Operador"] --> WEB["Painel web"]
  WEB --> API
  API --> PG["Postgres Bot_Pan"]
  API --> SAMU["SAMU Operacional\nM2M + flags"]
  SAMU --> SIGS["SIGS\nvia SAMU"]
  API --> OSRM["OSRM self-host"]
  API --> PUSH["Push / SMS"]
```

Fontes: `docs/RESUMO_EXECUTIVO.md` (25/09/2026), `docs/MAPA_DO_PROJETO.md`, `docs/DESCRICAO_FUNCIONAL_SISTEMA_2026-05-20.md`.
