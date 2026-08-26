Scripts for Bot_Pan repository

- `backup_repo.sh` — backup para o drive **F:** em `F:\VS-WSL-Backup\Bot_Pan` (WSL: `/mnt/f/VS-WSL-Backup/Bot_Pan`). Fallback **E:** so se F: nao estiver montado; senao `backups/` local.
- `run_full_release_test.sh` — orchestrator: runs backup, optional env checks and smoke tests. Mobile build is handled by the mobile project; call mobile build scripts from their project folder.

Usage:
```bash
cd /home/wsl/projetos/Bot_Pan/scripts
chmod +x *.sh
./run_full_release_test.sh
```

Notes:
- Backup target is explicit per user request.
- The skill that executes backups should be invoked from the `Bot_Pan` project root so the produced backup names and placement are correct.