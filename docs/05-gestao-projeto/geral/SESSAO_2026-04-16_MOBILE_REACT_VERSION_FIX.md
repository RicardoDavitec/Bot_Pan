# 📋 Sessão de Trabalho — 2026-04-16

**Módulo:** Mobile — build APK  
**Data:** 2026-04-16  
**Status:** ⏳ Encerrada — validação no dispositivo pendente  
**Foco:** Diagnóstico e correção do crash de incompatibilidade de versões React no APK release

---

## Sumário Executivo

A sessão foi dedicada a corrigir o crash imediato do APK `paralelo` (`com.botaodopanico.app.qa`) no dispositivo físico. O erro era explícito no logcat:

```
Error: Incompatible React versions:
  - react:                  19.2.5
  - react-native-renderer:  19.1.0
```

O `react-native@0.81.5` tem o renderer hardcoded para `react@19.1.0`. Em monorepos npm, o root `node_modules` hospeita `react@19.2.5` (versão mais nova puxada por outras dependências transitivas). O Metro Bundler, ao gerar o bundle do APK release, resolvia `react` a partir do root e não do workspace `apps/mobile` — resultando no mismatch.

A correção definitiva foi aplicada em `apps/mobile/metro.config.js` usando `resolver.resolveRequest`, que intercepta a resolução **antes** do path-walking, forçando `react` e `react/*` ao `apps/mobile/node_modules/react@19.1.0`.

O APK foi gerado com sucesso (`BUILD SUCCESSFUL`). A instalação e validação no dispositivo ficaram pendentes para a próxima sessão.

---

## Diagnóstico Técnico

### Causa raiz
| Componente | Versão esperada | Versão resolvida pelo Metro |
|---|---|---|
| `react-native-renderer` (embutido no RN 0.81.5) | 19.1.0 | 19.1.0 |
| `react` (resolvido pelo Metro no bundle) | 19.1.0 | **19.2.5** ← erro |

O Metro seguia a ordem de `nodeModulesPaths`: `apps/mobile/node_modules` → `root/node_modules`. Como `react` existia em **ambos**, o Metro usava o primeiro encontrado — e na prática o root era resolvido primeiro por hoisting npm.

### Por que `extraNodeModules` não funcionou
`extraNodeModules` é um **fallback** — só é consultado se nenhum path-walking encontrar o módulo. Como `react@19.2.5` existia no root, o Metro encontrava-o antes e nunca chegava ao `extraNodeModules`.

### Solução aplicada
```js
// apps/mobile/metro.config.js
config.resolver.resolveRequest = (context, moduleName, platform) => {
  if (moduleName === 'react' || moduleName.startsWith('react/') || ...) {
    return { filePath: require.resolve(moduleName, { paths: [localNodeModules] }), type: 'sourceFile' };
  }
  return context.resolveRequest(context, moduleName, platform);
};
```
`resolveRequest` corre **antes** de qualquer path-walking, funcionando como override verdadeiro.

---

## Entregas da Sessão

### Arquivos modificados (não commitados)
| Arquivo | Mudança |
|---|---|
| `apps/mobile/metro.config.js` | Fix definitivo: `resolver.resolveRequest` para pinnar `react@19.1.0` |
| `apps/mobile/app.config.js` | `newArchEnabled: false` (desabilita New Architecture / Bridgeless) |
| `apps/mobile/app/_layout.tsx` | Simplificado ao mínimo (sem hooks) para isolar crash |
| `apps/mobile/package.json` | `react` e `react-dom` pinados em `19.1.0` explicitamente |
| `package.json` (root) | `overrides` para `react@19.1.0` e `react-dom@19.1.0` |
| `package-lock.json` | Atualizado após reinstalação |
| `apps/mobile/android/gradle.properties` | Ajuste menor de propriedades Gradle |

### Commit do dia
- `00abe16` — `feat: migrate expo mobile app and update build/install docs`

---

## Decisões Técnicas

1. **`resolver.resolveRequest` > `extraNodeModules`** — em monorepos, sempre usar `resolveRequest` para overrides de versão no Metro.
2. **New Architecture desabilitada** — `newArchEnabled: false` em `app.config.js` para compatibilidade com libs atuais.
3. **`_layout.tsx` simplificado temporariamente** — hooks (`useNotificationOpen`, `SafeAreaProvider`, auth) removidos para isolar o crash. Precisam ser restaurados após validação no dispositivo.

---

## Problemas e Bloqueios

| Problema | Status |
|---|---|
| Crash por incompatibilidade React versions | ✅ Corrigido (APK gerado) |
| `expo-router/entry-classic not found` (tentativa anterior com `disableHierarchicalLookup`) | ✅ Resolvido ao incluir root `node_modules` no `nodeModulesPaths` |
| Validação no dispositivo físico | ⏳ Pendente — APK pronto, não instalado |

---

## Próximas Ações

0. **Tarefa inicial de amanha (prioridade alta):** revisar e corrigir mensagens de commits anteriores fora do padrao para `<emoji> <tipo>(<escopo>): <mensagem-curta-pt-br-sem-acentos>_DD_MM_YY-hh_mm`.
1. **Instalar APK e validar no dispositivo:**
   ```powershell
   adb install -r "\\wsl$\Ubuntu\home\wsl\projetos\Bot_Pan\apps\mobile\android\app\build\outputs\apk\release\app-release.apk"
   adb shell am start -n com.botaodopanico.app.qa/com.botaodopanico.app.qa.MainActivity
   adb logcat -d | findstr /I "Incompatible React versions|FATAL|AndroidRuntime"
   ```
2. **Se crash resolvido:** restaurar `_layout.tsx` com hooks originais (`SafeAreaProvider`, `useNotificationOpen`, `getStoredToken`, `setUnauthorizedHandler`).
3. **Testar fluxo completo:** login, telas principais, botão de pânico.
4. **Commitar todas as alterações pendentes** com padrão conventional commits.

---

## Referências

- [metro.config.js](../../../../apps/mobile/metro.config.js)
- [app/_layout.tsx](../../../../apps/mobile/app/_layout.tsx)
- [app.config.js](../../../../apps/mobile/app.config.js)
- [Guia de compilação APK](../../03-compilacao/mobile/GUIA_COMPILACAO_INSTALACAO_APK_SEM_EXPO_GO.md)
