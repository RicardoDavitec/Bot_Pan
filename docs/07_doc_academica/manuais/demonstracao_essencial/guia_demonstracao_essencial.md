---
id: demonstracao-essencial
titulo: "Demonstração essencial — Usuário pânico e Contato"
perfil: TITULAR_PANICO+CONTATO
publico: true
versao_manual: 0.1.0-homologacao
status: homologacao
versao_minima_app: "2.27 (68)"
atualizado_em: 2026-10-21
arquivo_fonte: docs/07_doc_academica/manuais/demonstracao_essencial/guia_demonstracao_essencial.md
modulos_comuns: []
changelog: docs/07_doc_academica/manuais/demonstracao_essencial/CHANGELOG.md
rn: [RN-014, RN-033, RN-041]
sugs: [SUG-025]
revisores: []
fontes: ../contato_de_seguranca/_fontes.md
---

> **Guia da demonstração essencial.** Vale só para os perfis **Usuário pânico** e **Contato**, com o aplicativo **VitaGuard 2.27**. Saúde, pânico e saúde, cuidador, operador e o painel de operação ficam fora deste roteiro.
>
> Em emergência de verdade, ligue **190** (Polícia) ou **192** (SAMU). O aplicativo não substitui a ligação.
>
> Folhas de impressão, uma por perfil: [Usuário principal](impressao/usuario_principal.html) e [Contato](impressao/contato.html). Abra no navegador e use Imprimir.



# Demonstração essencial — Usuário pânico e Contato

**Para quem é:** duas pessoas. Uma pede ajuda (**Usuário pânico**). A outra recebe o aviso (**Contato**).
**O que você precisa:** dois celulares **Android**, cada um com o número que será cadastrado, internet e um SMS que chegue nesse número.
**Nome na tela:** o site e as mensagens dizem **Botão do Pânico**. O aplicativo se chama **VitaGuard**.

Nesta demonstração a conta dos dois perfis fica **ativa na hora**. A mensagem esperada depois de **Solicitar cadastro** é:

**"Cadastro ativo. Faça login para acessar o portal em /portal/app."**

Se aparecer **"Solicitação enviada. Após aprovação, faça login para acessar o portal em /portal/app."**, a aprovação automática não está ligada. Pare e peça a quem conduz a demonstração para conferir as opções de cadastro antes de continuar. Não espere um operador na plateia.

O aplicativo **não está na loja**. Baixe só em **panico.franca.sp.gov.br**. Não instale arquivo enviado por desconhecido.

---



## 1. Usuário pânico — cadastro no site

No celular de quem vai **pedir ajuda**:

1. Abra o navegador e entre em **panico.franca.sp.gov.br**.
2. Toque em **Solicitar cadastro**.
3. Preencha **nesta ordem** (é a ordem da tela):
  1. **Nome completo**
  2. **Email**
  3. **CPF** (somente números, 11 dígitos, o CPF verdadeiro dessa pessoa)
  4. **Telefone celular** com DDD, o número **deste** celular
  5. **Perfil:** escolha **Usuário pânico**
  6. **Justificativa** (pode ficar em branco nesta demonstração)
  7. **Senha** com no mínimo 8 caracteres. Guarde em local seguro. Sem ela não entra no aplicativo.
4. Toque em **Solicitar cadastro**.
5. Confira a mensagem **Cadastro ativo**. Não há espera de operador neste roteiro.

Operador e administrador não se cadastram nesta tela. **Usuário saúde**, **Usuário pânico & saúde** e **Cuidador** existem na lista, mas **não** entram nesta demonstração.

## 2. Usuário pânico — baixar e instalar

Ainda no celular cadastrado:

1. Abra de novo **panico.franca.sp.gov.br** (ou o link do SMS, se um aviso de cadastro chegar).
2. Entre com o **e-mail** e a **senha** e toque em **Entrar**.
3. Você cai na página **Download do App**. Hoje só existe versão **Android**.
4. Toque em **Baixar APK**.
5. Na mesma página, toque em **Como instalar no Android** e siga o bloco que se abre.
6. Abra o arquivo baixado. Se o celular falar em **fontes desconhecidas**, toque em **Configurações**, permita a instalação **desta fonte** (o navegador) e volte em **Instalar**.
7. Se o **Play Protect** pedir confirmação, toque em **Instalar mesmo assim** só porque o arquivo veio do endereço oficial.
8. Toque em **Abrir**. O nome do aplicativo é **VitaGuard**.
9. Depois de instalar, desligue de novo a permissão de instalar de fontes desconhecidas.



## 3. Usuário pânico — primeiro acesso e configurações

