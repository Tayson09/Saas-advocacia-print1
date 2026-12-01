COMMENT ON TABLE password_setup_tokens IS
'Armazena os tokens utilizados pelos usuários para configurar sua senha inicial de acesso ao sistema.';

COMMENT ON COLUMN password_setup_tokens.id IS
'Identificador único do token de configuração de senha (UUID).';

COMMENT ON COLUMN password_setup_tokens.user_id IS
'Identificador do usuário ao qual o token de configuração de senha está associado.';

COMMENT ON COLUMN password_setup_tokens.token_hash IS
'Hash do token de configuração de senha. Possui restrição de unicidade e permite validar o token sem armazená-lo em texto puro.';

COMMENT ON COLUMN password_setup_tokens.expires_at IS
'Data e hora de expiração do token. Após esse momento, o token não pode mais ser utilizado.';

COMMENT ON COLUMN password_setup_tokens.used_at IS
'Data e hora em que o token foi utilizado para configurar a senha inicial. NULL indica que o token ainda não foi utilizado.';

COMMENT ON COLUMN password_setup_tokens.created_at IS
'Data e hora de criação do registro do token.';
