# Estrutura documental humana + IA — Bot_Pan

## Objetivo deste documento
Definir um modelo didatico e pratico para separar:

1. documentacao tecnica para leitura humana;
2. orientacao operacional para agentes de IA.

A proposta segue a metodologia que o Bot_Pan ja opera: ciclos semanais, checklist executivo, trilha de tentativas tecnicas, commit disciplinado e controle de escopo.

## Diagnostico do projeto ate aqui
Com base na vivencia real do Bot_Pan, o principal problema nao e falta de documento. O problema e misturar funcoes em excesso no mesmo documento.

Padrao observado:

- documentos de status com sinais divergentes;
- backlog de interface coexistindo com mock funcional;
- narrativa de planejamento misturada com regra operacional de agente;
- conhecimento tecnico correto, mas sem camada sintetica para rotear IA.

Resultado: humano entende, mas o agente nem sempre aciona o skill certo ou escolhe a fonte mais adequada.

## Tese central
**Manter duas camadas sincronizadas: uma editorial (humana) e outra operacional (IA).**

- camada humana explica contexto, decisoes e historico;
- camada IA transforma contexto em regra executavel;
- indice liga as duas com prioridade explicita.

## Principios de governanca

### 1) Fonte unica por tipo de verdade
- verdade executiva: `docs/RESUMO_EXECUTIVO.md` + `docs/CHECKLIST.md`;
- verdade de planejamento: `docs/CRONOGRAMA.md`;
- verdade tecnica: `docs/ARQUITETURA.md` + contrato de API;
- verdade historica: `docs/03-compilacao/problemas-e-solucoes/` + `docs/SESSION_DOCUMENTATION.md`;
- verdade operacional de agente: nova camada `docs/ia/`.

### 2) Nao duplicar sem proposito
Se um dado ja existe em fonte canonica, na camada IA entra apenas:
- referencia;
- resumo objetivo;
- regra de uso.

### 3) Estado primeiro, narrativa depois
Todo arquivo da camada IA deve abrir com:
- estado atual;
- restricoes;
- proxima acao recomendada.

## Arquitetura proposta para Bot_Pan

### Camada A — Documentacao humana (permanece em `docs/`)
Documentos ja consolidados e recomendados como base:

- [Resumo executivo](../../RESUMO_EXECUTIVO.md)
- [Checklist](../../CHECKLIST.md)
- [Checklist dia a dia](../../CHECKLIST_DIA_A_DIA.md)
- [Arquitetura](../../ARQUITETURA.md)
- [Cronograma](../../CRONOGRAMA.md)
- [Decisoes](../../DECISOES.md)
- [Contrato da API](CONTRATO_API_BACKEND.md)
- [Plano paralelo sem Infra](PLANO_PARALELO_SEM_INFRA.md)

### Camada B — Orientacao para IA (nova, em `docs/ia/`)
Estrutura minima viavel:

- `docs/ia/README.md`  
  finalidade, prioridade das fontes, regra de leitura;
- `docs/ia/estado-atual.json`  
  estado sintetico e bloqueios reais;
- `docs/ia/regras-operacionais.json`  
  restricoes, proibicoes e padroes de execucao;
- `docs/ia/roteamento-skills.json`  
  gatilhos claros de quando acionar cada skill;
- `docs/ia/mapa-contexto.json`  
  tema -> fonte canonica -> fonte secundaria.

### Camada C — Index de navegacao
O `docs/README.md` passa a apontar para a camada IA como trilha de execucao de agente, mantendo `docs/` como referencia humana.

## Modelo de dados sugerido (compacto e pratico)

### `estado-atual.json` (exemplo)
```json
{
  "project": "Bot_Pan",
  "phase": "semana_5_para_6",
  "executive_source": "docs/RESUMO_EXECUTIVO.md",
  "checklist_source": "docs/CHECKLIST.md",
  "current_focus": [
    "coerencia_documental",
    "consolidacao_interfaces",
    "retomada_deploy_com_infra"
  ],
  "confirmed_done": [
    "backend_modular_nest_prisma",
    "contrato_api_publicado",
    "mocks_web_mobile_funcionais"
  ],
  "known_gaps": [
    "status_divergente_em_documentos",
    "rate_limiting_nao_confirmado_no_codigo",
    "deploy_publico_dependente_de_dns_proxy"
  ],
  "do_not_assume": [
    "nextjs_como_base_oficial_hoje",
    "go_live_publico_validado",
    "item_concluido_sem_confirmacao_em_fonte_canonica"
  ]
}
```

