-- Vista para DBeaver: perfil (UI) a partir de role + service + contact.
-- Criada também pela migration 20260930090000_pf0_perfis_opcao_b; este arquivo serve para recriar à mão.
-- Tabela "User" continua normalizada; SIGS Saude.dbo nao e espelhada aqui — so sigs_matricula + endereco.

CREATE OR REPLACE VIEW user_perfil AS
SELECT
  u.id,
  u.email,
  u.name,
  u.role,
  u.service,
  u.contact,
  u.account_status,
  u.sigs_matricula,
  u.cep,
  u.street,
  u.number,
  u.city,
  u.state,
  CASE
    WHEN u.role = 'ADMIN_MASTER' THEN 'Admin MASTER'
    WHEN u.role = 'OPERADOR' AND u.service = 'BOTH' THEN 'Operador pânico & saúde'
    WHEN u.role = 'OPERADOR' AND u.service = 'HEALTH' THEN 'Operador saúde'
    WHEN u.role = 'OPERADOR' THEN 'Operador pânico'
    WHEN u.role = 'CUIDADOR' THEN 'Cuidador'
    WHEN u.role = 'CONTATO' THEN 'Contato'
    WHEN u.service = 'HEALTH' THEN 'Usuário saúde'
    WHEN u.service = 'BOTH' THEN 'Usuário pânico & saúde'
    ELSE 'Usuário pânico'
  END AS perfil_ui
FROM "User" u;
