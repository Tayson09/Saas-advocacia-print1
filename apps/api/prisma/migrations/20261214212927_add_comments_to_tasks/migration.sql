COMMENT ON TABLE tasks IS
'Tarefas e atividades cadastradas pelos usuários dos escritórios de advocacia. Permite organizar, atribuir responsáveis, definir prioridades e acompanhar a execução de atividades, podendo vinculá-las a prazos, processos ou clientes.';

COMMENT ON COLUMN tasks.id IS
'Identificador único da tarefa, armazenado no formato UUID.';

COMMENT ON COLUMN tasks.title IS
'Título ou nome da tarefa.';

COMMENT ON COLUMN tasks.description IS
'Descrição detalhada da atividade a ser executada, quando informada.';

COMMENT ON COLUMN tasks.status IS
'Situação atual da tarefa, definida pelo enum TaskStatus.';

COMMENT ON COLUMN tasks.priority IS
'Prioridade de execução da tarefa, definida pelo enum TaskPriority.';

COMMENT ON COLUMN tasks.due_date IS
'Data limite ou data prevista para a conclusão da tarefa, quando informada.';

COMMENT ON COLUMN tasks.completed_at IS
'Data e hora em que a tarefa foi concluída. Permanece nula enquanto a tarefa não estiver concluída.';

COMMENT ON COLUMN tasks.office_id IS
'Identificador do escritório ao qual a tarefa pertence. Referencia a tabela offices.';

COMMENT ON COLUMN tasks.created_by_id IS
'Identificador do usuário que cadastrou a tarefa. Referencia a tabela users.';

COMMENT ON COLUMN tasks.assigned_to_id IS
'Identificador do usuário responsável pela execução da tarefa. Referencia a tabela users. Pode permanecer nulo quando não houver responsável atribuído.';

COMMENT ON COLUMN tasks.deadline_id IS
'Identificador do prazo ao qual a tarefa está associada, quando informado. Referencia a tabela deadlines.';

COMMENT ON COLUMN tasks.process_id IS
'Identificador do processo ao qual a tarefa está associada, quando informado. Referencia a tabela processes.';

COMMENT ON COLUMN tasks.client_id IS
'Identificador do cliente ao qual a tarefa está associada diretamente, quando informado. Referencia a tabela clients.';

COMMENT ON COLUMN tasks.created_at IS
'Data e hora de criação do registro da tarefa.';

COMMENT ON COLUMN tasks.updated_at IS
'Data e hora da última atualização do registro da tarefa.';