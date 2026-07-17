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
- [ ] Build ou validação rodou quando aplicável
- [ ] Docs foram atualizadas se necessario (Refinamentos, `docs/05-gestao-projeto/frontend/`, sessao)
- [ ] Nenhuma alteração desnecessária ficou junto
- [ ] Mensagem do commit segue o formato com emoji, conventional commit e data/hora
- [ ] Data e hora estão corretas
- [ ] follow-up GLPI enviado?

O follow-up fecha o ciclo auditoria local ↔ suporte institucional.

```bash
./tools/glpi/glpi ticket followup - "[fase] resumo + commit/sha + proximo passo"
```

Skill: `.github/skills/glpi-followup/SKILL.md` (exige `ticket_id` em `.glpi/project.yaml`).

## Checklist por tipo de mudança

### Backend
- [ ] DTOs validados
- [ ] Health check e logs revisados
- [ ] Migrations validadas
- [ ] Testes mínimos executados

### Web
- [ ] Build do frontend validado
- [ ] Variáveis públicas conferidas
- [ ] Integração com backend verificada

### Mobile
- [ ] Build de release validado
- [ ] Permissões revisadas
- [ ] Integração com backend validada

### Documentação
- [ ] Índices e README atualizados
- [ ] Links internos conferidos
- [ ] Checklist e cronograma ajustados se necessário

## Regra de controle
Se a mudança for grande demais para um único commit, dividir em duas ou mais partes.

## Critério de fechamento
Só considerar pronto quando a mudança estiver validada, documentada e registrada com o commit no padrão.
