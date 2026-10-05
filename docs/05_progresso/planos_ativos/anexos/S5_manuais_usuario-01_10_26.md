# S5 - Onda 5 - Manual de usuario segmentado

> Produzir **apos** S1 e S2, para o manual nao nascer defasado.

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
