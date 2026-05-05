# Changelog

Todas as mudanças relevantes deste repositório serão registradas aqui.

## [Unreleased]

## [0.2.0] - 2026-05-05
### Added (Backend)
- Tabela `Device` no schema Prisma com campos de configuração (permissões, camouflage, health mode) e suporte a multi-dispositivo (1 usuário : N dispositivos).
- Módulo `DevicesModule` com endpoint `POST /devices/sync` para upsert de dispositivo via `deviceIdentifier`.
- Campos `signinTokenHash` e `signinTokenExpiresAt` em `Device` para auto-login seguro.
- Endpoint autenticado `POST /auth/device-signin-token` para registrar/rotacionar token de dispositivo.
- Endpoint público `POST /auth/device-signin` para auto-login via token armazenado em SecureStore (sem senha).
- `DeviceSigninDto` e `RegisterDeviceSigninTokenDto` com validação via class-validator.

### Changed (Backend)
- `DeviceToken` agora possui relação opcional com `Device` (campo `deviceId`).
- `PanicEvent` agora registra `eventType`, `triggerMode` e `deviceId` para rastreabilidade.
- `PanicNotificationLog` enriquecido com `targetUserId`, `targetContactId`, `platform` e `attemptType`.
- Serviço `DeviceTokensService` atualiza/resolve `Device` automaticamente quando `deviceIdentifier` é fornecido.
- Serviço `PanicEventsService` propaga `deviceId` ao registrar evento de pânico.

## [0.1.0] - 2026-04-02
### Added
- Primeira consolidação documental do projeto Bot_Pan.
