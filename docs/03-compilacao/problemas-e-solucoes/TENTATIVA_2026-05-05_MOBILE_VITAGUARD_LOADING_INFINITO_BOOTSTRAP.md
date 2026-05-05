# Tentativa tecnica: Vita Guard preso em loading inicial

- Data: 2026-05-05
- Escopo: Mobile APK (variante paralela `vitaguard`)
- Contexto: App instalado com sucesso no Android, mas ficou indefinidamente na tela branca com spinner e texto "Carregando...".

## 1) Tentativa executada
- Reproducao no APK release instalado em dispositivo fisico.
- Analise do fluxo de bootstrap em `apps/mobile/app/index.tsx`.

## 2) Falha ou resultado observado
- Sintoma: nao avancava para `/login` nem `/(tabs)`.
- Causa provavel isolada: excecao no bootstrap antes de concluir navegacao (leitura de storage/secure store ou chamada inicial), sem fallback global, mantendo spinner indefinidamente.

## 3) Mudanca aplicada
- Hotfix em `apps/mobile/app/index.tsx`:
  - `safeReplace()` para impedir navegacoes repetidas.
  - watchdog de 8s que redireciona para `/login` caso o bootstrap nao finalize.
  - `try/catch` abrangente no bootstrap inteiro com fallback obrigatorio para `/login` em falha.
- Objetivo: eliminar travamento infinito na tela inicial.

## 4) Proximo item do plano/checklist
- Gerar novo APK release da variante `vitaguard` com o hotfix.
- Reinstalar no dispositivo e validar fluxo minimo:
  - abertura do app
  - redirecionamento para login quando sem sessao
  - login manual
  - entrada na home

## 5) Comandos de validacao
```bash
cd /home/wsl/projetos/Bot_Pan/apps/mobile
npx tsc --noEmit
```

Resultado: `EXIT:0`.
