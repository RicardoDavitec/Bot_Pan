# Fluxo de commit e checklist operacional — Bot_Pan

## Objetivo
Padronizar a rotina de alteração, validação e registro no repositório com um fluxo simples, rígido e rastreável.

## Formato obrigatorio de commit
`<gitmoji> <tipo>(<escopo>): <mensagem-curta-pt-br-sem-acentos>_DD-MM-AA_hh-mm`

## Regras do padrao
- Usar conventional commits com tipo semantico internacional, como `feat`, `fix`, `docs`, `chore`, `refactor`.
- Incluir gitmoji no inicio, coerente com o tipo e o contexto do commit.
- Mensagem curta em portugues-BR, sem acentos e sem caracteres especiais extras.
- Uma intencao principal por commit.
- Data e hora sempre no final no formato `DD-MM-AA_hh-mm` (comando: `TZ=America/Sao_Paulo date '+%d-%m-%y_%H-%M'`).
- Skill detalhado: `.github/skills/commit/SKILL.md`

## Exemplos
- `✨ feat(backend): adicionar health check_08-06-26_11-30`
- `📝 docs(plano): atualizar checklist_08-06-26_15-05`
- `🐛 fix(mobile): corrigir abertura do botao_08-06-26_18-10`
- `♻️ refactor(estrutura): reorganizar documentos_08-06-26_19-42`

## Fluxo operacional recomendado
1. Entender a mudança.
2. Escolher o escopo principal.
3. Fazer a menor alteração possível.
4. Validar localmente.
5. Atualizar documentacao se houver impacto (Refinamentos, README frontend, sessao, guias).
6. Registrar tentativa tecnica se houver erro ou bloqueio.
7. Executar commit com o padrao obrigatorio.

## Checklist antes do commit
- [ ] Mudança tem objetivo único
  <!-- glpi: plan_start="2026-06-22 07:50:00" plan_end="2026-06-22 07:55:00" real_start="2026-06-22 07:50:00" real_end="2026-06-22 07:55:00" temporal_source="interpolated" -->
- [ ] Build ou validação rodou quando aplicável
  <!-- glpi: plan_start="2026-06-22 07:55:00" plan_end="2026-06-22 08:00:00" real_start="2026-06-22 07:55:00" real_end="2026-06-22 08:00:00" temporal_source="interpolated" -->
- [ ] Docs foram atualizadas se necessario (Refinamentos, `docs/05-gestao-projeto/frontend/`, sessao)
  <!-- glpi: plan_start="2026-06-22 08:00:00" plan_end="2026-06-22 08:15:00" real_start="2026-06-22 08:00:00" real_end="2026-06-22 08:15:00" temporal_source="correlated" -->
- [ ] Nenhuma alteração desnecessária ficou junto
  <!-- glpi: plan_start="2026-06-22 08:15:00" plan_end="2026-06-22 08:20:00" real_start="2026-06-22 08:15:00" real_end="2026-06-22 08:20:00" temporal_source="interpolated" -->
- [ ] Mensagem do commit segue o formato com emoji, conventional commit e data/hora
  <!-- glpi: plan_start="2026-06-22 08:20:00" plan_end="2026-06-22 08:35:00" real_start="2026-06-22 08:20:00" real_end="2026-06-22 08:35:00" temporal_source="correlated" -->
- [ ] Data e hora estão corretas
  <!-- glpi: plan_start="2026-06-22 08:35:00" plan_end="2026-06-29 00:30:00" real_start="2026-06-22 08:35:00" real_end="2026-06-29 00:30:00" temporal_source="interpolated" -->
- [ ] follow-up GLPI enviado?
  <!-- glpi: plan_start="2026-06-29 00:30:00" plan_end="2026-07-05 16:25:00" real_start="2026-06-29 00:30:00" real_end="2026-07-05 16:25:00" temporal_source="interpolated" -->

O follow-up fecha o ciclo auditoria local ↔ suporte institucional.

```bash
./tools/glpi/glpi ticket followup - "[fase] resumo + commit/sha + proximo passo"
```

