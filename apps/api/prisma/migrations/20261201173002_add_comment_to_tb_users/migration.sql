
COMMENT ON TABLE users IS
'Armazena os usuários cadastrados nos escritórios de advocacia, incluindo advogados, secretários e administradores. Cada usuário está vinculado a um escritório e possui um papel que determina suas permissões no sistema.';

COMMENT ON COLUMN users.id IS
'Identificador único do usuário (UUID).';

COMMENT ON COLUMN users.office_id IS
'Identificador do escritório ao qual o usuário pertence.';

COMMENT ON COLUMN users.name IS
'Nome completo do usuário.';

COMMENT ON COLUMN users.email IS
'Endereço de e-mail do usuário. Deve ser único no sistema.';

COMMENT ON COLUMN users.password_hash IS
'Hash da senha do usuário, gerado utilizando Argon2. Nunca armazena a senha em texto puro.';

COMMENT ON COLUMN users.role IS
'Papel do usuário no sistema. Valores: ADMIN (administrador), LAWYER (advogado) e SECRETARY (secretário).';

COMMENT ON COLUMN users.is_active IS
'Indica se o usuário está ativo no sistema. Valores: true (ativo) e false (inativo).';

COMMENT ON COLUMN users.password_setup_completed_at IS
'Data e hora em que o usuário concluiu a configuração inicial de sua senha. NULL indica que a configuração ainda não foi concluída.';

COMMENT ON COLUMN users.created_at IS
'Data e hora de criação do registro do usuário.';

COMMENT ON COLUMN users.updated_at IS
'Data e hora da última atualização do registro do usuário.';

COMMENT ON TYPE user_role IS
'Define os papéis dos usuários no sistema: ADMIN (administrador), LAWYER (advogado) e SECRETARY (secretário).';
