---
id: REQ-002
tipo: requisito
titulo: "Integracao SAMU fail-closed"
codigo: F1.S90.P1
status: rascunho
versao: 0.1.0
data: 2026-11-10
autor: Ricardo
classificacao: interno
---
# Integracao SAMU fail-closed

## Descrição

A integração com o SAMU Operacional deve usar stacks independentes e comunicação M2M + flags de capacidade; na ausência de flag mestre ou de resposta de capabilities, a UI Bot_Pan deve **esconder** SOS, chat e `tel:192` (fail-closed). Consulta SIGS somente via API SAMU.

## Critérios de aceite

- [ ] Dois Postgres / Auth / APK independentes (RN-BP-01)
- [ ] Sem flag/capabilities → UI sem SOS/chat/`tel:192` (RN-BP-02)
- [ ] Sem webhook genérico; tokens `client_credentials` nos dois sentidos
- [ ] Bot_Pan não escreve no SIGS
- [ ] Demo mural SAMU ainda depende de pendência operacional (**PEND-20260923-002**)

## Rastreabilidade

- Regras: RN-BP-01, RN-BP-02; espelho CRU `RN-INT-*` no samu-operacional
- RN padrão 12: RN-001
- Fonte: `Regras_de_negocio_botao_do_panico.md`, `RESUMO_EXECUTIVO.md`, `ARQUITETURA.md`
