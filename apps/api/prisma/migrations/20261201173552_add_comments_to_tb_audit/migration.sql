COMMENT ON TABLE audit_logs IS
'Armazena os registros de auditoria do sistema, permitindo rastrear ações realizadas pelos usuários, incluindo informações sobre o responsável, endereço IP e data de ocorrência.';

COMMENT ON COLUMN audit_logs.id IS
'Identificador único do registro de auditoria, gerado automaticamente.';

COMMENT ON COLUMN audit_logs.action IS
'Descrição da ação realizada no sistema.';

COMMENT ON COLUMN audit_logs.user_id IS
'Identificador do usuário que realizou a ação. Pode ser NULL quando não houver um usuário associado ao registro.';

COMMENT ON COLUMN audit_logs.ip IS
'Endereço IP de origem da requisição que gerou o registro de auditoria.';

COMMENT ON COLUMN audit_logs.created_at IS
'Data e hora em que a ação foi registrada no sistema.';