Skill: `.github/skills/glpi-followup/SKILL.md` (exige `ticket_id` em `.glpi/project.yaml`).

## Checklist por tipo de mudança

### Backend
- [ ] DTOs validados
  <!-- glpi: plan_start="2026-07-05 16:25:00" plan_end="2026-07-12 08:20:00" real_start="2026-07-05 16:25:00" real_end="2026-07-12 08:20:00" temporal_source="interpolated" -->
- [ ] Health check e logs revisados
  <!-- glpi: plan_start="2026-07-12 08:20:00" plan_end="2026-07-12 08:35:00" real_start="2026-07-12 08:20:00" real_end="2026-07-12 08:35:00" temporal_source="correlated" -->
- [ ] Migrations validadas
  <!-- glpi: plan_start="2026-07-12 08:35:00" plan_end="2026-07-15 08:27:30" real_start="2026-07-12 08:35:00" real_end="2026-07-15 08:27:30" temporal_source="interpolated" -->
- [ ] Testes mínimos executados
  <!-- glpi: plan_start="2026-07-15 08:27:30" plan_end="2026-07-18 08:20:00" real_start="2026-07-15 08:27:30" real_end="2026-07-18 08:20:00" temporal_source="interpolated" -->

### Web
- [ ] Build do frontend validado
  <!-- glpi: plan_start="2026-07-18 08:20:00" plan_end="2026-07-18 08:35:00" real_start="2026-07-18 08:20:00" real_end="2026-07-18 08:35:00" temporal_source="correlated" -->
- [ ] Variáveis públicas conferidas
  <!-- glpi: plan_start="2026-07-18 08:35:00" plan_end="2026-07-20 08:20:00" real_start="2026-07-18 08:35:00" real_end="2026-07-20 08:20:00" temporal_source="interpolated" -->
- [ ] Integração com backend verificada
  <!-- glpi: plan_start="2026-07-20 08:20:00" plan_end="2026-07-20 08:35:00" real_start="2026-07-20 08:20:00" real_end="2026-07-20 08:35:00" temporal_source="correlated" -->

### Mobile
- [ ] Build de release validado
  <!-- glpi: plan_start="2026-07-20 08:35:00" plan_end="2026-07-20 08:50:00" real_start="2026-07-20 08:35:00" real_end="2026-07-20 08:50:00" temporal_source="correlated" -->
- [ ] Permissões revisadas
  <!-- glpi: plan_start="2026-07-20 08:50:00" plan_end="2026-07-22 08:35:00" real_start="2026-07-20 08:50:00" real_end="2026-07-22 08:35:00" temporal_source="interpolated" -->
- [ ] Integração com backend validada
  <!-- glpi: plan_start="2026-07-22 08:35:00" plan_end="2026-07-22 08:50:00" real_start="2026-07-22 08:35:00" real_end="2026-07-22 08:50:00" temporal_source="correlated" -->

### Documentação
- [ ] Índices e README atualizados
  <!-- glpi: plan_start="2026-07-22 08:50:00" plan_end="2026-08-12 19:50:00" real_start="2026-07-22 08:50:00" real_end="2026-08-12 19:50:00" temporal_source="interpolated" -->
- [ ] Links internos conferidos
  <!-- glpi: plan_start="2026-08-12 19:50:00" plan_end="2026-09-03 06:50:00" real_start="2026-08-12 19:50:00" real_end="2026-09-03 06:50:00" temporal_source="interpolated" -->
- [ ] Checklist e cronograma ajustados se necessário
  <!-- glpi: plan_start="2026-09-03 06:50:00" plan_end="2026-09-24 17:50:00" real_start="2026-09-03 06:50:00" real_end="2026-09-24 17:50:00" temporal_source="interpolated" -->

## Regra de controle
Se a mudança for grande demais para um único commit, dividir em duas ou mais partes.

## Critério de fechamento
Só considerar pronto quando a mudança estiver validada, documentada e registrada com o commit no padrão.
