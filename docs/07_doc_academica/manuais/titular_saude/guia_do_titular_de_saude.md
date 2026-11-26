---
id: titular-saude
titulo: "Guia do Titular de Saúde"
perfil: TITULAR_SAUDE
publico: true
versao_manual: 0.1.0-homologacao
status: homologacao
versao_minima_app: "2.29 (69)"
nivel_minimo: N3
superficies: [APK, PWA, Impresso]
atualizado_em: 2026-11-26
arquivo_fonte: docs/07_doc_academica/manuais/titular_saude/guia_do_titular_de_saude.md
modulos_comuns:
  - arquivo: _comum/aviso-celular-vigiado.md
    versao: 0.1.0
changelog: docs/07_doc_academica/manuais/titular_saude/CHANGELOG.md
rn: []
sugs: []
revisores: []
fontes: _fontes.md
nome_app: "Sistema de Socorro Integrado PMF"
---

> **Documentação em fase de validação.** O sistema está em homologação e este material
> pode ser alterado sem aviso prévio. Se encontrar erros ou tiver sugestões, fale conosco
> pelo canal oficial: {{URL_CANAL_FEEDBACK}} (provisório: ricardodavid@franca.sp.gov.br).
> Em emergência, ligue **190** (Polícia) ou **192** (SAMU). Este guia não substitui o atendimento.

> **Se outra pessoa pode ver ou usar este celular,** leia este guia em um lugar reservado.
> O aplicativo tem um modo discreto. Antes de ligá-lo, peça orientação à central.
> Em emergência, ligue **190** (Polícia) ou **192** (SAMU).

# Guia do Titular de Saúde

**Para quem é:** para você, cujo cadastro é de saúde. Este guia vale a partir do **nível N3**.
**Tempo de leitura:** 7 minutos.
**Nome do aplicativo neste guia:** o aplicativo (Sistema de Socorro Integrado PMF). Na tela ele pode aparecer como **VitaGuard**.

**Disponível a partir do nível N3.** Abaixo disso, a central não opera o serviço de saúde. Se o seu pedido de cadastro for de saúde e a cidade estiver em N1 ou N2, espere a central. Em crise, ligue **192**.

## Em crise agora? Ligue antes de ler

- **192**: SAMU
- **190**: Polícia, se houver violência

O botão avisa pessoas. **Não substitui** o **192**.

---

## 1. O que o aplicativo faz por você

O pedido de saúde avisa os seus contatos de confiança, o cuidador vinculado e a central. O evento é do tipo saúde.

**Disponível a partir do nível N4.** A sala pode mostrar o **Portal SAMU** e o intercâmbio com o 192, e só se a integração com o SAMU estiver ligada. Se a cidade for N4 e essa ligação estiver desligada, o Portal SAMU não aparece. Nesse caso, ligue **192** você mesmo.

<!-- ajuda: saude-nivel -->
Saúde a partir do nível N3. O Portal SAMU só no N4, e só com a integração ligada. Sem isso, ligue 192.
<!-- /ajuda -->

## 2. Antes da crise

1. Confirme com a central que o seu perfil é **Usuário saúde** ou **Usuário pânico e saúde**.
2. Se o perfil for os dois, ligue no Perfil o **modo emergência de saúde**. A tela chama esse interruptor de modo de emergência de saúde. Ele vale para quem tem os dois serviços. Quem é só saúde já nasce nesse modo: o interruptor não aparece.
3. Escolha o **perfil de risco**: **Baixo**, **Médio** ou **Alto**. A tela pode escrever "Medio" sem acento. O pedido leva esse perfil.
4. Se a central usar o cadastro da saúde, a busca **SIGS** no Perfil traz os seus dados pelo CPF ou pelo nome. Se não houver cadastro, a tela avisa. Digitar o endereço no aplicativo não muda o cadastro da prefeitura nem do SUS.
5. Decida se o aplicativo pode gravar áudio (item 6).
6. Convide os contatos e confirme o cuidador com a central.

## 3. Na crise

1. Abra o aplicativo. A tela de saúde diz que o alerta assistencial está ativo e mostra o perfil de risco.
2. Toque em **Acionar emergência**. Não precisa segurar.
3. Você tem **3 segundos** para cancelar. Toque em cancelar se foi engano.
4. Se não cancelar, o pedido segue como evento de saúde.
5. Ligue **192** se a crise for grave. Não espere o aplicativo no lugar da ligação.

<!-- ajuda: saude-botao -->
Toque em Acionar emergência. Você tem 3 segundos para cancelar. Ligue 192 se a crise for grave.
<!-- /ajuda -->

No navegador (PWA), o pedido de saúde também existe, com a mesma contagem de 3 segundos. O modo cuidador no navegador ainda não existe.

## 4. O que acontece depois

1. Se você permitiu o áudio, a gravação da saúde começa em **45 segundos**. A central pode mudar esse número. O texto na tela usa o valor que estiver valendo. O padrão do pânico continua **30 segundos**.
2. A tela mostra quem foi avisado. Se ninguém for avisado, ligue **192**.
3. **Disponível a partir do nível N2.** A aba **Chat** é a sala com os contatos e a central (Portal Pânico).
4. **Disponível a partir do nível N4**, com a integração ligada. Na mesma área de chat pode aparecer **CHAT — Portal SAMU (192)**. O pedido ao SAMU devolve um **protocolo**. Guarde esse código para ditar ao telefone. Se o bloco disser que o Portal SAMU está indisponível neste nível, ligue **192**.

<!-- ajuda: saude-samu -->
O protocolo do SAMU só aparece no nível N4, com a integração ligada. Sem ele, ligue 192.
<!-- /ajuda -->

O relógio errado do celular não cancela o pedido.

## 5. Se não funcionar

- Sem internet ou sem aviso na tela: ligue **192**.
- Conta pendente de aprovação: ligue **192**.
- Cidade abaixo do N3: este fluxo não está disponível. Ligue **192**.
- N4 com o Portal SAMU apagado: a integração está desligada. Ligue **192**.

## 6. Privacidade

O áudio só grava se você permitir. O alerta funciona sem áudio. Você muda isso no Perfil.

<!-- ajuda: saude-audio -->
Na saúde, o áudio padrão é de 45 segundos. A central pode ajustar. Só a central e os seus contatos de confiança ouvem.
<!-- /ajuda -->

Dado de saúde é dado sensível. Não envie prints do pedido para grupos ou redes sociais.

## 7. Cadastro e instalação

O caminho é o mesmo do titular de pânico: site **panico.franca.sp.gov.br**, aprovação sem prazo garantido, download só na página **Download do App** depois de entrar. No perfil, escolha o de saúde se a central tiver autorizado. No iPhone, use o atalho do navegador. Não instale arquivo recebido de desconhecido.

## 8. Perguntas frequentes

**O aplicativo chama o SAMU sozinho?**
Só no nível N4, e só se a integração estiver ligada. Mesmo assim, ligue **192** na crise.

**Qual é a diferença para o pânico?**
O botão e o texto são de saúde, o perfil de risco vai no pedido e o áudio padrão é de 45 segundos. A central pode mudar a duração.

**Posso usar o modo discreto?**
Pode, com orientação da central. O aviso do início deste guia continua valendo.

## Cartão de bolso

> Crise de saúde: ligue **192**.
> No aplicativo, toque em **Acionar emergência**. Você tem 3 segundos para cancelar.
> O áudio, se você permitir, dura o tempo que a central definiu (padrão 45 segundos).
> Portal SAMU só no nível N4. Anote o protocolo.
> O QR da folha abre **panico.franca.sp.gov.br**. Não é o arquivo do aplicativo.
