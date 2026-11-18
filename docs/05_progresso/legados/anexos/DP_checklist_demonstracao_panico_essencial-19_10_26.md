# Anexo — Checklist: Demonstracao panico essencial

> Anexo do plano `demonstracao_panico_essencial-19_10_26-09_53.md` (Linha 7).
> Plateia: **portal + APKs**. Painel funcional em background, **nao projetado**.
> Evidencia: so este checklist.

## Prep (antes da plateia, sem narrar o painel)


| Item                        | Responsavel        | Nota                                                             |
| --------------------------- | ------------------ | ---------------------------------------------------------------- |
| Auto-aprovar Usuario panico | Config             | `autoApprovePanicSignup` (padrao ligado) — conferir e salvar     |
| Auto-aprovar Contato        | Config             | Ligar `autoApproveContactSignup` (padrao desligado) e **Salvar** |
| Logs / fila do painel       | Sistema            | Sem narracao; operador nao entra na plateia                      |
| Tres nomes do sistema       | Verbal na abertura | Botao do Panico / VitaGuard / Bot Pan                            |




## Elenco minimo


| Codigo | Papel                 | Aparelho      |
| ------ | --------------------- | ------------- |
| T      | Titular panico        | Celular + SMS |
| C1     | Contato (C2 opcional) | Celular + SMS |


APK alvo: **2.27 (68)**.

## Roteiro (9 passos = checklist)



### 1. Autenticacao e cadastro do usuario principal (portal)

1. Abrir portal → **Solicitar cadastro** → perfil **Usuario panico** → senha.
2. Com auto-aprovacao ligada: conta entra **ACTIVE** (ou SMS de aprovacao se política exigir).
3. Login no portal.



### 2. Baixar APK (portal de download)

1. Pos-login → **Download do App** → **Baixar APK**.



### 3. Instalar e configurar APK (titular)

1. Instalar (fontes desconhecidas se preciso) → abrir **VitaGuard**.
2. Login + Termos + permissoes (notificacoes, localizacao).
3. Preferencias basicas (atalho etc.); camuflagem **opcional** nesta fase (nao e obrigatoria no roteiro essencial).



### 4. Convidar contatos

1. Aba Contatos → convidar C1 (e C2 se houver) com celular real → SMS de convite.



### 5. Contato: SMS, cadastro, autorizacao

1. C abre SMS / link → cadastro (perfil **Contato**), preferencialmente com codigo/link de convite.
2. Com `autoApproveContactSignup` ligado: conta entra **ACTIVE** na hora (sem operador).
3. Se o checkbox estiver desligado: conta fica PENDING (fora do roteiro essencial).



### 6. Contato: APK, config, aceite do convite

1. Portal → Download → instalar APK → login → Termos → permissoes.
2. Preferencias (camuflagem no **contato** e cosmetico/local; o aviso ao contato **nao** e camuflado — RN-033 no titular).
3. **Apoio → Convites → Aceitar**.



### 7. Titular dispara pedido de socorro

1. T na home → pressiona botao → aguarda ~3 s (ou cancela se quiser mostrar) → evento criado.
2. Nao abrir painel na plateia.



### 8. Contato(s) reconhecem

1. C recebe push/SMS → abre o alerta no app.
2. Ver ≠ responder: depois toca **Estou indo ajudar** (ou **Nao posso atender agora**).



### 9. Titular encerra o pedido

1. T no APK desliga / encerra o alerta ativo (`close` no servidor).
2. Confirmar no APK que o evento ficou encerrado (sem narrar o painel).

---



## Checklist (9 itens)


| #   | Item                                                       | Passou | Falhou | Contornado | Observacao |
| --- | ---------------------------------------------------------- | ------ | ------ | ---------- | ---------- |
| 1   | Cadastro / autenticacao titular no portal                  | [x]    | [ ]    | [ ]        | PO 26/10/2026 11:56 |
| 2   | Titular baixa APK do portal                                | [x]    | [ ]    | [ ]        | PO 26/10/2026 11:56 |
| 3   | Titular instala e configura APK                            | [x]    | [ ]    | [ ]        | PO 26/10/2026 11:56 |
| 4   | Titular convida contato(s)                                 | [x]    | [ ]    | [ ]        | PO 26/10/2026 11:56 |
| 5   | Contato: SMS + cadastro + ACTIVE (checkbox auto-aprovacao) | [x]    | [ ]    | [ ]        | PO 26/10/2026 11:56 |
| 6   | Contato: APK + config + Aceitar em Apoio                   | [x]    | [ ]    | [ ]        | PO 26/10/2026 11:56 |
| 7   | Titular dispara socorro                                    | [x]    | [ ]    | [ ]        | PO 26/10/2026 11:56 |
| 8   | Contato reconhece no app                                   | [x]    | [ ]    | [ ]        | PO 26/10/2026 11:56 |
| 9   | Titular encerra no APK                                     | [x]    | [ ]    | [ ]        | PO 26/10/2026 11:56 |


**Aceite da fase:** itens **1–9** Passou (Contornado so se o PO aceitar na hora).

### Decisao PO

- Data: 26/10/2026 11:56

- [x] Sim — fase essencial OK · [ ] Nao

- Seguir para: [ ] Linha 8 estendida · [ ] OEM · [ ] Outro: _______________

