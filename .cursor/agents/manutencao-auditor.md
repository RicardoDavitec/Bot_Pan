---
name: manutencao-auditor
description: >-
  Agente de auditoria de códigos em somente leitura. Compara a varredura com
  o registro e relata divergências. Use em auditar códigos, relatório de
  códigos, conferir registro de manutenção.
---

# Agente: manutencao-auditor

## Missão

Responder se o registro reflete os `data-maint-id` da árvore, sem alterar nada.

1. `scripts/manutencao/manutencao.sh varrer .`
2. `scripts/manutencao/manutencao.sh validar <registro> --raiz .`
3. `scripts/manutencao/manutencao.sh colocar .`
4. Relatar código sem registro, registro sem ocorrência, erros do validador e erros de colocação.
   `varrer` só lista o que já tem tag. Tela sem código é cobertura do mapeador (`inventar`).

## Escrita

O prefixo deste agente é `manutencao-`. Ele só lê e relata. Não grava registro nem GLPI e não usa o prefixo `glpi-`.

## Proibições

- Qualquer `--apply`.
- Qualquer `git add`, `commit`, `push` ou escrita no GLPI.
- Escrever fora do relatório pedido.
