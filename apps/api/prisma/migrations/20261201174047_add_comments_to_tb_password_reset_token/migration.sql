COMMENT ON TABLE password_reset_tokens IS
'Armazena os tokens utilizados pelos usuários para redefinir suas senhas de acesso ao sistema.';

COMMENT ON COLUMN password_reset_tokens.id IS
'Identificador único do token de redefinição de senha (UUID).';

COMMENT ON COLUMN password_reset_tokens.user_id IS
'Identificador do usuário ao qual o token de redefinição de senha está associado.';

COMMENT ON COLUMN password_reset_tokens.token_hash IS
'Hash do token de redefinição de senha. Possui restrição de unicidade e permite validar o token sem armazená-lo em texto puro.';

COMMENT ON COLUMN password_reset_tokens.expires_at IS
'Data e hora de expiração do token. Após esse momento, o token não pode mais ser utilizado.';

COMMENT ON COLUMN password_reset_tokens.used_at IS
'Data e hora em que o token foi utilizado para redefinir a senha. NULL indica que o token ainda não foi utilizado.';

COMMENT ON COLUMN password_reset_tokens.created_at IS
'Data e hora de criação do registro do token.';
