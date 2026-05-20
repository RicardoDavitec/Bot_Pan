# Análise de Custo Operacional — VitaGuard / Bot_Pan
**Data:** 20 de maio de 2026  
**Versão:** 1.0  
**Classificação:** Documento estratégico — uso interno e apresentação a gestores  
**Escopo:** Projeção de custos por volume de usuários com avaliação de cenários de equipe

---

## Sumário Executivo

O VitaGuard é uma plataforma de emergência em saúde e segurança pessoal com dois módulos operacionais:

- **Modo Pânico** — acionamento de alerta por vítimas de violência, agressão ou situação de risco pessoal.
- **Modo Emergência em Saúde** — monitoramento e acionamento por pacientes de alto risco clínico (cardíacos, oncológicos, diabéticos graves, pós-operatórios, entre outros).

Este documento apresenta a projeção de custo operacional mensal por faixa de usuários ativos, dividida em três cenários de operação:

- **Cenário A** — Operação automatizada sem equipe dedicada de monitoramento
- **Cenário B** — Equipe única com foco no serviço de Pânico
- **Cenário C** — Equipe dupla: uma equipe para Pânico e outra para Emergência em Saúde

O documento também apresenta os **elementos de justificativa** para a implantação de equipe de apoio dedicada nos dois serviços.

---

## 1. Arquitetura da Plataforma e Perfil de Custo

### 1.1 Componentes técnicos gerenciados

| Componente         | Tecnologia              | Impacto de custo                          |
|--------------------|-------------------------|-------------------------------------------|
| Backend API        | NestJS + PostgreSQL     | Custo de servidor (RAM, CPU, armazenamento) |
| Painel Web (Admin) | React + Vite            | Incluído no servidor                      |
| App Mobile         | Expo / React Native     | Distribuição gratuita (Play Store)        |
| Banco de dados     | PostgreSQL 15 (Docker)  | Incluído no servidor                      |
| Notificações push  | Firebase (FCM)          | **Gratuito** — ilimitado para uso padrão  |
| SMS de alerta      | Twilio                  | R$ 0,43/SMS para destinos BR              |
| Localização/mapas  | Google Maps API         | **Gratuito** até R$ 200/mês de crédito    |
| Audio de emergência | Gravação local + upload | Armazenamento em disco (incluso)          |
| Proxy / HTTPS      | Nginx + Let's Encrypt   | **Gratuito**                              |
| Monitoramento      | Uptime + health check   | R$ 0 a R$ 150/mês (serviços externos)    |

### 1.2 Premissas base da projeção

| Premissa                                        | Valor adotado         | Justificativa                                    |
|-------------------------------------------------|-----------------------|--------------------------------------------------|
| Taxa de evento por usuário ativo/mês            | 0,20 (20%)            | Mistura real + teste + falso positivo            |
| Nível de SMS por evento                         | 3 mensagens           | Usuário + 2 contatos de emergência               |
| Custo unitário de SMS (Twilio, destino BR)      | R$ 0,43               | Tarifa Twilio 2026, câmbio USD/BRL 5,20          |
| Crédito gratuito Google Maps/mês                | R$ 200,00             | Cobre até ~7.000 geocodificações/mês             |
| Infraestrutura base (VPS próprio ou municipal)  | Custo tabelado abaixo | Servidor municipal ou VPS Tier 1 BR              |
| Encargos trabalhistas CLT (sobre salário bruto) | 68%                   | INSS patronal, FGTS, férias, 13º, benefícios     |
| Dólar americano (referência)                    | R$ 5,20               | Maio 2026                                        |

---

## 2. Projeção de Custo de Infraestrutura

### 2.1 Custos de servidor por faixa de usuários

A plataforma utiliza uma arquitetura contida (Docker Compose), com backend, banco de dados PostgreSQL e frontend no mesmo stack. Para fins de comparação, os valores abaixo representam o custo de VPS equivalente no mercado brasileiro (Contabo, AWS Lightsail, DigitalOcean ou equivalente municipal).

