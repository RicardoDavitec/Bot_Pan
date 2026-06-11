---
name: empacotar-apk
description: "Alias do fluxo de APK release do mobile Bot_Pan. Use quando o usuario pedir empacotar APK; siga o skill build-mobile (build no WSL, adb install no PowerShell Windows)."
argument-hint: "Informe variante (paralelo/mainline/vitaguard)."
---

# Skill: empacotar-apk

Sinonimo operacional de **`build-mobile`** para geracao de APK release.

Siga integralmente o skill [`build-mobile`](../build-mobile/SKILL.md):

- Gerar APK no **WSL** com `./scripts/build-mobile-apk.sh`
- Entregar comando **`adb install -r`** com caminho Windows completo para **PowerShell**
- **Nao** instalar via adb no WSL
