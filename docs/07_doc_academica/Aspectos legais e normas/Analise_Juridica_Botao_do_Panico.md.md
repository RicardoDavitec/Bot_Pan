# Análise Jurídica: Serviço de Botão do Pânico para Vítimas de Violência Doméstica

**Solicitante:** Professor Ricardo
**Data da análise:** 26/11/2026
**Natureza:** informativa, não substitui parecer de advogado especializado

> **Aviso:** esta análise é informativa e não substitui parecer de advogado especializado em direito digital e de família. As conclusões dependem do modelo de negócio, do contrato e dos fatos concretos de cada caso.

---

## Sumário

1. Premissa central: o risco de criar um "dever de cuidado"
2. Responsabilidade civil (indenização)
3. Responsabilidade penal
4. Relação de consumo (CDC)
5. Proteção de dados (LGPD)
6. Marco Civil da Internet
7. Principais riscos para o contato notificado
8. Quadro-resumo de riscos
9. Medidas de mitigação recomendadas
10. Resposta objetiva

---

## 1. Premissa central: o risco de criar um "dever de cuidado"

O ponto mais crítico é que o aplicativo, ao ser oferecido como ferramenta de socorro, pode gerar **expectativa legítima de proteção** na vítima. Juridicamente, isso se conecta a três ideias:

- **Confiança legítima:** a vítima age com base na promessa do serviço (por exemplo, deixa de buscar a polícia ou o 190 porque "o botão já resolve").
- **Previsibilidade do dano:** quem presta o serviço sabe que o público-alvo está em alto risco. Ou seja, o dano é previsível.
- **Assunção de função protetiva:** ao se apresentar como "botão do pânico", o fornecedor assume, perante o público, um papel que a lei normalmente atribui ao Estado (segurança pública).

Quando há assunção voluntária de função de proteção, a doutrina e a jurisprudência tendem a reconhecer maior exigência de diligência.

---

## 2. Responsabilidade civil (indenização)

### 2.1 Código Civil (CC – Lei nº 10.406/2002)

- **Art. 186:** quem, por ação ou omissão negligente, causa dano a outrem comete ato ilícito.
- **Art. 927:** quem comete ato ilícito fica obrigado a reparar o dano.
- **Art. 931:** empresas respondem independentemente de culpa pelos danos causados por produtos colocados em circulação.

**Riscos identificados:**

| Cenário | Possível fundamento | Exposição |
|---|---|---|
| A vítima é agredida ou morta após acionar o app sem resposta efetiva | Omissão negligente, falha na prestação do serviço | Indenização por danos materiais, morais e, em caso de morte, pensão aos dependentes |
| Um contato é ferido ao tentar intervir, sem orientação adequada | Dano causado por indução ou incentivo à intervenção | Responsabilidade do fornecedor pela orientação dada |
| O app falha tecnicamente (notificação não enviada, bateria, sem sinal) | Defeito do serviço | Responsabilidade objetiva no consumo (ver item 4) |
| A localização ou dados do agressor são usados de forma indevida | Violação de privacidade | Dano moral e obrigações previstas na LGPD |

### 2.2 Nexo de causalidade

Este é o principal argumento de defesa do fornecedor: **a morte ou agressão foi causada pelo agressor, não pelo app**. Porém, o nexo pode ser questionado se houver:

- Perda de uma chance (a vítima poderia ter buscado outro socorro, mas foi induzida a confiar no app);
- Ausência de alertas claros sobre limitações;
- Indução do contato a agir sem preparo, aumentando o risco.

---

## 3. Responsabilidade penal

### 3.1 Omissão de socorro (art. 135 do Código Penal – CP)

Em regra, o dever de socorrer é aplicável a pessoas físicas. Para empresas, o tema é mais indireto, mas pode ser discutido se houver gestores que, sabendo do risco, optem por não criar meios adequados.

### 3.2 Crimes omissivos impróprios (art. 13, §2º, do CP)

