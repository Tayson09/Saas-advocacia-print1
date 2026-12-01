COMMENT ON TABLE clients IS
'Cadastro de clientes dos escritórios de advocacia. Armazena os dados básicos de identificação e contato, além das informações sobre o usuário que realizou o cadastro e o advogado responsável pelo cliente.';

COMMENT ON COLUMN clients.id IS
'Identificador único do cliente, armazenado no formato UUID.';

COMMENT ON COLUMN clients.office_id IS
'Identificador do escritório ao qual o cliente está vinculado. Referencia a tabela offices.';

COMMENT ON COLUMN clients.type IS
'Tipo de cliente, definido pelo enum ClientType: INDIVIDUAL (pessoa física) ou COMPANY (pessoa jurídica).';

COMMENT ON COLUMN clients.name IS
'Nome completo da pessoa física ou razão social da pessoa jurídica.';

COMMENT ON COLUMN clients.document IS
'CPF ou CNPJ do cliente, conforme seu tipo. Armazenado com até 14 caracteres.';

COMMENT ON COLUMN clients.email IS
'Endereço de e-mail do cliente, quando informado.';

COMMENT ON COLUMN clients.phone IS
'Número de telefone do cliente, quando informado.';

COMMENT ON COLUMN clients.created_by_id IS
'Identificador do usuário que realizou o cadastro do cliente. Referencia a tabela users.';

COMMENT ON COLUMN clients.responsible_lawyer_id IS
'Identificador do advogado responsável pelo atendimento do cliente. Referencia a tabela users.';

COMMENT ON COLUMN clients.created_at IS
'Data e hora de criação do registro do cliente.';

COMMENT ON COLUMN clients.updated_at IS
'Data e hora da última atualização do registro do cliente.';

COMMENT ON TYPE "ClientType" IS
'Define a categoria do cliente cadastrado no escritório.';