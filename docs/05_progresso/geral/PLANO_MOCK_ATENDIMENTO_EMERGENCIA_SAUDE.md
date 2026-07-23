# Proposta de mock — atendimento de emergência em saúde de alto risco

## Objetivo
Definir um mock inicial para o aplicativo com foco em atendimento de emergência em saúde para pacientes de alto risco. O botão do pânico permanece como ação rápida, mas a experiência principal passa a apoiar o fluxo assistencial.

## Premissa de produto
O app não deve ser tratado apenas como um botão de pânico isolado. A proposta é representar um paciente com condição de risco elevado e permitir:
- acionamento rápido de emergência;
- identificação do contexto clínico;
- rastreabilidade do evento;
- apoio aos contatos e à equipe de resposta.

## Enquadramento de escopo
- O botão do pânico é um braço da plataforma de emergência em saúde.
- Violência contra a mulher e outras violências interpessoais entram como parte do contexto de saúde e proteção.
- O foco principal permanece no atendimento de pacientes em situação de alto risco.

## Público principal
- Paciente de alto risco
- Cuidador ou responsável
- Equipe de atendimento / suporte operacional

## Fluxo principal do mock
1. Abertura do app
2. Tela de identificação do paciente
3. Acesso à ação de emergência
4. Envio de alerta com contexto mínimo
5. Confirmação de acionamento
6. Exibição de status do atendimento
7. Histórico básico de acionamentos

## Telas sugeridas

### 1. Tela inicial
- Identidade visual do Bot_Pan
- Nome do paciente ou perfil ativo
- Botão principal de emergência
- Atalho para contatos e histórico

### 2. Tela do perfil de risco
- Nome do paciente
- Tipo de risco ou condição associada
- Observações rápidas
- Contato prioritário
- Localização aproximada, quando disponível

### 3. Tela de acionamento
- Botão de emergência destacado
- Aviso de confirmação para evitar acionamento acidental
- Opção de incluir áudio, localização e observação rápida

### 4. Tela de confirmação
- Mensagem de alerta enviado
- Tempo de resposta estimado ou status inicial
- Botão para acompanhar atendimento

### 5. Tela de acompanhamento
- Status do evento
- Linha do tempo simples
- Contatos notificados
- Registro de horário de abertura e encerramento

### 6. Tela de histórico
- Lista de eventos anteriores
- Data e hora
- Status final
- Observações resumidas

## Conteúdo mínimo do mock
- Nome do paciente
- Indicador de risco
- Botão de emergência
- Lista de contatos
- Histórico de eventos
- Status do atendimento

## Regras de design
- Priorizar simplicidade visual
- Usar linguagem direta e legível
- Exibir a ação principal acima de tudo
- Evitar excesso de opções na primeira versão
- Favorecer uso rápido em situação de stress

## Diretriz técnica para o mock
- Se a finalidade for apenas validar navegação e composição visual, HTML simples é suficiente.
- Se o objetivo for evoluir para painel e fluxo real com integração, o mock deve servir de base para uma futura migração para Next.js.

## Relação com o escopo do projeto
Este mock altera a leitura do produto:
- antes: botão do pânico como recurso principal;
- agora: atendimento de emergência em saúde como foco central, com botão do pânico como entrada rápida.

## Próximo passo sugerido
Transformar este plano em protótipo visual de baixa fidelidade antes de iniciar implementação formal da interface.