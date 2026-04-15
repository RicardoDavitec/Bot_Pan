Scripts for Bot_Pan repository

- `backup_repo.sh` — backup repository to Windows E: drive at `E:\VS-WSL-Backup\Bot_Pan` (WSL mount `/mnt/e/VS-WSL-Backup/Bot_Pan`). Falls back to local `backups/` if mount missing.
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