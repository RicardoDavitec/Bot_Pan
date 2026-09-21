-- Vista para DBeaver: perfil titular (UI) a partir de role + service + support_only.
-- Tabela "User" continua normalizada; SIGS Saude.dbo nao e espelhada aqui — so sigs_matricula + endereco.

CREATE OR REPLACE VIEW user_perfil AS
SELECT
  u.id,
  u.email,
  u.name,
  u.role,
  u.service,
  u.support_only,
  u.sigs_matricula,
  u.cep,
  u.street,
  u.number,
  u.city,
  u.state,
  CASE
    WHEN u.role = 'CUIDADOR' THEN 'CUIDADOR (cuidador)'
    WHEN u.role = 'ADMIN_MASTER' THEN 'Admin MASTER'
    WHEN u.role = 'ADMIN' AND (u.service = 'HEALTH' OR u.support_only) THEN 'Admin Saúde'
    WHEN u.role = 'ADMIN' THEN 'Admin Pânico'
    WHEN u.service = 'HEALTH' THEN 'Usuário saúde'
    WHEN u.service = 'BOTH' THEN 'Usuário pânico & saúde'
    ELSE 'Usuário pânico'
  END AS perfil_ui
FROM "User" u;
