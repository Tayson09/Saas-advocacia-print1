COMMENT ON TABLE individual_clients IS
'Informações complementares dos clientes classificados como pessoas físicas. Armazena dados pessoais que não fazem parte do cadastro básico da tabela clients.';

COMMENT ON COLUMN individual_clients.client_id IS
'Identificador do cliente pessoa física. Chave primária da tabela e chave estrangeira para clients.';

COMMENT ON COLUMN individual_clients.birth_date IS
'Data de nascimento do cliente, quando informada.';

COMMENT ON COLUMN individual_clients.rg IS
'Número do Registro Geral (RG) do cliente, quando informado.';

COMMENT ON COLUMN individual_clients.marital_status IS
'Estado civil do cliente, quando informado.';

COMMENT ON COLUMN individual_clients.profession IS
'Profissão ou atividade profissional exercida pelo cliente, quando informada.';

COMMENT ON COLUMN individual_clients.nationality IS
'Nacionalidade do cliente, quando informada.';