# Changelog

Todas as mudanças relevantes deste repositório serão registradas aqui.

## [Unreleased]
### Added (Backend)
- Criação automática de `User` com `registrationSource: INVITED` ao cadastrar/atualizar `EmergencyContact` sem vínculo explícito.

### Added (Mobile)
- Auto-login silencioso no bootstrap via `POST /auth/device-signin` usando token seguro em `expo-secure-store`.
- Provisionamento de token de auto-login por dispositivo após login/cadastro via `POST /auth/device-signin-token`.
- Novo utilitário `lib/device-signin.ts` para `deviceIdentifier`, metadados de app/dispositivo e gestão de token seguro.

### Changed (Mobile)
- Registro de push token agora envia metadados de dispositivo (`deviceIdentifier`, `appVersion`, `deviceName`) quando disponível.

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
