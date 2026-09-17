---
name: documente-o-plano
description: >-
  Cria ou atualiza plano S/P com timestamps GLPI. Grava em
  docs/05_progresso/planos_ativos/ (+ anexos). Encerrado/paralelo → legados/
  no mesmo ciclo. Use em documente o plano, criar plano, planejar sprint.
argument-hint: "Titulo curto do plano."
---

# Skill: documente-o-plano

Planos Markdown para humanos e agentes, alinhados a `docs/01_requisitos` (ou `docs/01-requisitos` se for o layout do produto) e ao padrao GLPI (S = fase · P = tarefa).

## Linha de producao

`docs/05_progresso/planos_ativos/` **so** o vigente + anexos **desse** plano (regra `.cursor/rules/planos-linha-producao.mdc` se existir).

- Gravar aqui **somente** se o usuario declarar linha vigente ou segunda linha **concorrente e explicita**.
- Rascunho, spike, ideia fechada, plano ja `[x]` → `docs/05_progresso/legados/`.
- Encerrar/substituir/paralelo → `git mv` para `legados/` **no mesmo ciclo**, anexos juntos.
- Pendencias atemporais: `docs/05_progresso/pendencias/` se a pasta existir (`inserir-pendencia`).

Se `planos_ativos/` ainda nao existir: **criar** a pasta + `README.md` + `anexos/` (nao voltar a `docs/05_progresso/<modulo>/`).

## Fluxo

1. Ler requisitos; se vazios/incoerentes, recomendar atualiza-los (nao inventar RN).
2. Nome:
   ```text
   docs/05_progresso/planos_ativos/<nome_do_plano>-DD_MM_AA-hh_mm.md
   docs/05_progresso/planos_ativos/anexos/S1_<slug>-DD_MM_AA.md
   ```
3. Cada S: paragrafo no plano + link ao anexo.
4. Template + timestamps (abaixo). Atualizar `planos_ativos/README.md`.
5. Sugerir (nao executar sem pedido) `glpi-retro-scan`.

## Hierarquia e checklist

| Nivel | Code |
|-------|------|
| S (fase) | `S0`, `S1`, … (ou PR/PH/R/H/I se o plano vigente ja usa) |
| P (tarefa) | `S1.P1`, … |

Marcadores: `- [ ]` / `- [~]` / `- [x]`.

```html
<!-- glpi: plan_start="..." plan_end="..." real_start="..." real_end="..." -->
```

| Estado | plan_* | real_start | real_end |
|--------|--------|------------|----------|
| `[ ]` | obrigatorio | omitir | omitir |
| `[~]` | obrigatorio | obrigatorio | omitir |
| `[x]` | obrigatorio | obrigatorio | obrigatorio |

Nao inventar `real_*`. Nao commitar secrets. Plano curto no arquivo principal; detalhe nos anexos.
