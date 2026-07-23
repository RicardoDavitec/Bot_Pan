# Checklist dia a dia — Bot_Pan

## Regras de execução
- Regime base: 8 horas por dia
- Prazo máximo: 6 semanas
- Elasticidade: até 10% apenas para fechamento de bloqueios críticos
- Toda decisão questionada segue como "sim"

---

## Semana 1 — Fundação

### Dia 1
- [x] Confirmar escopo final
- [x] Validar estrutura do repositório
- [x] Criar README raiz
- [x] Criar índice inicial de docs
- [x] Criar `.env.example`

### Dia 2
- [x] Criar `apps/backend`
- [x] Criar `apps/web`
- [x] Criar `apps/mobile`

### Dia 27
- [x] Consolidar Docker
- [ ] Validar compose local
- [ ] Revisar variáveis de ambiente
- [x] Criar pastas de suporte em `docs/`

### Dia 3
- [x] Definir scripts da raiz
- [x] Definir padrão de nomes de módulos
- [x] Definir padrão de DTOs e validação

### Dia 4
- [x] Preparar estrutura do backend
- [x] Preparar estrutura do Prisma
- [x] Preparar estrutura de testes

### Dia 5
- [x] Preparar documentação de arquitetura
- [x] Preparar documentação de setup
- [x] Revisar checklist da semana

---

## Semana 2 — Backend base

### Dia 6
- [x] Criar `main.ts`
- [x] Aplicar `helmet`
- [x] Aplicar CORS por ambiente

### Dia 7
- [x] Criar request ID middleware
- [x] Criar filtro global de exceções
- [x] Criar helper seguro de erro

### Dia 8
- [x] Criar `app.module.ts`
- [x] Criar módulo Prisma
- [x] Criar health check

### Dia 9
- [x] Integrar Swagger
- [x] Configurar `ValidationPipe`
- [x] Revisar logs

### Dia 10
- [x] Revisar segurança do backend
- [x] Validar boot inicial
- [x] Fechar pendências da semana

---

## Semana 3 — Domínio principal

### Dia 11
- [x] Implementar auth
- [x] Criar DTOs de login
- [x] Criar base de autorização

### Dia 12
- [x] Implementar users
- [x] Criar DTOs de usuário
- [x] Revisar seed inicial

### Dia 13
- [x] Implementar contacts
- [x] Criar DTOs de contatos
- [x] Validar regras de vínculo

### Dia 14
- [x] Implementar device tokens
- [x] Revisar persistência
- [x] Validar segurança do registro

### Dia 15
- [x] Revisar integração do domínio
- [x] Revisar banco
- [x] Revisar checklist da semana

---

## Semana 4 — Fluxo principal

### Dia 16
- [x] Implementar panic events
- [x] Criar DTOs do evento
- [x] Validar persistência

### Dia 17
- [x] Implementar notifications
- [x] Criar logs de envio
- [x] Revisar resposta de sucesso/erro

### Dia 18
- [x] Implementar auditoria básica
- [x] Garantir rastreabilidade
- [x] Validar eventos de negócio

### Dia 19
- [x] Integrar banco e serviços
- [x] Revisar relações
- [x] Validar configuração do Docker Compose
- [x] Subir backend no servidor remoto (porta 3690)
- [x] Subir frontend no servidor remoto (porta 3691)
- [x] Validar integração com banco de dados
- [x] Testar endpoints principais

### Dia 20
- [x] Fechar pendências da semana
- [x] Registrar problemas encontrados
- [x] Consolidar decisões

---

## Semana 5 — Interfaces

> Nota: esta seção detalha o backlog funcional da evolução das interfaces a partir dos mocks já existentes. O marco executivo da Semana 5 já foi fechado como prototipação e integração inicial; aqui ficam os itens que ainda precisam ser implementados no ciclo funcional.

### Dia 21
- [ ] Criar base do painel web
- [ ] Criar layout inicial
- [ ] Criar login web

### Dia 22
- [ ] Criar dashboard web
- [ ] Criar tela de usuários
- [ ] Criar tela de contatos

### Dia 23
- [ ] Criar telas de eventos e notificações
- [ ] Criar tela de auditoria
- [ ] Validar navegação

### Dia 24
- [ ] Criar base do mobile
- [ ] Criar login mobile
- [ ] Criar home mobile

### Dia 25
- [ ] Criar tela de pânico
- [ ] Criar tela de contatos
- [ ] Criar tela de histórico

---

## Semana 6 — Fechamento

### Dia 26


### Operações / Deploy (atualizações)
- [x] Adicionar workflow CI para build/push/deploy (`.github/workflows/ci-deploy.yml`)
- [x] Criar `scripts/deploy.sh` para deploy remoto e snapshots de backup
- [x] Otimizar `Dockerfile.backend` (prune de dev-deps e `HEALTHCHECK`)
- [x] Realinhar portas oficiais para `3690` (backend) e `3691` (frontend)
- [x] Atualizar endpoint móvel para `https://api-panico.franca.sp.gov.br`
- [ ] Revisar variáveis de ambiente
- [ ] Revisar health e logs
- [ ] Revisar segurança final

### Dia 29
- [ ] Finalizar documentação por camada
- [x] Finalizar quick start
- [x] Finalizar troubleshooting

### Dia 30
- [x] Fechar checklist de produção
- [x] Consolidar release candidate
- [x] Registrar lições aprendidas

---

## Encerramento
- [ ] Confirmar escopo cumprido
- [ ] Confirmar prazo máximo respeitado
- [ ] Confirmar documentação completa
- [ ] Confirmar prontidão para release
