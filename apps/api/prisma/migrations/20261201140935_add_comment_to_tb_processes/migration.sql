-- This is an empty migration.
-- =====================================================
-- DICIONÁRIO DE DADOS: PROCESSES
-- =====================================================

COMMENT ON TABLE processes IS
'Armazena os processos judiciais cadastrados nos escritórios de advocacia. Cada processo está associado a um cliente, a um advogado responsável e a um escritório.';

-- Identificação

COMMENT ON COLUMN processes.id IS
'Identificador único do processo, gerado automaticamente no formato UUID.';

COMMENT ON COLUMN processes.cnj IS
'Número único de identificação do processo judicial no padrão CNJ, composto por 20 dígitos e armazenado sem pontuação. Sua unicidade é garantida dentro de cada escritório.';

COMMENT ON COLUMN processes.status IS
'Situação atual do processo no sistema, representada pelo enum ProcessStatus.';

-- Informações processuais

COMMENT ON COLUMN processes.class IS
'Classe processual, utilizada para identificar a classificação jurídica do processo. Campo opcional.';

COMMENT ON COLUMN processes.court IS
'Tribunal ao qual o processo judicial está vinculado. Campo opcional.';

COMMENT ON COLUMN processes.district IS
'Comarca ou distrito judicial associado ao processo. Campo opcional.';

-- Relacionamentos

COMMENT ON COLUMN processes.client_id IS
'Identificador do cliente ao qual o processo está vinculado. Referencia a tabela clients.';

COMMENT ON COLUMN processes.responsible_lawyer_id IS
'Identificador do advogado responsável pelo processo. Referencia a tabela users. Deve corresponder ao advogado responsável pelo cliente vinculado.';

COMMENT ON COLUMN processes.office_id IS
'Identificador do escritório ao qual o processo pertence. Utilizado para garantir o isolamento dos dados entre escritórios.';

COMMENT ON COLUMN processes.created_by_id IS
'Identificador do usuário que realizou o cadastro do processo. Pode ser diferente do advogado responsável. Referencia a tabela users.';

-- Auditoria

COMMENT ON COLUMN processes.created_at IS
'Data e horário em que o registro do processo foi criado. Preenchido automaticamente na inserção.';

COMMENT ON COLUMN processes.updated_at IS
'Data e horário da última atualização do registro. Atualizado automaticamente pelo Prisma.';
