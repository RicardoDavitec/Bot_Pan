# Anexo — Checklist e roteiro: Demonstracao panico basico estendida

> Anexo do plano `demonstracao_panico_basico_estendida-19_10_26-08_59.md` (Linha 8).
> Fase minima irma: `../../legados/anexos/DP_checklist_demonstracao_panico_essencial-19_10_26.md` (Linha 7, arquivada).
> Evidencia: **somente este checklist** (Passou / Falhou / Contornado). Sem video obrigatorio.
> Ambiente: producao em homologacao inicial; SMS real; dados so de teste; **painel na plateia**.

## Elenco

| Codigo | Papel | Cadastro | Aparelho / acesso |
|--------|-------|----------|-------------------|
| T | Titular panico | Usuario panico | APK VitaGuard |
| C1, C2 | Contatos | Contato / convite | APK cada um |
| O | Operador | admin | Painel web |
| A | Admin (aprovacao) | admin | Painel web |

Versao alvo do APK: **2.27 (68)** · Portal: `/portal/app` · Aviso de abertura: **Botao do Panico / VitaGuard / Bot Pan**.

## Roteiro (atos)

### Ato 0 — Preparacao

- [ ] APK no portal; O e A logados; 3 chips com SMS; checklist impresso/digital.

### Ato 1 — Cadastro do titular

1. Web: Solicitar cadastro → perfil **Usuario panico** → senha.
2. **A** aprova → **SMS real** (e e-mail se chegar).
3. T login no portal → **Download do App**.

### Ato 2 — Instalacao do titular

1. Baixar APK → instalar → abrir **VitaGuard**.
2. Login + Termos + permissoes (notificacoes, localizacao).
3. Home: aba **Saude**, titulo **VitaGuard**, botao de emergencia.

### Ato 3 — Rede de confianca (2 contatos)

1. APK de T: Contatos → convidar **C1** e **C2** (SMS real).
2. C1/C2: cadastro se preciso → aprovacao → portal → APK.
3. **Apoio → Convites → Aceitar**.

### Ato 4 — Toggle camuflagem (antes do disparo)

1. Em Preferencias / perfil de T: mostrar onde **liga e desliga** modo camuflado.
2. Nao disparar ainda; so confirmar o toggle.

### Ato 5 — Perfil contato

1. Em C1/C2: tela de “apenas contato de apoio” (sem botao de panico).

### Ato 6 — Socorro + chat + camuflagem (nucleo)

**Ciclo 1 — modo normal**

1. T (camuflagem **desligada**) dispara → janela ~3 s para cancelar → evento criado.
2. **O** no painel: evento ao vivo.
3. C1/C2: SMS/push → abrem (ver ≠ responder) → responder (**Estou indo** / **Nao posso**).
4. T ve status de aviso.
5. **Com evento aberto:** chat/sala T ↔ C ↔ O.
6. **O** encerra com motivo → SMS/e-mail ao grupo (assinatura pode ser **Bot Pan** + 190/192).

**Ciclo 2 — camuflagem (apos encerrar o 1o)**

7. T **liga** camuflagem → dispara de novo → mostrar UI/aviso discreto no lado do titular.
8. Contatos/operador conforme disponivel (aviso ao contato **nao** e camuflado).
9. Encerrar o 2o evento (se aberto).
10. T **desliga** camuflagem e mostra de volta o modo panico normal.

### Ato 7 — Fecho

1. Preencher a tabela abaixo.
2. Decisao do **portao OEM** (plano F4.S22.P1).

---

## Checklist dos 11 itens

| # | Item | Passou | Falhou | Contornado | Observacao |
|---|------|:------:|:------:|:----------:|------------|
| 1 | Cadastro T + SMS aprovacao + portal download | [ ] | [ ] | [ ] | |
| 2 | APK T instalado e logado (2.27/68) | [ ] | [ ] | [ ] | |
| 3 | Convites C1/C2 com SMS + aceite Apoio | [ ] | [ ] | [ ] | |
| 4 | APK C1 e C2 instalados | [ ] | [ ] | [ ] | |
| 5 | Toggle camuflagem visivel (ato 4) | [ ] | [ ] | [ ] | *informativo* |
| 6 | Disparo modo normal + painel ao vivo | [ ] | [ ] | [ ] | |
| 7 | Contatos veem e respondem no app | [ ] | [ ] | [ ] | |
| 8 | Chat **somente** com evento aberto | [ ] | [ ] | [ ] | |
| 9 | Encerramento operador + aviso ao grupo | [ ] | [ ] | [ ] | |
| 10 | 2o ciclo com camuflagem + volta ao modo normal | [ ] | [ ] | [ ] | |
| 11 | App morto Xiaomi (alarme com app fechado) | [ ] | [ ] | [ ] | *informativo; nao exige portao* |

Marcar **uma** coluna por linha (Passou **ou** Falhou **ou** Contornado).

---

## Portao OEM

| Condicao | Resultado |
|----------|-----------|
| Itens **1, 2, 3, 4, 6, 7, 8, 9, 10** = Passou | Portao **aberto** → prioridade forte Linha 6 (OEM) liberada |
| Qualquer desses Falhou sem Contornado aceito pelo PO | Portao **fechado** → listar bloqueios abaixo |
| Itens **5** e **11** | Nao bloqueiam |

### Decisao PO (preencher na demo)

- Data / hora: _______________
- Decisao: [ ] Sim · [ ] Sim com pendencias · [ ] Nao
- Pendencias aceitas (se houver): _______________
- Assinatura / registro: _______________

### Bloqueios (se portao fechado)

| Item # | O que falhou | Proximo passo |
|--------|--------------|---------------|
| | | |

---

## Registro rapido da execucao

| Campo | Valor |
|-------|--------|
| Data da demo formal | |
| APK versionName / versionCode | |
| Quem executou (T/C/O) | |
| Dry-run feito em | |
| Link/sessao docs (opcional) | |
