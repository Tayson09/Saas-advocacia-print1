COMMENT ON TABLE client_addresses IS
'Endereços vinculados aos clientes dos escritórios de advocacia. Permite registrar múltiplos endereços para um mesmo cliente e identificar um deles como principal.';

COMMENT ON COLUMN client_addresses.id IS
'Identificador único do endereço, armazenado no formato UUID.';

COMMENT ON COLUMN client_addresses.client_id IS
'Identificador do cliente ao qual o endereço pertence. Referencia a tabela clients.';

COMMENT ON COLUMN client_addresses.type IS
'Categoria do endereço, definida pelo enum AddressType.';

COMMENT ON COLUMN client_addresses.zip_code IS
'Código de Endereçamento Postal (CEP) do endereço, armazenado com 8 caracteres.';

COMMENT ON COLUMN client_addresses.street IS
'Nome da rua, avenida ou logradouro do endereço.';

COMMENT ON COLUMN client_addresses.number IS
'Número do imóvel ou estabelecimento, quando informado.';

COMMENT ON COLUMN client_addresses.complement IS
'Informações complementares do endereço, como bloco, apartamento, sala ou referência adicional.';

COMMENT ON COLUMN client_addresses.neighborhood IS
'Bairro onde o endereço está localizado, quando informado.';

COMMENT ON COLUMN client_addresses.city IS
'Município onde o endereço está localizado.';

COMMENT ON COLUMN client_addresses.state IS
'Unidade federativa (UF) do endereço, representada pela sigla de dois caracteres.';

COMMENT ON COLUMN client_addresses.is_primary IS
'Indica se o endereço está marcado como principal para o cliente. Por padrão, assume false.';

COMMENT ON COLUMN client_addresses.created_at IS
'Data e hora de criação do registro do endereço.';

COMMENT ON COLUMN client_addresses.updated_at IS
'Data e hora da última atualização do registro do endereço.';