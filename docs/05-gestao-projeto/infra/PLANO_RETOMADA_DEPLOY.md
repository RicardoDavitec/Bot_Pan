# Plano de retomada do deploy

## Objetivo
Preparar a retomada do deploy do Bot_Pan quando a Infra estabilizar DNS, proxy e publicação pública.

## Estado atual
- Backend validado com testes unitários e e2e passando
- Contrato da API documentado
- Mocks web e mobile criados
- DNS público e proxy já diagnosticados
- Acesso externo ainda depende de validação final da Infra
- O domínio público apresenta conflito de redirecionamento e está servindo a aplicação simp_bot_pan nas portas 3690/3691

## Evidência pública observada
- `http://panico.franca.sp.gov.br` redireciona para HTTPS
- `https://panico.franca.sp.gov.br` responde com redirecionamento em conflito
- `https://panico.franca.sp.gov.br/api/health` redireciona para `https://panico.franca.sp.gov.br/login`
- A aplicação exposta publicamente é a `simp_bot_pan`

## Leitura técnica
- A publicação pública ainda não está refletindo o contrato do backend Bot_Pan na rota esperada
- O domínio está em conflito de redirecionamento e expõe a `simp_bot_pan`
- A rota `/api/health` não está chegando ao backend Bot_Pan e cai em `login` na aplicação pública
- A retomada do deploy precisa considerar essa divergência antes do corte final

## Condições para retomar
1. DNS autoritativo apontando para o destino correto
2. Proxy público sem alternância de origem
3. Backend local e no servidor respondendo em `/health`
4. Frontend respondendo em 3791
5. Caminho de rollback conhecido e preservado
6. Rotas públicas do domínio alinhadas com o serviço correto

## Sequência de retomada
### 1. Validar Infra
- Confirmar resolução de `panico.franca.sp.gov.br`
- Confirmar HTTP/HTTPS públicos
- Confirmar ausência de erro 500 no proxy

### 2. Validar stack do servidor
- Confirmar containers ativos
- Confirmar backend saudável
- Confirmar frontend acessível

### 3. Revalidar fluxo ponta a ponta
- Login
- Dashboard
- Usuários
- Contatos
- Eventos de pânico
- Auditoria

### 4. Registrar evidência
- Capturar status final
- Atualizar checklist de produção
- Consolidar lições aprendidas

## Rollback
- Reverter proxy para estado anterior
- Reverter compose se necessário
- Manter acesso interno por IP/porta enquanto a publicação pública é corrigida

## Critério de encerramento
- Domínio público estável
- Stack acessível sem alternância
- Fluxo principal validado
- Documentação final atualizada