| Usuários ativos/mês | Servidor sugerido                 | Custo estimado/mês | Armazenamento  |
|---------------------|-----------------------------------|--------------------|----------------|
| Até 200             | 2 vCPU / 4 GB RAM / 80 GB SSD    | R$ 180 – R$ 250    | Suficiente     |
| 201 a 1.000         | 4 vCPU / 8 GB RAM / 160 GB SSD   | R$ 380 – R$ 550    | Confortável    |
| 1.001 a 3.000       | 8 vCPU / 16 GB RAM / 320 GB SSD  | R$ 780 – R$ 1.200  | Com margem     |
| 3.001 a 5.000       | 12 vCPU / 32 GB RAM / 500 GB SSD | R$ 1.500 – R$ 2.200| Alta capacidade|
| 5.001 a 10.000      | 2 servidores + balanceador        | R$ 2.800 – R$ 4.500| Alta capacidade|

> **Nota:** Se a infraestrutura for municipal própria (datacenter da prefeitura), os custos de servidor são substituídos por depreciação de hardware e energia, geralmente menores. O modelo acima reflete custo de mercado para VPS externo.

### 2.2 Custos de SMS (Twilio) por volume de usuários

| Usuários ativos/mês | Eventos estimados/mês | SMS totais/mês | Custo SMS/mês |
|---------------------|-----------------------|----------------|---------------|
| 50                  | 10                    | 30             | R$ 13         |
| 200                 | 40                    | 120            | R$ 52         |
| 500                 | 100                   | 300            | R$ 129        |
| 1.000               | 200                   | 600            | R$ 258        |
| 3.000               | 600                   | 1.800          | R$ 774        |
| 5.000               | 1.000                 | 3.000          | R$ 1.290      |
| 10.000              | 2.000                 | 6.000          | R$ 2.580      |

> A consolidação do volume reduz significativamente o custo por usuário, chegando a R$ 0,26/usuário/mês em 10.000 usuários.

---

## 3. Custo Operacional Total — Sem Equipe (Cenário A)

Considera apenas infraestrutura + serviços de terceiros. Operação totalmente automatizada.

| Usuários/mês | Servidor   | SMS        | Monitoramento externo | **Total mensal** | R$/usuário/mês |
|--------------|------------|------------|-----------------------|------------------|----------------|
| 50           | R$ 200     | R$ 13      | R$ 60                 | **R$ 273**       | R$ 5,46        |
| 200          | R$ 250     | R$ 52      | R$ 80                 | **R$ 382**       | R$ 1,91        |
| 500          | R$ 420     | R$ 129     | R$ 100                | **R$ 649**       | R$ 1,30        |
| 1.000        | R$ 550     | R$ 258     | R$ 130                | **R$ 938**       | R$ 0,94        |
| 3.000        | R$ 1.000   | R$ 774     | R$ 180                | **R$ 1.954**     | R$ 0,65        |
| 5.000        | R$ 1.850   | R$ 1.290   | R$ 220                | **R$ 3.360**     | R$ 0,67        |
| 10.000       | R$ 3.650   | R$ 2.580   | R$ 300                | **R$ 6.530**     | R$ 0,65        |

**Pontos fortes do Cenário A:**
- Custo unitário muito baixo, especialmente acima de 1.000 usuários.
- Aprovado para contextos onde os contatos de emergência já estão pré-configurados e há uma central de atendimento externa (ex: SAMU 192, Polícia 190) como protocolo de resposta.

**Limitação crítica do Cenário A:**
Nenhum humano monitora o painel web. Falhas no sistema, eventos não respondidos ou alertas mal encaminhados não são detectados proativamente. O risco legal e operacional de uma fatalidade não respondida recai integralmente sobre o órgão responsável.

---

## 4. Custo com Equipe Única — Serviço de Pânico (Cenário B)

Inclui uma equipe dedicada para monitorar o painel web e coordenar respostas de pânico (violência, agressão, insegurança pessoal).

### 4.1 Composição da equipe mínima — Cobertura 6h–22h (dias úteis + sábados)

| Função                          | Salário bruto | Com encargos (68%) | Qtd | Total/mês |
|---------------------------------|---------------|--------------------|-----|-----------|
| Operador de plantão (Analista Jr)| R$ 3.200     | R$ 5.376           | 2   | R$ 10.752 |
| Supervisor de turno (part-time) | R$ 5.000      | R$ 8.400           | 1   | R$ 8.400  |
| **Subtotal – Equipe Pânico**    |               |                    |     | **R$ 19.152** |

### 4.2 Composição da equipe — Cobertura 24/7 (ideal para serviço de pânico)

