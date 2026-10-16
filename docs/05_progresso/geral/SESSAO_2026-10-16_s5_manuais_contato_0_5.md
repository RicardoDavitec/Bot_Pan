# Sessao 2026-10-16 — S5 manuais: Contato de Confianca 0.5.0 e modulo comum 0.3.0

Plano vigente: [Auditoria Corretiva](../planos_ativos/auditoria_corretiva_botpan-01_10_26-10_32.md) (S0–S5).
Anexo: [S5_manuais_usuario-01_10_26.md](../planos_ativos/anexos/S5_manuais_usuario-01_10_26.md).
Pasta: `docs/07_doc_academica/manuais/`.

## Sumario

- Pacote **S5.P15** (escrita autorizada pelo PO): modulo comum `_comum/cadastro-instalacao.md` **0.3.0** e Guia do Contato de Confianca **0.5.0-homologacao**.
- Item 7 do guia = copia exata do modulo 0.3.0; frontmatter, item 2 (Apoio → Convites), item 5 (conta pendente / PEND-F) e rodape alinhados.
- `_fontes.md` atualizado (cabecalho 0.5.0; itens 29, 45, 47; resumo); decisoes **D27–D30** e pendencias **PEND-E (alta)** / **PEND-F** no anexo S5.
- Respostas de codigo: perfil Panico mantem aba **Saude** e titulo **VitaGuard**; fluxo **Esqueci minha senha** existe (`forgot-password.tsx`, RN-BP-28).
- Placeholders `{{GIT_COMMIT}}` / `{{DATA_BUILD}}` / `{{SHA256}}` nao preenchidos.

## Commits

| Commit | Mensagem |
|--------|----------|
| `e16310c` | docs(manuais): modulo comum cadastro-instalacao 0.3.0 (S5.P15) |
| `db700e4` | docs(manuais): contato-de-confianca 0.5.0 - modulo comum 0.3.0 (S5.P15) |
| (este) | docs(geral): registra sessao 2026-10-16 S5 manuais Contato 0.5.0 |

## Problemas e decisoes

- **D27**: endereco recomendado (servidor nao obriga; APK exige salvo "NAO quero informar…" com aviso de atraso).
- **D28**: Contato se autocadastra com perfil Contato; convite em Apoio → Convites.
- **D29**: aba do Panico = **Saude**; titulo da tela = **VitaGuard**.
- **D30**: tres nomes em homologacao (Botao do Panico / VitaGuard / Bot Pan) → **PEND-E** prioridade alta.
- **PEND-F**: mensagem pos-cadastro e "Conta pendente de aprovacao" sem orientar 190/192 (amplia PEND-B).

## Fora deste commit

- Alteracoes locais nao entregues: `apps/mobile` (build.gradle, OverlayPermissionModule, app.config.js), hashes `.apk.sha256`, pasta `docs/07_doc_academica/livros/`.

## Proximas acoes

1. Aceite do PO ao Guia Contato **0.5.0-homologacao** (e ao modulo 0.3.0).
2. Seguir S5 no plano: P6 fundacao / P7 pipeline, ou proximos manuais (titular / cuidador).
3. Tratar PEND-E (marca unica) e PEND-F (190/192 na UI de PENDING / pos-cadastro) quando o PO priorizar codigo.
