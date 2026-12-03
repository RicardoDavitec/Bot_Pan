# Anexo F2.S1 — Marca de manutencao no APK

Plano: [refinamentos_apk_alerta_pessoas-03_12_26-12_15.md](../refinamentos_apk_alerta_pessoas-03_12_26-12_15.md).

O interruptor ja existe em Configuracoes. `CodigoAba` desenha o codigo da aba no canto inferior esquerdo.

O fonte grava `data-maint-id` e `span.maint-tag`. O Babel (`babel-span-mantem.js`) troca `span` por `Text`, porque o APK nao tem a tag HTML. `Elemento` nao repassa `className` nem `data-maint-id` para a view nativa.

| Codigo | Onde |
|--------|------|
| pmobi1, pmobc1, pmobh1, pmobr1, pmobp1, pmobs1, pmobu1 | Paineis da barra, literais em `CodigoAba.tsx` |
| qped1 | Caixa "Pedidos de ajuda p/ voce" |
| cativ1 | Checkbox de pedidos ativos |
| qenv1 | Caixa "Seus pedidos de ajuda" |
| cult1 | Campo "Mostrar ultimos pedidos" |
| qgua1 | Caixa "Contatos de Emergencia (Guardiaes)" |
| qtut1 | Caixa "Seus Tutelados" |
| qcuap1 | Caixa "Seus cuidadores" |

`pmobu1` permanece: a rota `support` redireciona para Pessoas.

Commits: `d4c9c75` (F2.S1.P1), `723ee83` (F2.S1.P2).
