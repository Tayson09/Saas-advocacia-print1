COMMENT ON TABLE refresh_token IS
'Armazena os tokens de renovação de sessão dos usuários, permitindo gerenciar a autenticação persistente, controlar a validade das sessões e identificar a reutilização ou revogação de tokens.';

COMMENT ON COLUMN refresh_token.id IS
'Identificador único do registro do token de renovação (UUID).';

COMMENT ON COLUMN refresh_token.user_id IS
'Identificador do usuário proprietário do token de renovação.';

COMMENT ON COLUMN refresh_token.family_id IS
'Identificador da família de tokens associada a uma sessão. Permite agrupar tokens gerados durante as renovações de uma mesma sessão.';

COMMENT ON COLUMN refresh_token.token_hash IS
'Hash do token de renovação. Deve ser único e permite validar o token sem armazená-lo em texto puro.';

COMMENT ON COLUMN refresh_token.created_at IS
'Data e hora de criação do token de renovação.';

COMMENT ON COLUMN refresh_token.expires_at IS
'Data e hora em que o token de renovação expira e deixa de ser válido.';

COMMENT ON COLUMN refresh_token.used_at IS
'Data e hora em que o token foi utilizado para renovar a sessão. NULL indica que ainda não foi utilizado.';

COMMENT ON COLUMN refresh_token.revoked_at IS
'Data e hora em que o token foi revogado. NULL indica que não há registro de revogação.';

COMMENT ON COLUMN refresh_token.replace_by_token_id IS
'Identificador do token de renovação que substituiu este token durante o processo de rotação. NULL indica que não há um token substituto registrado.';

COMMENT ON COLUMN refresh_token.session_expires_at IS
'Data e hora limite de expiração da sessão, independentemente das renovações individuais do token.';
