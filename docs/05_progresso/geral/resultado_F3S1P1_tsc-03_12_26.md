# F3.S1.P1 — Compilacao local

Data da execucao: 2026-12-03 12:23. Registro deste arquivo: 2026-12-03 13:18. O P tinha ficado marcado dentro do commit `29f6c90`, que e o de F2.S3.P1. Este arquivo separa a evidencia.

- `npx tsc --noEmit` em `apps/mobile`: os arquivos deste ciclo nao acusaram erro. Permanecem erros anteriores em `app/buscar-cuidador.tsx` e `app/evento-salas.tsx`.
- `node scripts/test-ajuda-icone.mjs`: ok.
- `node scripts/test-filtros-alerta.mjs`: ok.
- `python3 scripts/manutencao/validar_registro.py .glpi/manutencao/registro-codigos.json --raiz .`: sem erro.
- `python3 scripts/manutencao/conferir_colocacao.py apps/mobile`: sem erro.
