# Anexo F2 — Refinamentos do APK (03/12/2026)

Plano: [refinamentos_apk_alerta_pessoas-03_12_26-12_15.md](../refinamentos_apk_alerta_pessoas-03_12_26-12_15.md).

## F2.S1 — Marca

O interruptor "Exibir codigo de identificacao para manutencao" ja existe em Configuracoes do APK. `CodigoAba` desenha o codigo da aba no canto inferior esquerdo.

Neste ciclo o fonte das sete abas fica literal (`data-maint-id` e `span.maint-tag`) dentro de `CodigoAba.tsx`. O Babel da app (`babel-span-mantem.js`) troca `span` por `Text` do React Native, porque o runtime do APK nao possui a tag HTML. A classe `elemento` fica no componente `Elemento`, que nao repassa `className` nem `data-maint-id` para a view nativa.

Codigos novos:

| Codigo | Onde |
|--------|------|
| qped1 | Caixa "Pedidos de ajuda p/ voce" |
| cativ1 | Checkbox de pedidos ativos |
| qenv1 | Caixa "Seus pedidos de ajuda" |
| cult1 | Campo "Mostrar ultimos pedidos" |
| qgua1 | Caixa "Contatos de Emergencia (Guardiaes)" |
| qtut1 | Caixa "Seus Tutelados" |
| qcuap1 | Caixa "Seus cuidadores" |

`pmobu1` permanece no registro: a rota `support` ainda existe e redireciona para Pessoas.

## F2.S2 — Alerta

| Antes | Depois |
|-------|--------|
| Alertas / De contatos que confiam em voce | Pedidos de ajuda p/ voce / De amigos sob sua guarda |
| Historico / Seus pedidos de socorro enviados | Seus pedidos de ajuda / Pedidos de socorro que voce enviou |

Checkbox desmarcado no inicio. Limite inicial 05.

## F2.S3 — Pessoas

A barra deixa de ter o botao Apoio. Pessoas abre tres caixas no mesmo recolhimento da janela Alerta.

| Caixa | Texto | Conteudo |
|-------|--------|----------|
| Contatos de Emergencia (Guardiaes) | Convide ate tres pessoas para seu apoio. | Lista, convite e limite de tres. Co-contatos, se a pessoa so for contato. |
| Seus Tutelados | Pessoas que voce apoia | Convites pendentes e vinculos aceitos do antigo Apoio. |
| Seus cuidadores | Contrate cuidadores pessoais | A mesma lista de pendentes, vinculados, chat, ligacao e remocao. |

A caixa de cuidadores so aparece para quem ja geria cuidadores e com a cobertura de saude ligada. A de tutelados segue a regra antiga da aba Apoio.

## F3 — Roteiro no aparelho

1. Configuracoes: ligar a identificacao de manutencao e ver o codigo da aba e o da caixa.
2. Alerta: conferir os dois titulos; marcar o checkbox e ver so pedidos nao encerrados; mudar o numero de pedidos enviados.
3. Pessoas: tres caixas; aceitar ou recusar um convite; abrir cuidadores e o botao de contratar.
4. A barra nao mostra mais Apoio. O numero de convites, se houver, fica em Pessoas.
