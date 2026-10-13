# Tentativa 2026-10-13 — e2e falha: SamuModule com import circular (S0)

## Contexto
`./scripts/deploy-s0-auditoria.sh` no VM067 apos pull de S0.P3–P5. Build das imagens, `migrate status/deploy` e seed OK.

## Falha
Etapa `npx jest`: 38 suites passaram, `test/app.e2e-spec.ts` falhou (8 testes):

```text
Nest cannot create the SamuModule instance.
The module at index [0] of the SamuModule "imports" array is undefined.
Scope [RootTestModule -> AppModule -> AuthModule -> ContactsModule]
```

## Causa
S0.P5 fez `ContactsModule` importar `SamuModule` (busca SIGS). Ciclo de arquivos:
`auth.module` → `contacts.module` → `samu.module` → `auth.module`. `ContactsModule` ja usava `forwardRef`, mas `SamuModule` importava `AuthModule` direto, que ainda era `undefined` na carga. O mesmo ciclo derrubaria o boot do backend em producao (o script parou antes do `up`).

## Mudanca
`apps/backend/src/integrations/samu/samu.module.ts`: `imports: [forwardRef(() => AuthModule)]`.

## Resultado
- Local: `tsc --noEmit` OK; `jest test/app.e2e-spec.ts` 8/8 (apos `prisma generate`, client local estava defasado)
- Servidor: reexecutar `./scripts/deploy-s0-auditoria.sh`

## Licao
Unit specs com modulos isolados nao pegam ciclo de `@Module`; o e2e (`AppModule` inteiro) e o gate. Ao adicionar import entre modulos de dominio, conferir se o destino importa de volta e usar `forwardRef` nos dois lados.