### `regras-operacionais.json` (exemplo)
```json
{
  "rules": [
    {
      "id": "scope-1",
      "rule": "nao_expandir_escopo_sem_sinal_explicito_do_usuario",
      "severity": "high"
    },
    {
      "id": "status-1",
      "rule": "ao_haver_conflito_de_status_priorizar_checklist_evidencia_de_codigo",
      "severity": "high"
    },
    {
      "id": "docs-1",
      "rule": "qualquer_mudanca_estrutural_exige_atualizacao_de_docs_relacionados",
      "severity": "medium"
    },
    {
      "id": "mock-1",
      "rule": "nao_tratar_mock_como_produto_final",
      "severity": "high"
    }
  ]
}
```

### `roteamento-skills.json` (exemplo)
```json
{
  "routing": [
    {
      "when": ["pedido_de_alteracao_de_regras", "agentes_md", "cursor_rules"],
      "skill": "create-rule",
      "priority": 100
    },
    {
      "when": ["pedido_de_nova_skill", "estrutura_skill", "skill_md"],
      "skill": "create-skill",
      "priority": 95
    },
    {
      "when": ["configuracao_cursor_settings", "settings_json"],
      "skill": "update-cursor-settings",
      "priority": 90
    },
    {
      "when": ["ciclo_pr_merge_ready", "resolver_comentarios_pr", "corrigir_ci"],
      "skill": "babysit",
      "priority": 85
    }
  ],
  "fallback": {
    "mode": "manual_review",
    "action": "se_nenhum_gatilho_for_claro_nao_acionar_skill_automaticamente"
  }
}
```

## Fluxo operacional recomendado (alinhado ao metodo atual)
Aplicar este fluxo em toda sessao que envolva IA:

1. ler `docs/ia/estado-atual.json`;
2. checar `docs/ia/regras-operacionais.json`;
3. decidir skill via `docs/ia/roteamento-skills.json`;
4. executar tarefa no menor escopo possivel;
5. validar impacto tecnico;
6. atualizar docs humanas e camada IA se o estado mudou.

## Matriz simples de decisao em caso de conflito

### Conflito de status
Prioridade:
1. evidencia de codigo/teste;
2. `docs/CHECKLIST.md`;
3. `docs/RESUMO_EXECUTIVO.md`;
4. demais narrativas.

### Conflito de escopo
Prioridade:
1. pedido explicito do usuario;
2. `docs/05-gestao-projeto/geral/ESCOPO_CONSOLIDADO_PLATAFORMA_EMERGENCIA_SAUDE.md`;
3. backlog de semana.

### Conflito de deploy/infra
Prioridade:
1. `docs/05-gestao-projeto/infra/`;
2. `docs/03-compilacao/problemas-e-solucoes/`;
3. resumo executivo.

## Plano de implantacao em 7 dias (baixo risco)

### Dia 1
- criar pasta `docs/ia/`;
- criar `README.md` e `estado-atual.json`.

### Dia 2
- criar `regras-operacionais.json`;
- refletir regras ja existentes em `AGENTS.md` e fluxo de commit.

### Dia 3
- criar `roteamento-skills.json` com gatilhos minimos;
- definir fallback explicito para reduzir acionamento errado.

### Dia 4
- criar `mapa-contexto.json`;
- mapear temas: backend, web, mobile, infra, status, escopo.

### Dia 5
- integrar links no `docs/README.md` e `docs/05-gestao-projeto/geral/README.md`;
- revisar consistencia terminologica.

### Dia 6
- simular 5 tarefas reais e medir:
  - se skill certa foi acionada;
  - se contexto correto foi usado;
  - se houve desvio de escopo.

### Dia 7
- ajustar regras com base nas simulacoes;
- registrar licoes aprendidas em documento de sessao.

## Indicadores de sucesso (KPI pratico)
- taxa de acionamento correto de skill >= 80%;
- reducao de conflitos de status entre docs principais;
- tempo menor para o agente chegar na fonte certa;
- queda de retrabalho por interpretacao incorreta.

## Riscos e mitigacoes
- risco: burocratizar demais a camada IA.  
  mitigacao: manter no maximo 5 arquivos centrais no MVP.
- risco: duplicar informacao de docs humanas.  
  mitigacao: usar referencias e nao copiar blocos longos.
- risco: regras ficarem desatualizadas.  
  mitigacao: atualizar camada IA ao fechar cada semana.

## Decisao recomendada para o Bot_Pan
Seguir com separacao de camadas, sem refatorar tudo de uma vez.

Comecar pequeno, validar em tarefas reais e ajustar por ciclo curto.  
Essa estrategia preserva sua metodologia atual e melhora a previsibilidade do comportamento da IA sem perder a qualidade da documentacao para pessoas.
