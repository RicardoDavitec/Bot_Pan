# MaintenanceTag

Modelo para o projeto que consome o kit. Nenhuma tela deste repositorio inclui este trecho.

## Instalacao

1. Copie `maintenance-tag.css` para a folha de estilo do projeto.
2. Copie o checkbox para a tela de configuracao, uma vez. O estado tambem pode ligar a classe `exibir-codigos-manutencao` no `body`.
3. Em cada elemento visivel, use a classe `elemento`, o atributo `data-maint-id` com o codigo do registro, e um `span.maint-tag` com o mesmo codigo.
4. O codigo so aparece, na tela e na impressao, quando o checkbox esta marcado.

## Colocacao

O espaco antes do codigo e um caractere do CSS (`.maint-tag::before`). Nao grave esse espaco no HTML.

| Classe extra | Onde o codigo fica |
|---|---|
| nenhuma | Primeira linha do bloco, acima do texto. Em `fieldset`, o `span` vem logo depois do `legend`. |
| `bool-check` | Linha inteira acima do checkbox, sem cobrir o rotulo. |
| `ajuda-icone` | Ao lado do botao, sem cobrir o "?". |
| `elemento-painel` | Canto inferior esquerdo da area visivel. O `span` e o ultimo filho. A classe `elemento-painel-corpo` reserva a faixa de baixo. |
| `elemento-casca` | Canto inferior esquerdo da casca (menu, mapa, coluna, barra de abas). O `span` e o ultimo filho e a casca reserva a faixa de baixo. |

O codigo nao e desenhado por cima de caption, hint, botao ou celula. Bloco comum usa `position: static`. Painel e casca continuam no canto visivel.

O registro continua em `.glpi/manutencao/registro-codigos.json`. Este modelo nao grava o registro. A conferencia da marcacao e `scripts/manutencao/manutencao.sh colocar <pasta>`.

Para cobrir um projeto inteiro, rode `scripts/manutencao/manutencao.sh inventar .` antes de marcar tela a tela. `varrer` so lista o que ja tem `data-maint-id` ou `comCodigo`.
