# Contrato da API do backend — Bot_Pan

## Objetivo
Consolidar os endpoints observados no backend, os requisitos de autenticação e as convenções mínimas para consumo pelo web e pelo mobile.

## Base técnica
- NestJS
- Prisma
- Swagger em `/docs`
- Health check em `/health`

## Convenção geral
- Endpoints públicos: sem autenticação
- Endpoints protegidos: exigem `Authorization: Bearer <token>`
- Respostas de erro seguem o filtro global e a validação do `ValidationPipe`

## Endpoints públicos

### `GET /`
Retorna o status básico do backend.

Exemplo de resposta:
```json
{
  "ok": true,
  "service": "bot-pan-backend",
  "version": "0.1.0"
}
```

### `GET /health`
Executa verificação de saúde com consulta ao banco.

Exemplo de resposta:
```json
{
  "ok": true,
  "db": "ok",
  "service": "bot-pan-backend"
}
```

## Autenticação

### `POST /auth/login`
Login com email e senha.

Body esperado:
```json
{
  "email": "usuario@exemplo.com",
  "password": "senha123"
}
```

### `POST /auth/register`
Registro de novo usuário.

Body esperado:
```json
{
  "email": "usuario@exemplo.com",
  "cpf": "12345678901",
  "name": "Nome do Usuário",
  "password": "senha12345"
}
```

### `POST /auth/refresh`
Renova o access token.

Body esperado:
```json
{
  "refreshToken": "token-de-refresh"
}
```

### `POST /auth/logout`
Logout autenticado.

## Contrato de tokens
Resposta esperada de login, registro e refresh:
```json
{
  "accessToken": "eyJhbGc...",
  "refreshToken": "eyJhbGc...",
  "expiresIn": 900
}
```

## Origem do cadastro
O backend deve manter a origem do cadastro do usuário como dado de regra de negócio, para diferenciar entrada assistida e entrada livre.

### Origens previstas
- `ASSISTED_PANEL`
- `INVITED`
- `OPEN_APP`
- `SELF_REGISTERED`

### Nome no Prisma e no banco
- Nome no Prisma: `registrationSource`
- Nome físico na tabela `User`: `registration_source`
- O campo foi mapeado com `@map("registration_source")`

### Uso esperado
- Identificar pacientes cadastrados pela equipe.
- Identificar usuários que entraram espontaneamente pelo app.
- Permitir evolução futura de triagem, vínculo e governança.

## Usuários

### `POST /users`
Cria usuário protegido.

### `GET /users`
Lista usuários protegidos.

### `GET /users/:id`
Busca usuário por id.

### `PATCH /users/:id`
Atualiza usuário.

### `DELETE /users/:id`
Remove usuário.

## Contatos

### `POST /contacts`
Cria contato de emergência do usuário autenticado.

### `GET /contacts`
Lista contatos do usuário autenticado.

### `GET /contacts/:id`
Busca contato específico.

### `PATCH /contacts/:id`
Atualiza contato.

### `DELETE /contacts/:id`
Remove contato.

## Device tokens

### `POST /device-tokens`
Registra token de dispositivo.

### `GET /device-tokens`
Lista tokens do usuário autenticado e de seus contatos.

### `DELETE /device-tokens/:id`
Remove token do escopo do usuário autenticado.

### Campos principais
```json
{
  "ownerType": "USER|CONTACT",
  "ownerId": "string",
  "platform": "android|ios|web",
  "token": "string"
}
```

## Eventos de pânico

### `POST /panic-events`
Cria evento PANIC ou HEALTH do usuário autenticado.

### `GET /panic-events`
Lista eventos do usuário autenticado.

### `GET /panic-events/:id`
Busca evento específico.

### `PATCH /panic-events/:id/close`
Fecha evento de pânico.

### Campos principais do evento
```json
{
  "latitude": 0,
  "longitude": 0,
  "accuracyM": 0,
  "capturedAt": "2026-04-07T10:00:00.000Z",
  "eventType": "PANIC|HEALTH",
  "triggerMode": "DEFAULT|CAMOUFLAGE|HEALTH",
  "healthRiskProfile": "LOW|MEDIUM|HIGH",
  "audioUrl": "string",
  "audioDurationS": 30,
  "addressStreet": "string",
  "addressNeighborhood": "string",
  "addressCity": "string",
  "addressState": "string"
}
```

## Auditoria

### `POST /audit/logs`
Registra log de auditoria.

### `GET /audit/logs`
Lista logs do usuário autenticado.

### Campos principais
```json
{
  "action": "string",
  "entityType": "string",
  "entityId": "string",
  "metadata": {}
}
```

## Notificações

### `POST /notifications/logs`
Registra o resultado de uma notificação.

### `GET /notifications/logs?panicEventId=...`
Lista logs de notificação do usuário autenticado.

### Campos principais
```json
{
  "panicEventId": "string",
  "targetToken": "string",
  "success": true,
  "error": "string"
}
```

## Observações de uso
- O frontend deve tratar `401` como falha de autenticação.
- `404` indica recurso inexistente ou fora do escopo do usuário.
- `409` indica conflito de cadastro duplicado.
- `400` indica falha de validação de DTO.

## Próximo uso prático
Este contrato deve orientar a implementação do painel web, do app mobile e dos mocks locais enquanto a Infra continua em ajuste.