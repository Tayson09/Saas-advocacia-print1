COMMENT ON TABLE offices IS
'Cadastro dos escritórios de advocacia que utilizam o sistema. Cada registro representa um escritório e serve como referência para associar usuários, clientes, documentos, processos e assuntos.';

COMMENT ON COLUMN offices.id IS
'Identificador único do escritório, armazenado no formato UUID.';

COMMENT ON COLUMN offices.cnpj IS
'CNPJ do escritório, armazenado com 14 caracteres e utilizado como identificador único.';

COMMENT ON COLUMN offices.name IS
'Nome oficial ou razão social do escritório de advocacia.';

COMMENT ON COLUMN offices.trade_name IS
'Nome fantasia do escritório, quando houver.';

COMMENT ON COLUMN offices.created_at IS
'Data e hora de criação do registro do escritório.';

COMMENT ON COLUMN offices.updated_at IS
'Data e hora da última atualização do registro do escritório.';