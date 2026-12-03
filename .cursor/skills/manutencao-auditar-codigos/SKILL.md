---
name: manutencao-auditar-codigos
description: >-
  Audita códigos de elemento em somente leitura. Compara a varredura com o
  registro e aponta divergência. Use em auditar códigos, conferir registro,
  achar código duplicado ou caminho inexistente.
---

# Skill: manutencao-auditar-codigos

## Fluxo

1. Rode `scripts/manutencao/manutencao.sh varrer .`.
2. Rode `scripts/manutencao/manutencao.sh validar <registro> --raiz .`.
3. Rode `scripts/manutencao/manutencao.sh colocar .`.
4. Relacione código na interface sem registro, código no registro sem `data-maint-id`, erros do validador e erros de colocação (classe `elemento` ausente, span fora do lugar, espaço gravado no HTML).
   `varrer` só lista o que já tem tag. Tela sem código é cobertura do mapeador (`inventar`), não desta auditoria.
5. Entregue o relatório. Não altere arquivo, registro, Git nem GLPI.

## Proibições

- Qualquer `--apply`.
- Qualquer `git add`, `commit` ou `push`.
