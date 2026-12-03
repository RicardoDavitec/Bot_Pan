# Plano: Refinamentos do APK — Alerta e Pessoas

> Criado: 03/12/2026 12:15 · Modulo: `mobile`
> Arquivo: `refinamentos_apk_alerta_pessoas-03_12_26-12_15.md`
> Fonte: pedido de 03/12/2026 (textos, filtros e juncao Pessoas/Apoio no APK; codigos de manutencao ja existentes no PWA).
> Linha: **13, concorrente e explicita.** A Auditoria Corretiva (L1) continua vigente para o que ainda esta aberto nela. Este plano nao a substitui.

## Objetivo

Ajustar a barra inferior do aplicativo VitaGuard e as janelas Alerta e Pessoas, e completar a marca de manutencao nessas superficies. O PWA e o painel web ja exibem `data-maint-id`. No APK a etiqueta de painel existe (`CodigoAba`); as caixas internas ainda nao tinham codigo proprio.

## Decisoes deste plano

- Pedido ativo = evento cujo `status` e diferente de `CLOSED` (aberto ou em atendimento).
- O checkbox "Exibir apenas pedidos ativos" nasce desmarcado: a lista continua completa ate a pessoa ligar o filtro.
- "Mostrar ultimos [xx] pedidos" vale sempre na caixa de historico. Valor inicial `05`. Numero invalido ou menor que 1 volta a 5. Teto 99. Ordem: `capturedAt` decrescente.
- A aba Apoio sai da barra. O badge de convites pendentes passa para Pessoas. A rota `support` redireciona para Pessoas.
- Quem so e contato continua vendo os co-contatos dentro da caixa de guardioes. O texto "Convide ate tres pessoas para seu apoio." vale para quem cadastra os proprios contatos.
- O botao de adicionar cuidador, dentro da caixa, deixa de ser flutuante para nao cobrir as outras caixas. A acao continua abrindo a busca ja existente.
- No APK o runtime nao tem a tag `span`. O fonte grava `<span class="maint-tag">` e o Babel da app reescreve para `Text` na compilacao. O codigo so aparece com o interruptor ja existente em Configuracoes.

## Organograma

| Code | Titulo | Estado |
|------|--------|--------|
| F1.S1 | Registrar o refinamento | feito com o proprio plano |
| F2.S1 | Marca de manutencao no APK | skills do kit + etiquetas |
| F2.S2 | Janela Alerta | titulos e filtros |
| F2.S3 | Janela Pessoas | uma aba, tres caixas |
| F3.S1 | Verificacao local | `tsc` e roteiro no aparelho |

Anexo: [F2_S1_refinamentos_apk-03_12_26.md](anexos/F2_S1_refinamentos_apk-03_12_26.md).

## F1 — Planejamento

- [x] **F1.S1** Registrar o refinamento do APK
  - %: 100
  - inicio: 2026-12-03 12:15
  - fim: 2026-12-03 14:15
  - inicio_real: 2026-12-03 12:15
  - fim_real: 2026-12-03 12:19
  - [x] **F1.S1.P1** Gravar este plano, o anexo e o indice da linha 13
    - %: 100
    - inicio: 2026-12-03 12:15
    - fim: 2026-12-03 14:15
    - inicio_real: 2026-12-03 12:15
    - fim_real: 2026-12-03 12:19

## F2 — Implementacao

- [x] **F2** Refinamentos do APK
  - %: 100
  - inicio: 2026-12-03 14:15
  - fim: 2026-12-03 22:15
  - inicio_real: 2026-12-03 12:16
  - fim_real: 2026-12-03 12:23

- [x] **F2.S1** Marca de manutencao no APK
  - %: 100
  - inicio: 2026-12-03 14:15
  - fim: 2026-12-03 18:15
  - inicio_real: 2026-12-03 12:16
  - fim_real: 2026-12-03 12:23
  - [x] **F2.S1.P1** Trazer skills, agentes, scripts e o modelo MaintenanceTag do toolkit
    - %: 100
    - inicio: 2026-12-03 14:15
    - fim: 2026-12-03 16:15
    - inicio_real: 2026-12-03 12:16
    - fim_real: 2026-12-03 12:23
  - [x] **F2.S1.P2** Etiquetar paineis da barra e preparar a marca das caixas
    - %: 100
    - inicio: 2026-12-03 16:15
    - fim: 2026-12-03 18:15
    - inicio_real: 2026-12-03 12:22
    - fim_real: 2026-12-03 12:23

Os paineis `pmobi1`, `pmobc1`, `pmobh1`, `pmobr1`, `pmobp1`, `pmobs1` e `pmobu1` passam a ter `data-maint-id` literal em `CodigoAba`. As caixas e filtros deste refinamento recebem codigo proprio (`qped1`, `qenv1`, `cativ1`, `cult1`, `qgua1`, `qtut1`, `qcuap1`). Botoes e formularios do restante do APK ficam de fora deste P.

- [x] **F2.S2** Janela do botao Alerta
  - %: 100
  - inicio: 2026-12-03 18:15
  - fim: 2026-12-03 20:15
  - inicio_real: 2026-12-03 12:22
  - fim_real: 2026-12-03 12:23
  - [x] **F2.S2.P1** Titulos, textos, checkbox de ativos e limite dos ultimos pedidos
    - %: 100
    - inicio: 2026-12-03 18:15
    - fim: 2026-12-03 20:15
    - inicio_real: 2026-12-03 12:22
    - fim_real: 2026-12-03 12:23

- [x] **F2.S3** Janela do botao Pessoas
  - %: 100
  - inicio: 2026-12-03 20:15
  - fim: 2026-12-03 22:15
  - inicio_real: 2026-12-03 12:22
  - fim_real: 2026-12-03 12:23
  - [x] **F2.S3.P1** Uma aba Pessoas com as tres caixas e o conteudo de Apoio e Cuidadores
    - %: 100
    - inicio: 2026-12-03 20:15
    - fim: 2026-12-03 22:15
    - inicio_real: 2026-12-03 12:22
    - fim_real: 2026-12-03 12:23

## F3 — Testes internos

- [t] **F3.S1** Compilacao e roteiro no aparelho
  - %: 80
  - inicio: 2026-12-03 22:15
  - fim: 2026-12-04 00:15
  - inicio_real: 2026-12-03 12:23
  - fim_real:
  - [x] **F3.S1.P1** `tsc` do aplicativo e script do icone de ajuda
    - %: 100
    - inicio: 2026-12-03 22:15
    - fim: 2026-12-04 00:15
    - inicio_real: 2026-12-03 12:23
    - fim_real: 2026-12-03 12:23

O APK no aparelho depende de `adb` no Windows. Se a estacao nao concluir a instalacao, a fase para nesse ponto e o roteiro fica no anexo.
