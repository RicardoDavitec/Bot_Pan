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
- [ ] Criar `.env.example`

### Dia 2
- [x] Criar `apps/backend`
- [x] Criar `apps/web`
- [x] Criar `apps/mobile`
- [x] Criar pastas de suporte em `docs/`

### Dia 3
- [ ] Definir scripts da raiz
- [x] Definir padrão de nomes de módulos
- [x] Definir padrão de DTOs e validação

### Dia 4
- [x] Preparar estrutura do backend
- [x] Preparar estrutura do Prisma
- [x] Preparar estrutura de testes

### Dia 5
- [x] Preparar documentação de arquitetura
- [x] Preparar documentação de setup
- [ ] Revisar checklist da semana

---

## Semana 2 — Backend base

### Dia 6
- [ ] Criar `main.ts`
- [ ] Aplicar `helmet`
- [ ] Aplicar CORS por ambiente

### Dia 7
- [ ] Criar request ID middleware
- [ ] Criar filtro global de exceções
- [ ] Criar helper seguro de erro

### Dia 8
- [ ] Criar `app.module.ts`
- [ ] Criar módulo Prisma
- [ ] Criar health check

### Dia 9
- [ ] Integrar Swagger
- [ ] Configurar `ValidationPipe`
- [ ] Revisar logs

### Dia 10
- [ ] Revisar segurança do backend
- [ ] Validar boot inicial
- [ ] Fechar pendências da semana

---

## Semana 3 — Domínio principal

### Dia 11
- [ ] Implementar auth
- [ ] Criar DTOs de login
- [ ] Criar base de autorização

### Dia 12
- [ ] Implementar users
- [ ] Criar DTOs de usuário
- [ ] Revisar seed inicial

### Dia 13
- [ ] Implementar contacts
- [ ] Criar DTOs de contatos
- [ ] Validar regras de vínculo

### Dia 14
- [ ] Implementar device tokens
- [ ] Revisar persistência
- [ ] Validar segurança do registro

### Dia 15
- [ ] Revisar integração do domínio
- [ ] Revisar banco
- [ ] Revisar checklist da semana

---

## Semana 4 — Fluxo principal

### Dia 16
- [ ] Implementar panic events
- [ ] Criar DTOs do evento
- [ ] Validar persistência

### Dia 17
- [ ] Implementar notifications
- [ ] Criar logs de envio
- [ ] Revisar resposta de sucesso/erro

### Dia 18
- [ ] Implementar auditoria básica
- [ ] Garantir rastreabilidade
- [ ] Validar eventos de negócio

### Dia 19
- [ ] Integrar banco e serviços
- [ ] Revisar relações
- [ ] Validar fluxo principal ponta a ponta

### Dia 20
- [ ] Fechar pendências da semana
- [ ] Registrar problemas encontrados
- [ ] Consolidar decisões

---

## Semana 5 — Interfaces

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
- [ ] Rodar testes unitários
- [ ] Rodar testes e2e
- [ ] Corrigir falhas críticas

### Dia 27
- [ ] Criar Docker
- [ ] Criar compose local
- [ ] Revisar variáveis de ambiente

### Dia 28
- [ ] Revisar observabilidade
- [ ] Revisar health e logs
- [ ] Revisar segurança final

### Dia 29
- [ ] Finalizar documentação por camada
- [ ] Finalizar quick start
- [ ] Finalizar troubleshooting

### Dia 30
- [ ] Fechar checklist de produção
- [ ] Consolidar release candidate
- [ ] Registrar lições aprendidas

---

## Encerramento
- [ ] Confirmar escopo cumprido
- [ ] Confirmar prazo máximo respeitado
- [ ] Confirmar documentação completa
- [ ] Confirmar prontidão para release
