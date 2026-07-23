# Pontos para discutir com a Infra

## Objetivo
Registrar, em ordem viva, as observações técnicas e dúvidas abertas que precisam ser validadas com a equipe de Infra.

## Como usar
- Acrescentar novos pontos conforme surgirem testes e evidências.
- Manter itens curtos, objetivos e rastreáveis.
- Preferir observações factuais com data, URL, porta ou serviço envolvido.

## Pontos atuais

### 1. Domínio público com conflito de redirecionamento
- `https://panico.franca.sp.gov.br` não está refletindo o Bot_Pan esperado.
- Há redirecionamento/conflito entre aplicações públicas.
- A rota `https://api-panico.franca.sp.gov.br/health` deve responder diretamente no backend, sem redirecionar para login.

### 2. Aplicação pública exposta
- A aplicação exposta publicamente foi observada como `simp_bot_pan`.
- Confirmar se esse stack ainda está ativo por intenção ou por resíduo de publicação.

### 3. DNS autoritativo
- Confirmar qual registro DNS autoritativo está ativo para `panico.franca.sp.gov.br`.
- Verificar se existe apontamento duplicado, legado ou herdado.

### 4. Proxy reverso
- Confirmar qual proxy está atendendo `80/443`.
- Verificar se a regra pública está apontando para a aplicação correta do Bot_Pan.

### 5. Rotas públicas esperadas
- Confirmar qual aplicação deve responder em `/`.
- Confirmar qual serviço deve responder em `/api/health`.
- Confirmar se a API deve ser publicada por proxy, host dedicado ou outra regra.

### 6. Cache e rota herdada
- Verificar se existe cache, regra antiga ou publicação anterior ainda ativa.
- Confirmar se há alguma montagem de proxy que redirecione para login em vez de health.

### 7. Portas internas
- Validar se o Bot_Pan deve continuar em `3690/3691` no servidor.
- Confirmar se as portas `3690/3691` pertencem a outro stack que ainda esteja publicado.

## Histórico rápido
- 2026-04-07: domínio público observando conflito de redirecionamento.
- 2026-04-07: `/api/health` redirecionando para `/login` na aplicação pública.

## Próximo passo
Atualizar este arquivo sempre que novas evidências forem coletadas, para manter a conversa com a Infra centralizada.