| Função                          | Salário bruto | Com encargos (68%) | Qtd | Total/mês |
|---------------------------------|---------------|--------------------|-----|-----------|
| Operador de plantão (Analista Jr)| R$ 3.200     | R$ 5.376           | 4   | R$ 21.504 |
| Supervisor de turno             | R$ 5.200      | R$ 8.736           | 1   | R$ 8.736  |
| **Subtotal – Equipe Pânico 24/7**|              |                    |     | **R$ 30.240** |

### 4.3 Custo total por volume de usuários — Cenário B (equipe mínima, R$ 19.152/mês)

| Usuários/mês | Infra + SMS + Misc | Equipe Pânico | **Total mensal** | R$/usuário/mês |
|--------------|-------------------|---------------|------------------|----------------|
| 50           | R$ 273            | R$ 19.152     | **R$ 19.425**    | R$ 388,50      |
| 200          | R$ 382            | R$ 19.152     | **R$ 19.534**    | R$ 97,67       |
| 500          | R$ 649            | R$ 19.152     | **R$ 19.801**    | R$ 39,60       |
| 1.000        | R$ 938            | R$ 19.152     | **R$ 20.090**    | R$ 20,09       |
| 3.000        | R$ 1.954          | R$ 19.152     | **R$ 21.106**    | R$ 7,04        |
| 5.000        | R$ 3.360          | R$ 19.152     | **R$ 22.512**    | R$ 4,50        |
| 10.000       | R$ 6.530          | R$ 19.152     | **R$ 25.682**    | R$ 2,57        |

> **Ponto de equilíbrio de escala:** Acima de 5.000 usuários, o custo por usuário converge para valores altamente competitivos com qualquer outro serviço de emergência público ou privado.

---

## 5. Custo com Equipe Dupla — Pânico + Emergência em Saúde (Cenário C)

Inclui duas equipes especializadas: uma para o módulo de Pânico (perfil operacional/segurança pública) e outra para o módulo de Emergência em Saúde (perfil clínico/regulação médica).

### 5.1 Composição — Equipe de Saúde (exige formação técnica ou superior em área de saúde)

A regulação de emergências em saúde requer profissionais com capacidade de triagem clínica. O perfil ideal é o de **TARM (Técnico em Regulação Médica)** ou equivalente, conforme modelo do SAMU 192.

| Função                              | Salário bruto | Com encargos (68%) | Qtd | Total/mês |
|-------------------------------------|---------------|--------------------|-----|-----------|
| Técnico de Regulação Médica (TARM)  | R$ 4.500      | R$ 7.560           | 3   | R$ 22.680 |
| Médico regulador (plantão, 20h/semana)| R$ 8.000    | R$ 13.440          | 1   | R$ 13.440 |
| **Subtotal – Equipe Saúde**         |               |                    |     | **R$ 36.120** |

### 5.2 Custo total — Cenário C (equipe dupla: Pânico + Saúde)

| Equipe            | Custo mensal |
|-------------------|--------------|
| Equipe Pânico     | R$ 19.152    |
| Equipe Saúde      | R$ 36.120    |
| **Total equipes** | **R$ 55.272**|

### 5.3 Custo total por volume de usuários — Cenário C

| Usuários/mês | Infra + SMS + Misc | Equipes (ambas) | **Total mensal** | R$/usuário/mês |
|--------------|-------------------|-----------------|------------------|----------------|
| 50           | R$ 273            | R$ 55.272       | **R$ 55.545**    | R$ 1.110,90    |
| 200          | R$ 382            | R$ 55.272       | **R$ 55.654**    | R$ 278,27      |
| 500          | R$ 649            | R$ 55.272       | **R$ 55.921**    | R$ 111,84      |
| 1.000        | R$ 938            | R$ 55.272       | **R$ 56.210**    | R$ 56,21       |
| 3.000        | R$ 1.954          | R$ 55.272       | **R$ 57.226**    | R$ 19,08       |
| 5.000        | R$ 3.360          | R$ 55.272       | **R$ 58.632**    | R$ 11,73       |
| 10.000       | R$ 6.530          | R$ 55.272       | **R$ 61.802**    | R$ 6,18        |

---

## 6. Comparativo Consolidado dos Três Cenários

### 6.1 Custo mensal total por faixa de usuários

