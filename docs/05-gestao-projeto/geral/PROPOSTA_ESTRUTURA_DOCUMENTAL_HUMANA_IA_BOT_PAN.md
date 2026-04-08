# Proposta aplicada ao Bot_Pan: documentacao humana + orientacao de IA

## Objetivo
Separar claramente dois usos da documentacao:

1. **Camada humana**: entendimento tecnico, historico e governanca.
2. **Camada IA**: regras objetivas para execucao consistente.

A proposta foi desenhada para o contexto real do Bot_Pan e para a metodologia ja praticada no projeto.

## Contexto do projeto ate aqui
Pontos observados na vivencia recente:

- divergencia de status entre documentos executivos;
- mistura de narrativa e regra operacional no mesmo arquivo;
- dificuldade de distinguir mock, integracao parcial e entrega consolidada;
- acionamento inconsistente de skills por falta de gatilhos explicitos.

Conclusao: o problema principal e de organizacao da informacao para consumo por IA.

## Principio central
**Documentacao humana explica. Documentacao de IA decide fluxo.**

Isso reduz ambiguidade e aumenta previsibilidade do agente.

## Estrutura recomendada

### 1) Camada humana (editorial em `docs/`)
Continuar como fonte de contexto e rastreabilidade:

- `docs/RESUMO_EXECUTIVO.md`
- `docs/CHECKLIST.md`
- `docs/CHECKLIST_DIA_A_DIA.md`
- `docs/CRONOGRAMA.md`
- `docs/ARQUITETURA.md`
- `docs/DECISOES.md`
- `docs/05-gestao-projeto/geral/CONTRATO_API_BACKEND.md`
- `docs/03-compilacao/problemas-e-solucoes/`

### 2) Camada IA (operacional em `docs/ia/`)
MVP com 5 arquivos:

- `docs/ia/README.md`
- `docs/ia/estado-atual.json`
- `docs/ia/regras-operacionais.json`
- `docs/ia/roteamento-skills.json`
- `docs/ia/mapa-contexto.json`

### 3) Camada de navegacao
`docs/README.md` deve apontar as duas camadas e definir prioridade de leitura.

## Fonte canonica por tipo de verdade

- **Executivo:** `docs/CHECKLIST.md` + `docs/RESUMO_EXECUTIVO.md`
- **Planejamento:** `docs/CRONOGRAMA.md`
- **Tecnico:** `docs/ARQUITETURA.md` + contrato de API
- **Historico:** sessoes e tentativas tecnicas
- **Operacional IA:** `docs/ia/*`

Regra de governanca: em conflito, priorizar evidencia de codigo/teste e fonte canonica executiva.

## Protocolo padrao para agentes
Toda tarefa com IA:

1. ler `docs/ia/estado-atual.json`;
2. aplicar `docs/ia/regras-operacionais.json`;
3. selecionar skill via `docs/ia/roteamento-skills.json`;
4. executar no menor escopo possivel;
5. validar resultado com evidencia;
6. atualizar camada humana e camada IA se estado mudou.

## Exemplos de arquivos da camada IA

### `estado-atual.json` (exemplo)
```json
{
  "project": "Bot_Pan",
  "phase": "semana_5_para_6",
  "executive_sources": [
    "docs/CHECKLIST.md",
    "docs/RESUMO_EXECUTIVO.md"
  ],
  "current_focus": [
    "coerencia_documental",
    "consolidacao_interfaces",
    "retomada_deploy_com_infra"
  ],
  "known_gaps": [
    "divergencia_de_status_entre_docs",
    "dependencia_dns_proxy_para_go_live"
  ],
  "do_not_assume": [
    "nextjs_como_base_oficial_atual",
    "deploy_publico_validado"
  ]
}
```

### `regras-operacionais.json` (exemplo)
```json
{
  "rules": [
    {
      "id": "scope-001",
      "severity": "high",
      "rule": "nao_expandir_escopo_sem_pedido_explicito"
    },
    {
      "id": "status-001",
      "severity": "high",
      "rule": "priorizar_evidencia_tecnica_em_conflito_de_status"
    },
    {
      "id": "mock-001",
      "severity": "high",
      "rule": "nao_tratar_mock_como_entrega_final"
    }
  ]
}
```

### `roteamento-skills.json` (exemplo)
```json
{
  "routing": [
    {
      "when": ["regras", "AGENTS.md", "cursor_rules"],
      "skill": "create-rule",
      "priority": 100
    },
    {
      "when": ["nova_skill", "skill_md"],
      "skill": "create-skill",
      "priority": 95
    },
    {
      "when": ["settings_json", "preferencias_editor"],
      "skill": "update-cursor-settings",
      "priority": 90
    }
  ],
  "fallback": {
    "mode": "manual_review",
    "action": "na_ausencia_de_gatilho_claro_nao_acionar_skill_automaticamente"
  }
}
```

## Matriz de decisao para conflitos

### Conflito de status
1. evidencia de codigo/testes;
2. `docs/CHECKLIST.md`;
3. `docs/RESUMO_EXECUTIVO.md`;
4. narrativas historicas.

### Conflito de escopo
1. pedido explicito atual;
2. escopo consolidado;
3. backlog semanal.

### Conflito infra x funcional
1. docs de infra;
2. tentativas tecnicas;
3. resumo executivo.

## Plano de implantacao (7 dias)

### Dia 1
Criar `docs/ia/README.md` e `docs/ia/estado-atual.json`.

### Dia 2
Criar `docs/ia/regras-operacionais.json`.

### Dia 3
Criar `docs/ia/roteamento-skills.json`.

### Dia 4
Criar `docs/ia/mapa-contexto.json`.

### Dia 5
Integrar links no `docs/README.md` e no `docs/05-gestao-projeto/geral/README.md`.

### Dia 6
Rodar simulacoes de tarefas reais e medir acionamento de skill.

### Dia 7
Ajustar regras e roteamento com base em evidencia.

## Criterios de aceite
Considerar implementado quando:

- a pasta `docs/ia/` existir com os 5 arquivos do MVP;
- `docs/README.md` apontar para a camada IA;
- houver regra explicita de prioridade de fonte;
- houver reducao de ambiguidade nas tarefas de agente.

## Indicadores de resultado
- acionamento correto de skills >= 80%;
- reducao de conflitos de status entre docs executivos;
- menor tempo para localizar fonte canonica;
- menor retrabalho por interpretacao divergente.

## Recomendacao final
Implementar a separacao de camadas de forma incremental e curta, sem refatorar toda a documentacao atual de uma vez.

Esse caminho preserva a metodologia do Bot_Pan e melhora a coerencia operacional dos agentes sem perder qualidade da documentacao para pessoas.
