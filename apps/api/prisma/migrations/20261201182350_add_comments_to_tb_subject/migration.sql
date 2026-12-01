COMMENT ON TABLE subjects IS
'Cadastro de assuntos jurídicos dos escritórios de advocacia. Os assuntos podem ser associados aos processos para classificá-los e facilitar sua organização e consulta.';

COMMENT ON COLUMN subjects.id IS
'Identificador único do assunto, armazenado no formato UUID.';

COMMENT ON COLUMN subjects.name IS
'Nome ou descrição do assunto jurídico utilizado para classificar processos.';

COMMENT ON COLUMN subjects.office_id IS
'Identificador do escritório ao qual o assunto pertence. Referencia a tabela offices.';

COMMENT ON COLUMN subjects.created_at IS
'Data e hora de criação do registro do assunto.';

COMMENT ON COLUMN subjects.updated_at IS
'Data e hora da última atualização do registro do assunto.';