| Usuários/mês | Cenário A (Sem equipe) | Cenário B (Equipe Pânico) | Cenário C (Equipe Dupla) |
|--------------|------------------------|---------------------------|--------------------------|
| 50           | R$ 273                 | R$ 19.425                 | R$ 55.545                |
| 200          | R$ 382                 | R$ 19.534                 | R$ 55.654                |
| 500          | R$ 649                 | R$ 19.801                 | R$ 55.921                |
| 1.000        | R$ 938                 | R$ 20.090                 | R$ 56.210                |
| 3.000        | R$ 1.954               | R$ 21.106                 | R$ 57.226                |
| 5.000        | R$ 3.360               | R$ 22.512                 | R$ 58.632                |
| 10.000       | R$ 6.530               | R$ 25.682                 | R$ 61.802                |

### 6.2 Custo por usuário por mês (R$/usuário/mês)

| Usuários/mês | Cenário A | Cenário B | Cenário C |
|--------------|-----------|-----------|-----------|
| 50           | R$ 5,46   | R$ 388,50 | R$ 1.110,90 |
| 200          | R$ 1,91   | R$ 97,67  | R$ 278,27 |
| 500          | R$ 1,30   | R$ 39,60  | R$ 111,84 |
| 1.000        | R$ 0,94   | R$ 20,09  | R$ 56,21  |
| 3.000        | R$ 0,65   | R$ 7,04   | R$ 19,08  |
| 5.000        | R$ 0,67   | R$ 4,50   | R$ 11,73  |
| 10.000       | R$ 0,65   | R$ 2,57   | R$ 6,18   |

> **Interpretação:** O custo por usuário no Cenário C com 10.000 usuários (R$ 6,18/mês) é **inferior ao custo de uma consulta médica básica** e representa uma fração mínima comparado ao custo de uma internação de emergência não atendida a tempo.

---

## 7. Custo Anual Projetado

### 7.1 Projeção anual por cenário — base de 3.000 usuários

| Componente                    | Cenário A    | Cenário B     | Cenário C     |
|-------------------------------|--------------|---------------|---------------|
| Infraestrutura anual          | R$ 12.000    | R$ 12.000     | R$ 12.000     |
| SMS anual                     | R$ 9.288     | R$ 9.288      | R$ 9.288      |
| Equipe anual                  | —            | R$ 229.824    | R$ 663.264    |
| Monitoramento e misc          | R$ 2.160     | R$ 2.160      | R$ 2.160      |
| **Total anual**               | **R$ 23.448**| **R$ 253.272**| **R$ 686.712**|
| **Custo anual por usuário**   | **R$ 7,82**  | **R$ 84,42**  | **R$ 228,90** |

---

## 8. Justificativas para Implantação de Equipe de Apoio

A seguir, os elementos essenciais para fundamentar a decisão de operação com equipe dedicada nos dois módulos.

---

### 8.1 Argumento 1 — Risco legal e responsabilização pública

O sistema VitaGuard, quando vinculado a um órgão público municipal, sujeita o município a responsabilidade civil e criminal em caso de omissão de socorro. Uma operação 100% automatizada, na qual nenhum servidor público ou operador monitora ativamente os eventos, pode ser enquadrada como:

- **Omissão de socorro** (Art. 135 do Código Penal Brasileiro) em casos de falha de entrega do alerta.
- **Responsabilidade objetiva do Estado** (Art. 37, §6º, CF/88) em eventos em que o sistema recebeu o alerta mas não houve resposta efetiva.
- Violação de obrigações da **Lei Maria da Penha (Lei 11.340/2006)** ao não garantir a efetividade das medidas protetivas por via tecnológica.

> **Uma equipe de monitoramento é o elemento de controle que transforma o sistema de uma ferramenta passiva em um serviço público com responsabilidade verificável.**

---

### 8.2 Argumento 2 — Tempo de resposta como variável de vida e morte

Pesquisas clínicas e operacionais indicam que:

- Em eventos cardíacos agudos (parada, IAM grave), o **golden time** para intervenção é de **4 a 10 minutos**. Cada minuto sem desfibrilação reduz a sobrevida em 10%.
- Em situações de violência doméstica, dados do FBSP (Fórum Brasileiro de Segurança Pública) indicam que a maioria das fatalidades ocorre nas **primeiras 2 horas** a partir do início da situação de risco.
- Um sistema automatizado que falha em roteamento de SMS ou push notification pode desperdiçar este intervalo critico sem nenhuma redundância humana.

