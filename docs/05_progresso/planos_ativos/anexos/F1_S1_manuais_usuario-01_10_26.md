# F1.S1 - Onda 5 - Manual de usuario segmentado

> Produzir **apos** F2.S2 e F2.S3, para o manual nao nascer defasado.

## Por que cinco manuais e nao um

Cada perfil enxerga um sistema diferente. Em servico de emergencia, **manual unico e manual nao lido**.
O titular precisa de 2 paginas que ele leia **antes** da crise; o operador precisa de procedimento
operacional padrao.

| Entregavel | Arquivo | Publico | Formato |
|---|---|---|---|
| Titular Panico | `docs/06_manuais/MANUAL_TITULAR_PANICO.md` | vitima de violencia domestica | 1 pagina resumo + guia |
| Titular Saude | `docs/06_manuais/MANUAL_TITULAR_SAUDE.md` | paciente de alto risco e familia | guia + cartao de bolso |
| Contato | `docs/06_manuais/MANUAL_CONTATO.md` | rede de confianca | 1 pagina |
| Cuidador | `docs/06_manuais/MANUAL_CUIDADOR.md` | cuidador profissional | guia |
| Operador e Admin | `docs/06_manuais/MANUAL_OPERADOR.md` | servidor municipal | POP completo |

## Estrutura obrigatoria de cada manual

1. **O que este app faz por voce** - 3 frases, sem jargao
2. **Antes da emergencia** - cadastro, contatos, permissoes, teste
3. **Na emergencia** - passo a passo com foto de tela
4. **O que acontece depois** - quem e avisado, em que ordem, em quanto tempo
5. **Se nao funcionar** - contingencia explicita: **ligue 190 ou 192**
6. **Privacidade** - o que e gravado, quem ve, por quanto tempo
7. **Perguntas frequentes**

## Pontos que os manuais DEVEM explicar (derivados da auditoria)

| Tema | Por que entrou no manual | RN / SUG |
|---|---|---|
| Visualizar nao e reconhecer | Contato precisa saber que abrir a tela nao basta | SUG-025 |
| Status de entrega aos contatos | Vitima precisa saber ler "nao conseguimos avisar" | SUG-026 |
| Modo camuflagem | Push disfarcado ("A sua pizza esta a caminho!") - se nao explicado, assusta | RN-033 |
| Audio de 30 s | Consentimento informado: o aparelho grava o ambiente | RN-014 |
| Perfil de risco de saude | Titular HEALTH deve saber o que LOW, MEDIUM e HIGH mudam | RN-010 |
| Cuidador so ve HEALTH | Expectativa correta de escopo | RN-037 |
| Contato nao ve o passado | Explicar que o historico anterior ao vinculo e privado | RN-041 |
| Codigo publico do evento | Operador dita por telefone; digito verificador detecta erro | RN-028 |
| Relogio do aparelho | Pedir ao usuario manter data e hora automaticas | SUG-001 |
| Conta em analise | Titular PENDING nao aciona - orientar 190/192 | SUG-029 |

## Cartao de bolso (cadastro assistido)

Uma folha A5, impressa e entregue no ato:

```
BOTAO DO PANICO - Franca/SP          Codigo do titular: ______________

EM EMERGENCIA
1. Abra o app e mantenha o botao pressionado por 3 segundos
2. O aparelho grava 30 segundos do ambiente e envia sua localizacao
3. Seus contatos recebem SMS e aviso no celular

SE O APP NAO FUNCIONAR: ligue 190 (policia) ou 192 (SAMU)

Meus contatos: 1) ____________ 2) ____________ 3) ____________
```

## Checklist de qualidade

- [ ] Nenhum termo tecnico sem explicacao entre parenteses

## Decisões D27–D30 (F1.S1.P15, 16/10/2026)

| ID | Decisão | Efeito no manual / pendência |
|----|---------|------------------------------|
| **D27** | Endereço é **recomendado**, não obrigação absoluta: servidor não exige; no APK o formulário pede CEP, rua, número, bairro, cidade e UF, salvo se marcar **"NÃO quero informar…"**, com aviso de que o socorro pode demorar mais. | Fecha lacuna D26. Item 45 OK. Módulo comum 0.3.0. |
| **D28** | Contato se cadastra no mesmo fluxo público escolhendo perfil **Contato**; aceita convite em **Apoio → Convites**. | Fecha D16. Itens 25, 43, 44. |
| **D29** | Perfil Pânico: a aba do pedido de ajuda permanece rotulada **Saude**; o título da tela é **VitaGuard** (quando não está em modo saúde nem camuflagem). Não existe rótulo "Pânico" na aba. | Fecha D25 / item 47. |
| **D30** | Em homologação coexistem três nomes: **Botão do Pânico** (SMS/e-mail), **VitaGuard** (app) e **Bot Pan** (encerramento). O nome público ainda será definido. | Módulo comum avisa o usuário. Unificação de marca = **PEND-E** (prioridade **alta**). |

## Pendências locais do trabalho de manuais (letras)

| ID | Prioridade | Descrição | Refs |
|----|------------|-----------|------|
| PEND-A | média | SMS/e-mail de encerramento assinados **"Bot Pan"** enquanto a marca pública não estiver definida | item 15; D30 |
| PEND-B | alta | Conta em análise / PENDING: fluxo de vida deve orientar **190/192** (SUG-029); UI ainda falha em partes | item 8; amplia → PEND-F |
| PEND-D | média | APK **2.27 (68)** testada sem aceite formal | frontmatter do guia |
| **PEND-E** | **alta** | Três nomes em produção de teste: **Botão do Pânico**, **VitaGuard**, **Bot Pan** — unificar marca | D30; módulo 0.3.0 |
| **PEND-F** | alta | Tela/mensagem de **conta pendente** e mensagem **pós-cadastro** (`Solicitação enviada…`) **sem** orientação 190/192; amplia **PEND-B** | `signup-page.tsx:77`; `auth.service.ts` ("Conta pendente de aprovação"); `login.tsx` notice pending |

> PEND-C não usada neste pacote. Código datado (PEND-2026…) permanece em `docs/05_progresso/pendencias/`.
