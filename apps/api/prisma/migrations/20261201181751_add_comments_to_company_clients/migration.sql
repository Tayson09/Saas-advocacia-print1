COMMENT ON TABLE company_clients IS
'Informações complementares dos clientes classificados como pessoas jurídicas. Armazena dados cadastrais e fiscais que complementam o registro principal na tabela clients.';

COMMENT ON COLUMN company_clients.client_id IS
'Identificador do cliente pessoa jurídica. Chave primária da tabela e chave estrangeira para clients.';

COMMENT ON COLUMN company_clients.trade_name IS
'Nome fantasia da empresa, quando informado.';

COMMENT ON COLUMN company_clients.state_registration IS
'Inscrição estadual da empresa, quando aplicável e informada.';

COMMENT ON COLUMN company_clients.municipal_registration IS
'Inscrição municipal da empresa, quando aplicável e informada.';

COMMENT ON COLUMN company_clients.opening_date IS
'Data de abertura ou constituição da empresa, quando informada.';

COMMENT ON COLUMN company_clients.legal_nature IS
'Natureza jurídica da empresa, quando informada.';