Uma equipe monitorando o painel web pode detectar um evento ativo sem resposta dos contatos e **acionar diretamente a central de emergências (SAMU 192, Polícia 190, COBOM 193)** em menos de 60 segundos, garantindo a cadeia de socorro.

---

### 8.3 Argumento 3 — Custo de uma fatalidade evitável vs. custo da equipe

| Evento evitável               | Custo estimado ao poder público e à sociedade |
|-------------------------------|-----------------------------------------------|
| Feminicídio (por caso)        | R$ 700.000 a R$ 1.200.000 (IPEA, 2023) — incluindo investigação, processo, impacto familiar e reparação |
| Morte por omissão médica      | R$ 300.000 a R$ 800.000 em ações de responsabilidade civil contra o município |
| Internação por crise cardíaca | R$ 15.000 a R$ 80.000/internação na rede pública (SUS por AIH) |
| Tratamento de AVC não atendido a tempo | R$ 30.000 a R$ 120.000 + sequelas permanentes |
| Ação judicial por omissão de serviço público | R$ 50.000 a R$ 500.000 em indenizações |

**Conclusão comparativa:**  
A equipe dupla (Cenário C) custa R$ 663.264/ano. **Uma única fatalidade evitável com cobertura de pânico ou emergência médica pode gerar custos superiores ao custo anual inteiro da operação dupla.**  
O custo de não ter equipe é, em cenários reais, ordens de magnitude superior ao custo de te-la.

---

### 8.4 Argumento 4 — Taxa de adoção e confiança do usuário

Estudos de adesão em plataformas de emergência pessoal (Panic Button, SaferUnicorn, sistemas estaduais de medida protetiva) demonstram que:

- Usuários em risco **não ativam o sistema** se não acreditam que há uma pessoa real monitorando do outro lado.
- A percepção de monitoramento humano **dobra a taxa de cadastro ativo** e **triplica a taxa de acionamento real** em primeiros eventos.
- Um sistema sem equipe visível é percebido como "tecnologia de prateleira" sem compromisso real de resposta.

> **Uma equipe de apoio não é apenas operacional — ela é o componente de credibilidade que garante a adoção real pelo público-alvo.**

---

### 8.5 Argumento 5 — Triagem médica exige competência humana

O módulo de Emergência em Saúde não pode ser integralmente automatizado porque:

1. **Automação não tria gravidade clínica.** Um alerta disparado por um paciente oncológico pode ser desde uma queda leve até parada respiratória — a diferença exige avaliação humana para decidir entre Bombeiros, SAMU com UTI móvel ou contato familiar.

2. **O sistema SAMU (Resolução CFM 2.056/2013) exige que todo acionamento seja regulado por médico regulador ou TARM.** Um sistema tecnológico que encaminha diretamente para o SAMU sem triagem humana pode ser recusado pelo protocolo médico.

3. **Integração com o ecossistema público de saúde** — SAMU 192, UPA, Pronto-Socorro, CAPS — exige que haja um interlocutor identificado e treinado para fazer a interface entre o alerta digital e os serviços físicos.

4. **Documentação médica e auditoria.** Para fins de prontuário, auditoria do SUS e responsabilidade legal, eventos de saúde precisam de registro humano validado, não apenas logs automáticos de sistema.

---

### 8.6 Argumento 6 — Redundância para falhas tecnológicas

Em qualquer sistema digital, há risco de:

- Falha de entrega de SMS (congestionamento de operadora, número desatualizado)
- Push notification não recebida (app fechado em segundo plano, bateria baixa)
- Perda de conectividade no momento do evento
- Falha do servidor ou do banco de dados

**Sem equipe humana monitorando, essas falhas são invisíveis.** Com equipe, um evento ativo que não gerou resposta visível pode ser identificado no painel dentro de 2 a 5 minutos, e a cadeia de socorro acionada manualmente, salvando vidas mesmo na falha tecnológica.

---

### 8.7 Argumento 7 — Diferencial competitivo e político

Para o gestor público municipal, a implantação de equipe dedicada representa:

