# Bot_Pan Mobile

## Objetivo
Mock inicial do aplicativo voltado para atendimento de emergência em saúde de pacientes de alto risco.

## Base criada
- [Mock visual mobile](public/index.html)

## Visualizar as telas no navegador

Na pasta `apps/mobile`:

```bash
npm run dev
```

Abra **http://127.0.0.1:3002/** (ou **http://localhost:3002/**).

Use a barra inferior (**Home**, **Login**, **Cadastro**, **Status**, **Histórico**) para alternar as telas do mock.

Para acessar de outra máquina na rede, use `npm run preview` e abra `http://<ip-da-maquina>:3002/`.

**Nota:** o mock tenta chamar `/health` e `/auth/register`. Em `127.0.0.1:3002` a base da API fica como `/api` relativa; sem proxy, o badge pode mostrar API offline, mas o layout das telas funciona para visualização.

## Direção
- botão do pânico como braço da plataforma;
- foco principal em atendimento de emergência em saúde;
- histórico, contatos e status do atendimento como partes do fluxo;
- pronto para futura evolução para app real.