1. Abra o **VitaGuard**.
2. Digite o **e-mail** e a **senha**.
3. Leia os **Termos de uso** (o link ao lado da caixa), marque a caixa e toque em **Entrar**.
4. Aceite as permissões que o celular pedir, em especial **Notificações** e **Localização**. Se perguntar sobre **gravar áudio** no alerta, leia e escolha. A demonstração segue com ou sem essa gravação.
5. Abra a aba **Configurações**.
6. Toque em **Gerenciar permissões de alerta**.
7. Em cada item em vermelho (**Negada ou pendente**), toque em **Permitir** ou **Configurar** e autorize na tela do celular. Toque em **Revisar** se quiser conferir o resto.
8. Toque em **<** para voltar.
9. Escolha se quer o **atalho flutuante** e ajuste as outras preferências. Camuflagem não faz parte deste roteiro.
10. No **endereço**, toque em **Importar dados** para trazer o cadastro da prefeitura, ou digite **CEP, rua, número, bairro, cidade e UF**. O que você salvar aqui **não altera** o cadastro da prefeitura. A opção **"NÃO quero informar dados cadastrais de endereço agora"** existe e **não é recomendada**: sem endereço o socorro pode demorar mais. Toque em **Salvar endereço**.



## 4. Usuário pânico — a tela de pedido de ajuda

1. Toque na aba **Saude**. O título da tela é **VitaGuard**. O botão grande diz **PÂNICO**. Não existe uma aba com o nome "Pânico".
2. O texto da tela avisa: em emergência, pressione o botão; você terá **3 segundos** para cancelar.
3. Pare aqui até o Contato estar pronto. O pedido de socorro é o passo 8.



## 5. Usuário pânico — convidar o Contato

No aplicativo de quem pede ajuda:

1. Abra a aba **Contatos**.
2. Informe o **nome** e o **celular** da pessoa que vai ser o Contato (o número do outro aparelho da demonstração).
3. Toque em **Enviar convite**.
4. Essa pessoa recebe um **SMS**. Olhe também a pasta de mensagens **ocultas** ou de spam: o aviso do sistema às vezes cai ali. O texto pede o cadastro e traz um link.



## 6. Contato — cadastro, instalação e aceite

No **outro** celular:

1. Abra o SMS (ou a pasta oculta) e toque no **link**. Se o link não abrir, entre em **panico.franca.sp.gov.br** e toque em **Solicitar cadastro**.
2. Se o link do convite abriu, a tela avisa: **"Você recebeu um convite. Após o cadastro, aceite o vínculo no aplicativo."**
3. Preencha na mesma ordem do passo 1. No **Perfil**, escolha **Contato**. Use o celular e o CPF **dessa** pessoa. Senha com no mínimo 8 caracteres.
4. Toque em **Solicitar cadastro** e confira **Cadastro ativo**.
5. Entre no site, baixe o **APK** e instale como nos passos 2 e 3. No primeiro acesso, aceite termos e permissões, em especial **Notificações**. Sem notificação, o aviso de socorro pode não aparecer.
6. Ajuste **Gerenciar permissões de alerta** e o endereço, como no passo 3.
7. Abra a aba **Apoio**. Em **Convites**, toque em **Aceitar** no convite de quem chamou você.
8. A aba **Saude** deste perfil **não** pede ajuda. Ela pode mostrar **"Você é apenas contato de apoio"**. Isso é o esperado. Quem pede ajuda é só o Usuário pânico.



## 7. Pedir socorro, responder e encerrar

Faça nesta ordem, com os dois aplicativos abertos e os dois celulares com internet.

1. No celular do **Usuário pânico**, aba **Saude**, toque no botão **PÂNICO**.
2. Aparece uma contagem de **3 segundos** e o botão **CANCELAR**. Espere a contagem acabar para o pedido ser enviado. Se tocar em **CANCELAR** antes, o pedido não sai.
3. No celular do **Contato**, abra o aviso (notificação ou SMS) e entre no alerta. **Abrir a tela não significa que você vai ajudar.**
4. Toque em **Estou indo ajudar**. A outra opção é **Nao posso atender agora**.
5. No celular do **Usuário pânico**, o botão passa a dizer **ENCERRAR ALERTA**. Toque nele para encerrar o pedido neste aplicativo.
6. Confira no aplicativo do Usuário pânico que o alerta não está mais ativo. Não é preciso abrir o painel de operação.

Se o aplicativo não abrir ou o aviso não chegar, **ligue 190 ou 192**. Responder o SMS com "estou indo" **ainda não funciona**: a resposta é só no aplicativo.