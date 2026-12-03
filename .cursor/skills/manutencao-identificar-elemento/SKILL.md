---
name: manutencao-identificar-elemento
description: >-
  Atribui um código estável a um elemento visível e grava data-maint-id.
  Use em identificar elemento, atribuir código de manutenção, marcar painel,
  quadro, janela, modal, formulário ou componente.
---

# Skill: manutencao-identificar-elemento

## Fluxo

0. Se o pedido for **projeto inteiro**, rode `manutencao.sh inventar .` antes de marcar um elemento isolado. `varrer` não descobre tela sem tag.
1. Classifique o elemento: `p` painel, `q` quadro, `j` janela, `m` modal, `e` formulário, `c` componente. Skill, agente e script deste kit também usam `c`.
2. Monte o código na forma `^[pqjmec][a-z]{2,4}[0-9]{1,2}$`.
3. Confira no registro se o código já existe, inclusive entre aposentados. Se existir, escolha outro.
4. Painel de rota: `comCodigo` no router. Janela de config: `data-maint-id` no `ConfigWindow`. Demais: `data-maint-id` literal (o varrer não lê `data-maint-id={variavel}`).
5. A marcação segue `templates/MaintenanceTag`: classe `elemento`, `data-maint-id` e `span.maint-tag` com o mesmo código, sem espaço dentro do span.
6. No bloco comum, o span é o primeiro filho (logo depois do `legend`, no fieldset). Em `bool-check` e `ajuda-icone`, o span também é o primeiro filho. Em `elemento-painel` e `elemento-casca`, o span é o último filho.
7. Não posicione o código por cima do texto. O espaço antes do código fica no CSS do modelo.
8. Proponha a entrada no registro. Não grave o registro sem confirmação.

## Fronteira

Esta skill não substitui `convencao-codigos-glpi`. O código do elemento não é um código `F#.S#.P#`.
