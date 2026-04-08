# Plano de execução — 2026-04-09

## Objetivo
Avançar o Bot_Pan até um estado de demonstração operacional, com foco em publicar a stack correta, validar os endpoints principais e deixar o MVP apto a mostrar o que já está funcionando.

## Premissas
- A maior incerteza continua sendo DNS/proxy e a publicação pública.
- O backend já possui os endpoints centrais definidos e com contrato documentado.
- O primeiro resultado esperado do dia é evidência objetiva, não só alteração de código.

## Meta do dia
Terminar a manhã com:
1. stack correta identificada e validada;
2. backend respondendo em `/` e `/health`;
3. Swagger acessível;
4. frontend abrindo e consumindo a API;
5. checklist de bloqueios atualizado.

## Roteiro da manhã

### 07:30 — Alinhamento rápido
- Confirmar o objetivo do dia.
- Abrir os documentos-base: [Plano de retomada](PLANO_RETOMADA_DEPLOY.md), [Checklist de corte](CHECKLIST_CUTOVER_172_21_31_167.md) e [Contrato da API](../geral/CONTRATO_API_BACKEND.md).
- Validar o que será tratado como sucesso e o que será tratado como bloqueio.

### 08:00 — Verificação de infraestrutura
- Confirmar resolução do domínio público.
- Confirmar rota atual do proxy.
- Verificar se o ambiente exposto é o Bot_Pan ou a stack legada.
- Registrar evidência curta do estado real.

### 08:45 — Subida/validação da stack
- Subir banco, backend e frontend na sequência correta.
- Validar saúde do banco.
- Validar `GET /` e `GET /health`.
- Validar `Swagger` em `/docs`.

### 10:00 — Smoke test do MVP
- Testar login.
- Testar listagem de usuários.
- Testar contatos.
- Testar criação/consulta de evento de pânico.
- Conferir auditoria e logs de notificação.

### 11:00 — Ajustes rápidos
- Corrigir falhas de ambiente, rota, CORS, seed ou bootstrap.
- Se houver bloqueio de Infra, documentar o bloqueio e manter o acesso interno funcional.
- Se houver falha de endpoint, corrigir e revalidar imediatamente.

### 11:30 — Fechamento da manhã
- Atualizar checklist e status do dia.
- Consolidar o que ficou pronto.
- Separar o que depende de Infra, o que depende de código e o que depende de dados.

## Ordem de prioridade
1. Publicação correta da stack.
2. Saúde do backend.
3. Swagger e endpoints públicos.
4. Fluxo autenticado mínimo.
5. Evidência documentada.

## Critério de sucesso da manhã
- A rota pública aponta para a stack correta.
- `/health` responde com banco ok.
- `/docs` abre.
- Pelo menos um fluxo autenticado funciona do início ao fim.
- O estado final do dia fica registrado em docs.

## Plano de contingência
Se a Infra não liberar o caminho público cedo:
- seguir com validação local e por IP/porta;
- manter o checklist de corte atualizado;
- capturar evidências do backend e do frontend mesmo sem corte final;
- não avançar para falso “release” sem rota confirmada.

## Resultado esperado
Ao fim da manhã, o projeto deve estar em estado de demonstração técnica, com clareza sobre o que já está operacional e o que ainda depende de correção externa.