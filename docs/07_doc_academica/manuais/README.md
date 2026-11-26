# Manuais de usuário

Fonte única em Markdown. Saídas: HTML (leitura principal) e PDF A4/A5, geradas por
`scripts/build-manuais.sh` (F1.S1.P7; saída em `_saida/`, ignorada pelo Git). Plano: `docs/05_progresso/planos_ativos/` (Auditoria Corretiva, F1.S1).

## Árvore (regenerada pelo build)

<!-- ARVORE:INICIO -->
docs/07_doc_academica/manuais/
├── README.md
├── ESTILO_MANUAIS.md                  Linguagem Simples (F1.S1.P6)
├── _modelo/
│   ├── manual.md                      frontmatter + seções
│   └── _fontes.md
├── _comum/
│   ├── cadastro-instalacao.md         v0.3.0
│   ├── clausula-homologacao.md        D8
│   ├── aviso-celular-vigiado.md       D15 (genérico)
│   ├── glossario.md
│   └── CHANGELOG.md
├── demonstracao_essencial/            (id: demonstracao-essencial)
│   ├── guia_demonstracao_essencial.md   v0.1.0-homologacao
│   ├── CHANGELOG.md
│   └── impressao/
│       ├── usuario_principal.html       folha A4
│       └── contato.html                 folha A4
├── contato_de_seguranca/              (id: contato-de-confianca)
│   ├── guia_do_contato_de_confianca.md  v0.6.3-homologacao
│   ├── CHANGELOG.md
│   └── _fontes.md
├── titular_panico/                    (id: titular-panico)
│   ├── guia_do_titular_de_panico.md     v0.1.3-homologacao
│   ├── CHANGELOG.md
│   └── _fontes.md
├── titular_saude/                     (id: titular-saude)
│   ├── guia_do_titular_de_saude.md      v0.1.5-homologacao
│   ├── CHANGELOG.md
│   └── _fontes.md
├── cuidador/                          (id: cuidador)
│   ├── guia_do_cuidador.md              v0.1.1-homologacao
│   ├── CHANGELOG.md
│   └── _fontes.md
├── operador/                          (id: operador, restrito)
│   ├── guia_do_operador.md              v0.1.5-homologacao
│   ├── CHANGELOG.md
│   └── _fontes.md
└── capturas/                          (F1.S1.P8 em andamento)
    ├── capturas.yml
    ├── bruto/
    └── anotadas/
<!-- ARVORE:FIM -->

## Regras de versão

- Formato `MAIOR.MENOR.PATCH-estado`. MAIOR: o fluxo mudou. MENOR: seção ou passo novo. PATCH: correção
  de texto, link ou captura. Estado: `homologacao` ou `estavel`.
- Cada manual tem `CHANGELOG.md`. A primeira linha dele é igual a `versao_manual`.
- Mudança em `_comum/` sobe, no mínimo, o PATCH de todos os manuais que o incluem.
- Commit: `docs(manuais): <id> <versao> - <resumo> (F1.S1.Pn)`. Tag na publicação: `manual-<id>-vX.Y.Z`.
- Operador: rodapé reduzido, sem caminho nem hash (documento restrito).
- Nenhuma publicação sem versão nova e entrada no CHANGELOG. `build-manuais.sh --check` falha se faltar.

## Fluxo de edição

Pedido (PO) → rascunho e versão proposta (Monica) → verificação no código e `_fontes.md` (Cursor) →
aprovação (PO) → gravação em commit pequeno (Cursor) → `--check` → publicação e tag (Cursor).
