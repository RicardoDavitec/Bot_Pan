---
id: ADR-003
tipo: adr
titulo: "Niveis de abrangencia via matriz de capabilities"
codigo: F1.S110.P2
status: aprovado
versao: 1.0.0
data: 2026-11-18
autor: Ricardo
classificacao: interno
---
# ADR – Niveis de abrangencia via matriz de capabilities

## Contexto

O Bot_Pan concentra pânico, camuflagem, chat, saúde/SIGS/cuidador, painel Safe Vida e integração SAMU no mesmo monorepo. Prefeituras e organizações precisam de **curva de aprendizagem** e **RH gradual** sem fork de código, e no médio prazo múltiplos clientes (um stack por cliente agora; SaaS depois).

## Decisão

Adotar `coverageLevel` (1–4) na config da instalação (`AppSettings`) e uma **matriz canônica de capabilities** no backend. Clients (APK, PWA, painel) consomem o contrato de capabilities (fail-closed). Um único artefato mobile — **proibido** product flavor / APK por nível. Troca de nível só por `ADMIN_MASTER` com auditoria. N1 selecionável com aviso. Downgrade com graça (ciclos OPEN terminam; novos usos bloqueados). Chat interativo desde N2, conforme RNs atuais. Em camuflagem, chat do titular default off (**RN-003** / RN-045 / RN-BP-30). N4 ∩ fail-closed SAMU (**RN-001**).

## Alternativas consideradas

| Alternativa | Vantagens | Desvantagens |
|---|---|---|
| Presets que só ligam flags soltas | Rápido de prototipar | Drift; nível deixa de ser a verdade |
| Flavors/APK por nível | Isolamento de binário | Reinstalação; QA×4; contradiz upgrade por painel; PWA/painel ficam em outro modelo |
| Híbrido por usuário (teto + override cidadão) | Curva individual fina | Complexidade de suporte; fora do escopo inicial |

## Consequências

- Upgrade/downgrade institucional sem republicar APK
- Porta aberta para `tenantId` futuro sem mudar a matriz
- Exige varrer rotas/UI para respeitar capabilities
- RN-045 altera o seed/join do titular em eventos `CAMOUFLAGE`
