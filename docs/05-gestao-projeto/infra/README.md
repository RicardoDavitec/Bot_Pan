# Infraestrutura e migração — Bot_Pan

## Objetivo
Centralizar orientações de infraestrutura, migração, deploy e rollback do projeto.

## Documentos
- [Plano de migração para o servidor 172.21.31.167](PLANO_MIGRACAO_SERVIDOR_172_21_31_167.md)
- [Roteiro curto de migração](ROTEIRO_CURTO_MIGRACAO_SERVIDOR_172_21_31_167.md)
- [Roteiro de execução no servidor](ROTEIRO_EXECUCAO_SERVIDOR_172_21_31_167.md)
- [Guia de deploy no servidor](GUIA_DEPLOY_SERVIDOR_172_21_31_167.md) — estado atual, `git pull`, migrations e `docker-compose up/restart`
- [Plano de execução 2026-04-09](PLANO_EXECUCAO_2026-04-09.md)
- [Configuração de proxy 80/443](CONFIG_PROXY_80_443_172_21_31_167.md)
- [Topologia atual de domínios e portas](TOPOLOGIA_ATUAL_DOMINIOS_E_PORTAS.md)
- [Checklist de execução do realinhamento 3690/3691](CHECKLIST_EXECUCAO_REALINHAMENTO_3690_3691_2026-04-23.md)
- [Checklist de corte](CHECKLIST_CUTOVER_172_21_31_167.md)
- [Plano de retomada do deploy](PLANO_RETOMADA_DEPLOY.md)
- [Pontos para discutir com a Infra](PONTOS_PARA_DISCUTIR_COM_INFRA.md)
- [Comprovação do DNS público](../../03-compilacao/problemas-e-solucoes/TENTATIVA_2026-04-07_COMPROVACAO_DNS_PUBLICO_172_21_28_255.md)
- [Diagnóstico de alternância do DNS/proxy](../../03-compilacao/problemas-e-solucoes/TENTATIVA_2026-04-07_ALTERNANCIA_DNS_PROXY_ROUBO_ACESSO.md)

## Visão gráfica da situação do desenvolvimento

### 1. Panorama atual por camada

```mermaid
flowchart TB
	classDef done fill:#d1fae5,stroke:#059669,color:#064e3b;
	classDef progress fill:#fef3c7,stroke:#d97706,color:#92400e;
	classDef pending fill:#fee2e2,stroke:#dc2626,color:#7f1d1d;

	subgraph S1["Situação do desenvolvimento"]
		B["Backend NestJS + Prisma\nValidado com testes unitários e e2e"]
		W["Web administrativo\nEm construção"]
		M["Mobile de emergência\nEm construção"]
		I["Infraestrutura / deploy / DNS / proxy\nEm validação"]
		D["Documentação e execução operacional\nEm consolidação"]
	end

	B --> I
	B --> D
	W --> B
	M --> B

	class B done
	class W,M pending
	class I,D progress
```

### 2. Integração entre os módulos do sistema

```mermaid
flowchart LR
	Web["Web administrativo"]
	Mobile["App mobile de emergência"]
	Proxy["DNS público + proxy 80/443"]
	Backend["Backend NestJS"]

	subgraph Core["Módulos do backend"]
		AppModule["AppModule"]
		AuthModule["AuthModule"]
		UsersModule["UsersModule"]
		ContactsModule["ContactsModule"]
		DeviceTokensModule["DeviceTokensModule"]
		PanicEventsModule["PanicEventsModule"]
		NotificationsModule["NotificationsModule"]
		AuditModule["AuditModule"]
		PrismaModule["PrismaModule"]
		HealthController["HealthController"]
	end

	DB[(Banco de dados)]

	Web --> Proxy --> Backend
	Mobile --> Proxy --> Backend

	Backend --> AppModule
	AppModule --> AuthModule
	AppModule --> UsersModule
	AppModule --> ContactsModule
	AppModule --> DeviceTokensModule
	AppModule --> PanicEventsModule
	AppModule --> NotificationsModule
	AppModule --> AuditModule
	AppModule --> HealthController

	AuthModule --> PrismaModule
	UsersModule --> PrismaModule
	ContactsModule --> PrismaModule
	DeviceTokensModule --> PrismaModule
	PanicEventsModule --> PrismaModule
	PanicEventsModule --> AuditModule
	NotificationsModule --> PrismaModule
	NotificationsModule --> AuditModule
	AuditModule --> PrismaModule
	PrismaModule --> DB
```

