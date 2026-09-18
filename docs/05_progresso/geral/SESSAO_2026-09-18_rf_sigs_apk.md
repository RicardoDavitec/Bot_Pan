# Sessão 2026-09-18 — RF3–RF5 SIGS, APK vc51, coluna SAMU

> Encerrada: 18/09/2026 12:02 · Branch: `main`  
> Espelho da linha 4 SAMU **RF1–RF5 `[x]`**

## Sumário executivo

Cadastro titular em três perfis (`PANIC` / `HEALTH` / `BOTH`); saúde/ambos exigem matrícula SIGS. **Busca SIGS** no web = proxy M2M SAMU (tipos TARM). APK VitaGuard **v2.10 vc51** alinhado ao cadastro (switch de saúde só em BOTH). Eventos ao Vivo: quadro **Interação com SAMU** saiu do header e virou coluna direita recolhível.

## Commits (hoje)

| Hash | Item |
|------|------|
| `2232fe9` | I6 SOS desktop sem GPS + cadastro no pedido |
| `51a6972` | **RF3–RF5** perfis SIGS + APK no código |
| `fd550f3` | Rótulo Busca SIGS |
| `c9eb4e7` | Fix JSX perfil BOTH (bundle APK) |
| `385b77d` | Plano RF5.P2 fechado |
| `2250d32` | Coluna Interação com SAMU no Eventos ao Vivo |
| *(este)* | SESSAO 18/09 |

## Problemas

| Sintoma | Causa / correção |
|---------|------------------|
| `createBundleReleaseJsAndAssets` | Ternário BOTH em `profile.tsx` sem `<>`; fragmento + `assembleRelease` |
| APK USB | Assinatura **debug** (`signing/keystore.properties` ausente) — `-r` pode falhar sobre Play |

## Artefato

`releases/mobile/apk/bot_pan_vitaguard_v2.10_vc51_18-09-26_11-28.apk` (gitignored)

## Próximas ações

1. Servidor: pull `main` + migrate Prisma `user_sigs_matricula` + compose.
2. USB: `adb install -r` do APK 11-28; se assinatura recusar, desinstalar antes.
3. UAT: cadastro Busca SIGS; Eventos ao Vivo coluna SAMU; SOS vs perfil.
4. Backup Windows se o operador quiser.
