# Solicitação de Configuração de DNS e Ajustes para o Sistema Bot_Pan

**Data:** 06 de abril de 2026  
**Solicitante:** Equipe de Desenvolvimento Bot_Pan  

---

## 1. Configuração de DNS
Solicitamos a criação e liberação do DNS para o seguinte subdomínio:
- **Subdomínio:** `api.panico.franca.sp.gov.br`
- **Destino:** IP público do servidor ativo: **170.231.100.167**

Essa configuração permitirá que o backend do sistema seja acessado externamente de forma segura.

---

## 2. Configuração de Proxy e Redirecionamento
Para garantir o funcionamento correto do sistema, é necessário configurar o proxy reverso no Nginx (ou outro serviço de proxy utilizado) para redirecionar as requisições HTTPS do subdomínio acima para o serviço backend do Bot_Pan. Seguem os detalhes técnicos:
- **IP Interno do Servidor:** 192.168.1.10 (rede interna do servidor ativo)
- **Porta de Origem:** 443 (HTTPS)
- **Porta de Destino no Container:** 3790
- **Caminho do Backend:** `/apps/backend`

**Exemplo de configuração Nginx:**
```nginx
server {
    listen 443 ssl;
    server_name api.panico.franca.sp.gov.br;

    ssl_certificate /etc/letsencrypt/live/api.panico.franca.sp.gov.br/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/api.panico.franca.sp.gov.br/privkey.pem;

    location / {
        proxy_pass http://192.168.1.10:3790;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    }
}
```

---

## 3. Certificados SSL
Caso ainda não estejam configurados, solicitamos a instalação de certificados SSL válidos para o subdomínio `api.panico.franca.sp.gov.br`. Recomendamos o uso de Let's Encrypt ou outro certificado confiável.

---

## 4. Configuração de CORS
O backend já está configurado para aceitar requisições dos seguintes domínios:
- `https://panico.franca.sp.gov.br`
- `http://panico.franca.sp.gov.br`
- `http://localhost:3791` (para desenvolvimento local)

Certifique-se de que o proxy esteja alinhado com essas configurações.

---

## 5. Validação e Testes
Após as configurações, solicitamos que seja validado:
- O acesso ao backend via `https://api.panico.franca.sp.gov.br`.
- A comunicação entre o backend e o banco de dados PostgreSQL (porta 5432).

---

## 6. Informações Adicionais
- **Servidor Ativo:**  
  - **IP Público:** 170.231.100.167  
  - **IP Interno:** 192.168.1.10  
  - **Sistema Operacional:** Linux (Ubuntu 22.04 LTS)  
  - **Serviços Ativos:** Docker, Nginx, PostgreSQL  
  - **Rede Interna:** Sub-rede 192.168.1.0/24  

- **Backend:**  
  - Rodando no container `bot_pan_backend`  
  - Porta exposta internamente: 3790  
  - Variáveis de ambiente configuradas para conexão com o banco de dados PostgreSQL.  

- **Banco de Dados:**  
  - Serviço: PostgreSQL 15  
  - Rodando no container `bot_pan_postgres`  
  - Porta exposta internamente: 5432  
  - Usuário: `botpan`  
  - Senha: `botpan`  
  - Banco de Dados: `botpan`  

- **Arquivo de Configuração:**  
  O arquivo `docker-compose.yml` já está configurado para expor a porta 3790 internamente e conectar o backend ao banco de dados.

---

**Agradecemos o suporte e estamos à disposição para quaisquer dúvidas ou ajustes necessários.**

Atenciosamente,  
**Equipe de Desenvolvimento Bot_Pan**