### Leitura rápida do estado
- Backend central já está integrado como núcleo do sistema.
- Web e mobile ainda estão em fase de construção.
- Prisma é o ponto comum de persistência para os módulos operacionais.
- Audit e notifications dependem do núcleo de dados e da trilha de rastreabilidade.
- A camada de infraestrutura segue em validação por causa do DNS/proxy e do processo de corte.

### 3. Fluxo executivo ponta a ponta

```mermaid
flowchart TD
	U["Usuário final"] --> W["Web administrativo"]
	U --> M["App mobile de emergência"]

	W --> P["DNS público / Proxy 80/443"]
	M --> P
	P --> A["API NestJS"]

	subgraph API["Backend operacional"]
		AU["Auth"]
		US["Users"]
		CO["Contacts"]
		DT["DeviceTokens"]
		PE["PanicEvents"]
		NO["Notifications"]
		AC["Audit"]
		PR["Prisma / DB"]
		HC["Health"]
	end

	A --> AU
	A --> US
	A --> CO
	A --> DT
	A --> PE
	A --> NO
	A --> AC
	A --> HC

	AU --> PR
	US --> PR
	CO --> PR
	DT --> PR
	PE --> PR
	PE --> AC
	NO --> PR
	NO --> AC
	AC --> PR

	PR --> DB[(Banco de dados)]

	classDef core fill:#dbeafe,stroke:#2563eb,color:#1e3a8a;
	classDef infra fill:#f3e8ff,stroke:#7c3aed,color:#4c1d95;
	classDef user fill:#ecfccb,stroke:#65a30d,color:#365314;

	class U,W,M user
	class P infra
	class A,AU,US,CO,DT,PE,NO,AC,PR,HC core
```

Esse diagrama resume o caminho real de uso: o usuário acessa web ou mobile, passa pela camada pública de entrada, chega ao backend, e então os módulos operacionais gravam e consultam dados com rastreabilidade.

### 4. Domínio e controle do Docker Compose

> Há um único `docker-compose.yml`, mas ele organiza domínios operacionais distintos dentro da mesma stack.

| Serviço | Domínio operacional | Âmbito de ação | Âmbito de controle | Exposição |
| --- | --- | --- | --- | --- |
| `proxy` | Borda / entrada pública | Recebe tráfego, encaminha rotas e concentra a entrada do sistema | Controle de acesso, roteamento e camada TLS/encaminhamento | Porta 3690 no host atual |
| `frontend` | Aplicação web administrativa | Entrega a interface do painel e consome o backend | Controle da experiência administrativa e do fluxo web | Portas 3691 e 3692 no host |
| `backend` | Núcleo de negócio | Aplica autenticação, usuários, contatos, tokens, eventos, notificações, auditoria e health check | Controle das regras do sistema e das integrações internas | Serviço interno do compose, exposto ao proxy |
| `db` | Persistência de dados | Armazena estado, consultas e histórico operacional | Controle de dados transacionais e integridade da base | Porta 5532 no host, com acesso interno principal pela rede do compose |

```mermaid
flowchart LR
	subgraph EDGE["Domínio de borda / controle de entrada"]
		PX["proxy\nroteamento e entrada pública"]
	end

	subgraph APP["Domínio de aplicação / controle funcional"]
		FE["frontend\npainel administrativo"]
		BE["backend\nregra de negócio"]
	end

	subgraph DATA["Domínio de dados / controle de persistência"]
		DB["db\nPostgreSQL"]
	end

	USER["Usuário / operação"] --> FE
	USER --> PX
	PX --> FE
	PX --> BE
	FE --> BE
	BE --> DB

	classDef edge fill:#f3e8ff,stroke:#7c3aed,color:#4c1d95;
	classDef app fill:#dbeafe,stroke:#2563eb,color:#1e3a8a;
	classDef data fill:#dcfce7,stroke:#16a34a,color:#14532d;

	class PX edge
	class FE,BE app
	class DB data
```

Leitura prática:
- a borda controla o acesso e a entrada pública;
- a aplicação controla as regras e interfaces;
- os dados controlam a persistência e o histórico;
- o compose é a unidade de orquestração, mas não mistura os domínios de responsabilidade.

## Observação
Este diretório deve concentrar procedimentos operacionais com foco em execução segura e reversão rápida.
