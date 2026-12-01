-- This is an empty migration.

COMMENT ON TYPE process_status IS
'Representa a situação de um processo judicial no sistema Verum. Valores possíveis: ACTIVE (processo ativo e em acompanhamento); SUSPENDED (processo temporariamente suspenso); ARCHIVED (processo arquivado); CLOSED_SUCCESS (processo encerrado com resultado favorável); CLOSED_LOSS (processo encerrado com resultado desfavorável). CLOSED_SUCCESS e CLOSED_LOSS são categorias internas de gestão para classificação dos resultados dos processos encerrados.';

COMMENT ON COLUMN processes.status IS
'Situação atual do processo judicial, definida pelo tipo enumerado process_status.';