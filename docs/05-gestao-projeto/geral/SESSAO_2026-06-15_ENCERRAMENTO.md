# Sessao 2026-06-15 — Encerramento

**Data:** 2026-06-15  
**Foco:** releases mobile (APK/AAB), centro de distribuicao, badlock login portal apos cadastro aprovado  
**Status ao encerrar:** APK universal vc11 versionado no remoto; correcao de auth/login commitada; validacao em producao pendente

---

## Sumario executivo

1. Mapeados artefatos mobile: AAB mais recente `bot_pan_vitaguard_v2.0_vc11` (11/06); APK comparavel nao estava arquivado (ultimo instalavel vc10, perdido do build).
2. Convertido AAB vc11 em APK universal via `bundletool` e versionado no git (`0b5155a`).
3. Sincronizado remoto com centro de distribuicao (portal `/portal/app`, admin `/admin/distribuicao`).
4. Investigado badlock: usuario SELF_REGISTERED aprovado nao acessa painel web com "email ou senha invalidos".
5. Implementada correcao: normalizacao de email no cadastro/login, busca case-insensitive legada, validacao de hash bcrypt, redefinir senha no admin, testes e2e.
6. Diagnostico com hashes reais: Lindisey — hash bate com `lindicey` (sem ponto), nao `lindicey.`; email com maiusculas; Lavinia — hash customizado (nao e `Trocar123!` legado).

---

## Commits da sessao

| Hash | Descricao |
|------|-----------|
| `0b5155a` | chore(release): apk universal vitaguard vc11 para rebase |
| *(esta sessao)* | fix(auth-web): login apos cadastro aprovado no portal |
| *(esta sessao)* | docs(geral): encerramento sessao 2026-06-15 |

---

## O que funcionou

| Item | Status |
|------|--------|
| Conversao AAB → APK universal (bundletool) | OK |
| Push APK vc11 para rebase em outra maquina | OK |
| Pull centro de distribuicao + portal ativo | OK (usuario confirmou) |
| Upload APK no painel admin para usuario ativo | OK (usuario confirmou) |
| Analise bcrypt hashes Lindisey/Lavinia | OK (causa parcial identificada) |

---

## Pendencias

| Item | Observacao |
|------|------------|
| Deploy backend/web com fix de auth | Apos push desta sessao |
| Lavinia testar login apos deploy | Redefinir senha se necessario |
| Lindisey testar `lindicey` sem ponto + email normalizado | Ou aguardar deploy |
| Validacao E2E portal: login → `/portal/app` → download APK → cadastro no app | Fluxo completo novo usuario |

---

## Decisoes e achados tecnicos

1. Fluxo legado `Trocar123!` + `mustChangePassword` permanece apenas para contatos `INVITED` (mobile); nao explica bloqueio de usuarios `SELF_REGISTERED` no web.
2. Mensagem "email ou senha invalidos" no web indica falha em `POST /auth/login` (nao e sessao/cache local).
3. APK intermediario `.apks` do bundletool nao deve ir para o git (mantido local).

---

## Proximas acoes

1. Deploy backend + web com commit de auth.
2. Admin redefinir senha de Lavinia se login ainda falhar; Lindisey testar sem ponto final na senha.
3. Novo usuario: signup → aprovacao ADMIN_MASTER → login portal → download APK → completar cadastro no app.
