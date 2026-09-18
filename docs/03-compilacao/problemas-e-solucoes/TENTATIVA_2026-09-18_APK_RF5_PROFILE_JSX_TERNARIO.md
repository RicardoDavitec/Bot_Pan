# Tentativa — APK VitaGuard vc51 (RF5) — JSX inválido em profile.tsx

- **Data:** 2026-09-18
- **Escopo:** `apps/mobile` · `npm run build:mobile:apk:vitaguard`
- **Checklist:** RF5.P2
- **Status:** **CORRIGIDO** (rebuild após o JSX)

## Tentativa

`createBundleReleaseJsAndAssets` falhou:

```
SyntaxError: apps/mobile/app/(tabs)/profile.tsx: Unexpected token, expected "," (546:8)
```

Causa: ternário `BOTH ? <View/> {healthModeEnabled ? …} : HEALTH ? …` com dois irmãos JSX sem fragmento.

## Mudança

Envolver o ramo BOTH em `<>…</>` e repetir `assembleRelease` (sem `prebuild --clean`).
