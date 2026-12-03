# Anexo F3.S2 — Marcas em todo o APK

Plano: [refinamentos_apk_alerta_pessoas-03_12_26-12_15.md](../refinamentos_apk_alerta_pessoas-03_12_26-12_15.md).

No aparelho, em 2026-12-03 13:36, o layout e a funcao das janelas Alerta e Pessoas responderam OK. A etiqueta de manutencao so apareceu nas caixas dessas duas abas. A etiqueta de painel ficava fora do conteudo da tela e nao aparecia.

A correcao coloca a etiqueta dentro do conteudo: uma por painel, uma por caixa e uma por janela. O interruptor de Configuracoes continua sendo o que liga e desliga a exibicao.

Conferencia local em 2026-12-03 13:47: `conferir_colocacao.py apps/mobile` e `validar_registro.py` sem erro. No aparelho, em 2026-12-03 14:12, o APK 2.32 (versionCode 72) foi instalado e os códigos foram conferidos nos painéis, nas caixas e nas janelas. O inventário e a lista cruzada em `docs/03_implementacao/manutencao/` passaram a listar esses códigos.
