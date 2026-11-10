---
id: RN-001
tipo: regra_negocio
titulo: "Fail-closed com o SAMU"
codigo: F1.S90.P1
status: aprovado
versao: 1.0.0
data: 2026-11-10
autor: Ricardo
classificacao: interno
---
# Fail-closed com o SAMU

## Enunciado

Fail-closed com o SAMU: sem flag mestre / sem resposta de capabilities, a UI Bot_Pan **esconde** SOS, chat e `tel:192`.

## Fonte

`docs/01_requisitos/Regras_de_negocio_botao_do_panico.md` — **RN-BP-02**. Também refletido em `RESUMO_EXECUTIVO.md` e `ARQUITETURA.md`.

## Exceções

Nenhuma conhecida. Integração CRU detalhada permanece `RN-INT-*` no repositório `samu-operacional`.
