# Fluxo de commit e checklist operacional — Bot_Pan

## Objetivo
Padronizar a rotina de alteração, validação e registro no repositório com um fluxo simples, rígido e rastreável.

## Formato obrigatorio de commit
`<emoji> <tipo>(<escopo>): <mensagem-curta-pt-br-sem-acentos>_DD_MM_YY-hh_mm`

## Regras do padrao
- Usar conventional commits com tipo semantico internacional, como `feat`, `fix`, `docs`, `chore`, `refactor`.
- Incluir git emoji no inicio, alinhado ao tipo do commit.
- Mensagem curta em portugues-BR, sem acentos e sem caracteres especiais extras.
- Uma intencao principal por commit.
- Data e hora sempre no final no formato `DD_MM_YY-hh_mm`.

## Exemplos
- `✨ feat(backend): adicionar health check_09_04_26-14_30`
- `📝 docs(plano): atualizar checklist_09_04_26-15_05`
- `🐛 fix(mobile): corrigir abertura do botao_09_04_26-18_10`
- `♻️ refactor(estrutura): reorganizar documentos_09_04_26-19_42`

## Fluxo operacional recomendado
1. Entender a mudança.
2. Escolher o escopo principal.
3. Fazer a menor alteração possível.
4. Validar localmente.
5. Atualizar documentação se houver impacto.
6. Registrar tentativa técnica se houver erro ou bloqueio.
7. Executar commit com o padrão obrigatório.

## Checklist antes do commit
- [ ] Mudança tem objetivo único
- [ ] Build ou validação rodou quando aplicável
- [ ] Docs foram atualizadas se necessário
- [ ] Nenhuma alteração desnecessária ficou junto
- [ ] Mensagem do commit segue o formato com emoji, conventional commit e data/hora
- [ ] Data e hora estão corretas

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
