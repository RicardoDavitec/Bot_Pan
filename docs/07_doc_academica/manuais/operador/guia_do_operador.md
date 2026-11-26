---
id: operador
titulo: "Guia do Operador e do Admin Master"
perfil: OPERADOR
publico: false
versao_manual: 0.1.0-homologacao
status: homologacao
versao_minima_app: "2.29 (69)"
nivel_minimo: N1
superficies: [Painel]
atualizado_em: 2026-11-26
arquivo_fonte: docs/07_doc_academica/manuais/operador/guia_do_operador.md
changelog: docs/07_doc_academica/manuais/operador/CHANGELOG.md
rn: [RN-044]
sugs: []
revisores: []
fontes: _fontes.md
nome_app: "Sistema de Socorro Integrado PMF"
---

> **Documento restrito.** Uso da equipe da central. Não distribua.
> Em emergência, a pessoa liga **190** (Polícia) ou **192** (SAMU). O painel não substitui a ligação.

# Guia do Operador e do Admin Master

**Para quem é:** operador e admin master, no painel web.
**Tempo de leitura:** 8 minutos.

O painel só abre para esses dois papéis. Titular, contato e cuidador não entram aqui.

## 1. Fila de eventos

A tela ao vivo traz o título **EVENTOS:**. Ali está a fila do que está aberto.

No pedido em modo discreto, o operador vê a marca de camuflagem (RN-044). Quem vê essa marca não liga para o celular da pessoa.

<!-- ajuda: operador-fila -->
A fila se chama EVENTOS. Camuflagem aparece marcada para a central. Não ligue para o celular da pessoa.
<!-- /ajuda -->

## 2. Reconhecer e encerrar

Abrir o evento não é o mesmo que assumir o atendimento. Reconheça pelo comando da tela quando for atender.

Ao encerrar, o grupo recebe SMS e e-mail. O texto diz que a central encerrou e qual foi o motivo. O aviso lembra: se ainda houver risco, ligar **190** ou **192**.

## 3. Duas salas

No evento há a sala do **Portal Pânico**.

**Disponível a partir do nível N4**, e só com a integração do SAMU ligada. Aparece também **CHAT — Portal SAMU**. Se a integração estiver desligada, essa sala não entra. A pessoa deve ligar **192**.

<!-- ajuda: operador-salas -->
Portal Pânico é a sala da central com os contatos. Portal SAMU só no nível N4, com a integração ligada.
<!-- /ajuda -->

## 4. Nível de abrangência

O menu **Configurações** só aparece para o **Admin Master**. É ali que estão o cartão do nível (N1 a N4) e os segundos de áudio.

Só o Admin Master grava a troca de nível. O nível 1 pede confirmação: o texto avisa que esse nível não é recomendável e pede para confirmar o risco. A troca fica auditada.

O que cada nível liga, e por isso alguns menus somem:

- N1: pânico e camuflagem. Chat, saúde e gestão ativa ficam de fora.
- N2: entra o chat e a gestão ativa.
- N3: entra saúde, cuidador e o painel de saúde.
- N4: entra o SAMU, se a integração estiver ligada. O menu **Chat SAMU** segue essa condição.

A redução de nível passa a valer na gravação. Este guia não descreve prazo de carência: o código consultado não mostra uma espera.

## 5. SMS, escalonamento e importação

O canal padrão é o celular com chip **Algar**. A mensagem sai de um número comum. A **Twilio** é a alternativa, se o chip falhar ou se o canal padrão for trocado nas configurações.

Não responda ao usuário pelo SMS. Resposta por SMS ainda não existe.

O Admin Master define, em Configurações, o prazo de escalonamento do pânico e o da emergência médica, em segundos. Também liga ou desliga **Importar dados cadastrais do sistema SIGS**. Isso é o cadastro da saúde, não o chat do SAMU.

O caminho do SAMU no painel é o menu **Chat SAMU**, no nível N4 com a integração ligada.

## 6. Contas, estações, releases e auditoria

- **Usuários Pendentes de Aprovação:** a fila de quem pediu cadastro. A aprovação não tem prazo garantido.
- **Estações:** aparelhos ligados à operação.
- **Gestão de Releases:** operador e admin master. É dali que sai a versão do aplicativo. O download público continua na página **Download do App**, depois do login. Não publique o endereço direto do arquivo.

**Relatórios**, quando o portal completo está ligado, mostra os registros de auditoria do que a equipe fez no painel.

## 7. Áudio

Nas configurações do Admin Master estão os segundos de áudio do pânico (padrão **30**) e da saúde (padrão **45**). O intervalo aceito é de 5 a 180 segundos. A gravação no aplicativo usa o valor gravado ali. O operador não vê esse menu.

## 8. Perguntas frequentes

**O operador pode mudar o nível da cidade?**
Não. Só o admin master.

**O Portal SAMU sumiu.**
A cidade não está no N4 ou a integração está desligada. Oriente a ligação **192**.

**Posso encaminhar print do evento?**
Não. Local, áudio e dados do pedido ficam na equipe que atende.