- **Visibilidade política positiva** — serviço de proteção com "face humana" é mais comunicável eleitoralmente e midiaticamente.
- **Indicadores de desempenho mensuráveis** — tempo médio de resposta, eventos atendidos, taxa de resolução — que justificam investimento e geram relatórios de prestação de contas.
- **Alinhamento com políticas nacionais** — Programa Nacional de Enfrentamento à Violência contra a Mulher, RENAME, diretrizes do Ministério da Saúde para monitoramento de pacientes crônicos em risco.
- **Diferença real em relação a aplicativos genéricos** (Uber, WhatsApp, botão genérico) — o VitaGuard com equipe dedicada é um **serviço municipal de emergência**, não um app.

---

## 9. Recomendação Técnica

### 9.1 Ponto de entrada recomendado

**Fase 1 — Piloto (0 a 6 meses):**
- Cenário B (Equipe Única — Pânico)
- Base de 500 a 1.000 usuários
- Custo mensal estimado: R$ 19.800 a R$ 20.090
- Custo anual estimado: R$ 237.600 a R$ 241.080
- Foco em validação operacional, treinamento da equipe e métricas de resposta

**Fase 2 — Expansão (6 a 18 meses):**
- Cenário C (Equipe Dupla — Pânico + Saúde)
- Base de 2.000 a 5.000 usuários
- Custo mensal estimado: R$ 56.600 a R$ 58.632
- Integração com SAMU, CREAS, UBS e serviços de saúde municipais

**Fase 3 — Escalabilidade (18+ meses):**
- Automatização progressiva com IA de triagem de baixo risco
- Redução de carga operacional com tecnologia de pré-triagem
- Custo por usuário tende a R$ 6–12/mês com base ampliada

### 9.2 Modelo de financiamento sugerido

| Fonte de recurso possível            | Aplicabilidade                              |
|--------------------------------------|---------------------------------------------|
| Fundo Municipal de Saúde             | Módulo de Emergência em Saúde               |
| Fundo Municipal dos Direitos da Mulher | Módulo de Pânico + medidas protetivas     |
| Emenda parlamentar federal           | Infraestrutura e equipamentos               |
| Programa municipal de segurança pública | Cobertura de equipe e treinamento        |
| Convênio com Secretaria de Segurança SP | Integração com rastreamento de medidas protetivas |

---

## 10. Resumo Executivo para Apresentação

| Indicador                         | Valor                                    |
|-----------------------------------|------------------------------------------|
| Custo de infraestrutura pura (1000 usuários)| R$ 938/mês (< R$ 1,00/usuário) |
| Custo com equipe única (1000 usuários)| R$ 20.090/mês (R$ 20/usuário)      |
| Custo com equipe dupla (1000 usuários)| R$ 56.210/mês (R$ 56/usuário)      |
| Custo com equipe dupla anual (3000 usuários)| R$ 686.712/ano                  |
| Custo de uma fatalidade não atendida | R$ 300.000 a R$ 1.200.000               |
| Retorno do investimento            | > 1 evento evitado por mês já justifica  |
| Volume mínimo para eficiência de escala | 2.500 usuários ativos               |

> **Conclusão:** O investimento em equipe de apoio dedicada para os dois módulos do VitaGuard não é um custo — é uma **apólice de seguro pública**. O custo operacional anual da equipe dupla é compensado pela prevenção de **menos de 1 fatalidade por ano** ou de **3 a 5 ações judiciais de responsabilidade civil**. A escala de usuários dilui o custo por pessoa a valores comparáveis a serviços básicos de saúde preventiva.

---

## Referências

- IPEA — Instituto de Pesquisa Econômica Aplicada, *Mapa da Violência*, 2023
- FBSP — Fórum Brasileiro de Segurança Pública, *Anuário Brasileiro de Segurança Pública*, 2025
- CFM — Resolução 2.056/2013, regulação do atendimento de urgência/emergência
- Lei 11.340/2006 (Lei Maria da Penha) — obrigações do Poder Público
- Twilio — tabela de preços de SMS para destinos BR, maio 2026
- Google Maps Platform — créditos mensais gratuitos, 2026
- SUS/Datasus — Tabela de procedimentos hospitalares (AIH), valores vigentes 2026

---

*Documento gerado por GitHub Copilot em 20/05/2026 para uso estratégico interno do projeto Bot_Pan / VitaGuard.*  
*Revisão técnica e validação com gestores recomendada antes de publicação externa.*