Este é o ponto de maior atenção. O dispositivo prevê que responde pelo resultado quem:

- Tenha **o dever de agir** (por lei, contrato ou por ter assumido a proteção); ou
- Com seu comportamento anterior **criou o risco** da ocorrência.

Se o fornecedor cria a expectativa de proteção e não a sustenta, pode haver discussão sobre dever de agir e, em tese, responsabilização por resultado grave, como lesão corporal ou homicídio, sobretudo em casos de dolo eventual (quando se assume o risco de produzir o resultado). Na prática, isso exige apuração de culpa concreta, mas o risco existe.

### 3.3 Violência doméstica

A **Lei Maria da Penha (Lei nº 11.340/2006)** cria a obrigação de o Estado proteger a mulher. Ela não impõe deveres diretos a empresas privadas, mas reforça o contexto de risco e pode ser considerada na apreciação da culpa.

---

## 4. Relação de consumo: Código de Defesa do Consumidor (CDC – Lei nº 8.078/1990)

Se o serviço é oferecido de forma remunerada ou com dados como contrapartida, aplica-se o CDC.

- **Art. 14:** o fornecedor responde **independentemente de culpa** pelos danos causados por defeitos na prestação do serviço, inclusive por informações insuficientes ou inadequadas sobre fruição e riscos.
- **Art. 6º, III:** direito básico à informação clara sobre o serviço, seus riscos e limitações.
- **Art. 31:** a oferta deve conter informações corretas, claras e ostensivas sobre características, qualidade e riscos.
- **Art. 51, I:** cláusulas que exonerem ou atenuem a responsabilidade do fornecedor por vícios são **nulas**. Ou seja, um termo de uso que diga "não nos responsabilizamos por nada" não protege contra danos pessoais.
- **Arts. 37 e 38:** publicidade enganosa ou abusiva. Anunciar "proteção" sem garantir resposta efetiva pode configurar esse problema.

**Conclusão:** nesse contexto, a responsabilidade tende a ser **objetiva** (sem necessidade de provar culpa), o que aumenta bastante a exposição.

---

## 5. Proteção de dados: LGPD (Lei nº 13.709/2018)

Este é um dos eixos mais críticos e subestimados.

### 5.1 Dados sensíveis

O art. 5º, II, da LGPD define como sensíveis os dados sobre saúde, vida sexual, origem racial ou étnica, entre outros. Dados que revelem **situação de violência** podem ser enquadrados como sensíveis, sobretudo quando relacionados à saúde ou à vida sexual. Dados sensíveis exigem bases legais mais restritas (art. 11).

### 5.2 Principais obrigações

- **Minimização (art. 6º, III):** coletar apenas o necessário.
- **Finalidade e transparência (art. 6º, I e VI):** deixar claro o que é coletado e para quê.
- **Segurança (art. 46):** medidas técnicas e administrativas para proteger os dados.
- **Relatório de Impacto à Proteção de Dados Pessoais (RIPD – Relatório de Impacto):** exigido em situações de alto risco (art. 38). Este serviço se enquadra claramente.
- **Comunicação de incidentes (art. 48):** vazamentos devem ser comunicados à Autoridade Nacional de Proteção de Dados (ANPD) e aos titulares.

### 5.3 Risco específico: vazamento de dados de vítimas

Se houver vazamento da localização, do histórico de acionamentos ou dos contatos da vítima, o agressor pode ter acesso a informações que aumentam o perigo. Isso gera responsabilidade administrativa (sanções da ANPD, que podem chegar a multa de até 2% do faturamento, limitada a R$ 50 milhões por infração) e responsabilidade civil.

### 5.4 Dados de terceiros

Os contatos cadastrados também têm dados protegidos. Notificá-los sem consentimento específico e informado pode gerar violação da LGPD.

---

## 6. Marco Civil da Internet (Lei nº 12.965/2014)

