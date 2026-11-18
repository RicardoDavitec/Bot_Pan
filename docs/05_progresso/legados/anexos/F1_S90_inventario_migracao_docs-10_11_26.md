# Anexo F1.S90 — Inventário fonte → alvo (padrão 12)

Regra: legado permanece; docs novos no modelo G03. Lacunas = `A DEFINIR`, sem inventar RN.

| Alvo (novo) | Fonte(s) legada(s) | Etapa |
|-------------|-------------------|--------|
| `00_visao_geral/vis_001_vitaguard_bot_pan.md` | `RESUMO_EXECUTIVO.md`, `MAPA_DO_PROJETO.md`, `DESCRICAO_FUNCIONAL_SISTEMA_2026-05-20.md` | P1 |
| `01_requisitos/req_001_alerta_panico_e_saude.md` | Descrição funcional; `Regras_de_negocio_botao_do_panico.md` §§1–3 | P1 |
| `01_requisitos/req_002_integracao_samu_fail_closed.md` | RN-BP-01/02; resumo executivo | P1 |
| `01_requisitos/rn_001_fail_closed_samu.md` | RN-BP-02 | P1 |
| `01_requisitos/rn_002_custo_mapas_osrm.md` | RN-BP-05; `rn_snap_osrm.md` | P1 |
| `01_requisitos/glo_001_bot_pan.md` | Glossário implícito nas RN e mapa | P1 |
| `02_arquitetura/arq_001_monorepo_vitaguard.md` | `02_arquitetura/ARQUITETURA.md` | P2 |
| `02_arquitetura/adr/adr_001_monorepo_tres_apps.md` | `DECISOES.md` Decisões 3–5 | P2 |
| `02_arquitetura/adr/adr_002_osrm_sem_roads_em_loop.md` | RESUMO; `rn_snap_osrm.md`; incidente custo 08/2026 | P2 |
| `09_dados_e_tabelas/lgpd/lgp_001_inventario_vitaguard.md` | `00_visao_geral/RIPD_MINUTA_BOTAO_PANICO_2026-09-25.md` | P3 |
| Índice `docs/README.md` | + seção padrão 12 / legado | P3 |
| Rename lint `PROTEGE FRANCA — …` | snake_case + front matter mínimo | P3 |

## Não migrar nesta onda

- Planos F2/F4 em `planos_ativos/` (já no fluxo F/S/P)
- `REGRAS de negócio SAMU.md` (domínio SAMU; apontar, não duplicar)
- Toda a árvore `05_progresso/geral` histórica
