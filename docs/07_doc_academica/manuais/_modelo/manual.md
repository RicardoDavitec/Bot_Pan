---
id: exemplo-perfil
titulo: "Título do manual"
perfil: TITULAR_PANICO
publico: true
versao_manual: 0.1.0-homologacao
status: homologacao
versao_minima_app: "2.29 (69)"
nivel_minimo: N1
superficies: [APK, PWA]
atualizado_em: AAAA-MM-DD
arquivo_fonte: docs/07_doc_academica/manuais/exemplo-perfil/manual.md
modulos_comuns:
  - arquivo: _comum/cadastro-instalacao.md
    versao: 0.3.0
changelog: docs/07_doc_academica/manuais/exemplo-perfil/CHANGELOG.md
rn: []
sugs: []
revisores: []
fontes: _fontes.md
nome_app: "Sistema de Socorro Integrado PMF"
---

<!--
Modelo da F1.S1.P6. Copie a pasta para o perfil e apague este comentário.
perfil: TITULAR_PANICO | TITULAR_SAUDE | CONTATO_CONFIANCA | CUIDADOR | OPERADOR
publico: false só no Operador (D3, D21: rodapé sem caminho nem hash).
nivel_minimo: menor nível em que o manual inteiro vale (D31). Seção com nível maior leva o aviso do glossário.
superficies: APK, PWA, Painel, Impresso.
nome_app: provisório até a PEND-E (D11). No texto, escreva "o aplicativo".
Inclua, nesta ordem: a cláusula (_comum/clausula-homologacao.md), as seções 1 a 7
e, no Contato e no Cuidador, a seção 8 de boa conduta (D34) antes das perguntas frequentes.
O Titular inclui também _comum/aviso-celular-vigiado.md (D15).
Não publique link direto de arquivo do aplicativo (D18): o download fica na página
Download do App, depois do login.
-->

{{CLAUSULA_HOMOLOGACAO}}

# Título do manual

**Para quem é:** …
**Tempo de leitura:** …
**Nome do aplicativo neste guia:** o aplicativo ({{NOME_APP}}).

## 1. O que o aplicativo faz por você

## 2. Antes da emergência

## 3. Na emergência

## 4. O que acontece depois

## 5. Se não funcionar

Em emergência, ligue **190** (Polícia) ou **192** (SAMU). O aplicativo não substitui a ligação.

## 6. Privacidade

## 7. Cadastro, download, instalação e primeiros passos

{{MODULO_COMUM_CADASTRO}}

## 8. Normas e boa conduta no atendimento

<!-- Só Contato de Confiança e Cuidador (D34). Nos outros perfis, apague esta seção. -->

## 9. Perguntas frequentes

<!-- Nos manuais sem a seção 8, esta seção é a 8. -->