Serve como referência para guarda de registros e direitos dos usuários. Em conjunto com a LGPD, impõe cuidado com registros de acesso e localização. Também pode haver exigência de atender ordens judiciais, o que levanta questões sobre requisições de dados pelo próprio agressor por meio de processos.

---

## 7. Principais riscos para o contato notificado

Os contatos são pessoas leigas, sem treinamento. Possíveis problemas:

- **Exposição física:** o contato pode se dirigir ao local e ser agredido pelo agressor.
- **Responsabilização do próprio contato:** em alguns casos, a intervenção pode gerar conflitos penais, como lesão ou ameaça.
- **Sobrecarga emocional e psicológica.**
- **Quebra de sigilo:** o contato pode ser pressionado pelo agressor a revelar a localização.

O fornecedor deve considerar que **incentivar intervenção de contatos sem preparo é, por si só, um fator de risco jurídico.**

---

## 8. Quadro-resumo de riscos

| Eixo | Risco | Gravidade |
|---|---|---|
| Civil (CC arts. 186, 927) | Indenização por omissão ou falha | Alta |
| Consumo (CDC art. 14) | Responsabilidade objetiva | Alta |
| Penal (CP art. 13, §2º) | Dever de agir por criação de risco | Média a alta, conforme o caso |
| LGPD (arts. 11, 38, 46, 48) | Vazamento de dados sensíveis | Alta |
| Publicidade (CDC arts. 31, 37) | Promessa de proteção não cumprida | Média a alta |
| Terceiros (contatos) | Dano físico ou psicológico | Alta |

---

## 9. Medidas de mitigação recomendadas

1. **Não substituir serviços de emergência.** Deixar explícito, de forma destacada, que o app não substitui o **190 (Polícia Militar)**, o **180 (Central de Atendimento à Mulher)** e a **Delegacia da Mulher** (ou delegacia comum, onde não houver especializada).
2. **Integrar-se a redes públicas** sempre que possível, como Casa da Mulher Brasileira, CREAS (Centro de Referência Especializado de Assistência Social) e o Sinal Vermelho, previsto na Lei nº 14.188/2021.
3. **Termo de uso e aviso de risco claros**, com linguagem simples, sem cláusulas que tentem afastar a responsabilidade (lembrando do art. 51 do CDC).
4. **Orientação e treinamento para contatos**, incluindo a instrução de nunca se dirigir ao local e de acionar autoridades.
5. **Consentimento específico e revogável** para cada contato, e protocolo de notificação mínima (sem detalhes que exponham a vítima).
6. **Relatório de Impacto à Proteção de Dados Pessoais (RIPD)** antes do lançamento, com análise de riscos e medidas de segurança.
7. **Criptografia e minimização de dados**, com retenção limitada e acesso restrito.
8. **Registro de acionamentos e auditoria**, para comprovar diligência em caso de questionamento.
9. **Canal de suporte 24h e protocolo de escalonamento**, quando possível com profissionais capacitados.
10. **Seguro de responsabilidade civil profissional e cibernética** específico para o produto.
11. **Parceria com o poder público e organizações de apoio à mulher**, o que reduz a assunção isolada de função protetiva.

---

## 10. Resposta objetiva

- **Oferecer apenas notificação de contatos, sem apoio de serviços de segurança, é uma configuração de alto risco.** Pode gerar responsabilidade civil objetiva (no consumo), responsabilidade por falha de informação, exposição a responsabilização penal por criação de risco em casos graves, e violações da LGPD por tratar dados sensíveis.
- **O maior problema não é o app em si, e sim a promessa implícita de proteção.** Quanto mais o produto parecer um "socorro", maior a expectativa legítima e, portanto, maior a responsabilidade.
- **A solução mais segura é posicionar o app como ferramenta complementar de alerta e documentação**, integrada a serviços públicos, com avisos claros, e nunca como substituto da intervenção de autoridades.

---

*Documento gerado para fins informativos. Recomenda-se validação por advogado especializado antes de qualquer decisão de negócio.*