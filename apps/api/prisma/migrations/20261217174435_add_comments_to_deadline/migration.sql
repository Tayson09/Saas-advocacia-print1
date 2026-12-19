COMMENT ON TABLE deadline IS
'Prazos e compromissos cadastrados pelos usuários dos escritórios de advocacia. Permite registrar obrigações, definir datas limite, atribuir responsáveis e acompanhar seu cumprimento, podendo vinculá-los a processos ou clientes e associar tarefas relacionadas à sua execução.';

COMMENT ON COLUMN deadline.id IS
'Identificador único do prazo, armazenado no formato UUID.';

COMMENT ON COLUMN deadline.title IS
'Título ou nome do prazo.';

COMMENT ON COLUMN deadline.description IS
'Descrição detalhada da obrigação ou do compromisso representado pelo prazo, quando informada.';

COMMENT ON COLUMN deadline.due_date IS
'Data limite para o cumprimento da obrigação ou do compromisso.';

COMMENT ON COLUMN deadline.type IS
'Tipo do prazo, definido pelo enum DeadlineType.';

COMMENT ON COLUMN deadline.status IS
'Situação atual do prazo, definida pelo enum DeadlineStatus.';

COMMENT ON COLUMN deadline.observation IS
'Observações adicionais sobre o prazo, seu acompanhamento ou cumprimento, quando informadas.';

COMMENT ON COLUMN deadline.completed_at IS
'Data em que o prazo foi efetivamente cumprido. Permanece nula enquanto o prazo não estiver concluído.';

COMMENT ON COLUMN deadline.created_by_id IS
'Identificador do usuário que cadastrou o prazo. Referencia a tabela users.';

COMMENT ON COLUMN deadline.process_id IS
'Identificador do processo ao qual o prazo está associado, quando informado. Referencia a tabela processes. Não pode ser preenchido simultaneamente com client_id.';

COMMENT ON COLUMN deadline.assigned_to_id IS
'Identificador do usuário responsável pelo cumprimento do prazo. Referencia a tabela users. Pode permanecer nulo quando não houver responsável atribuído.';

COMMENT ON COLUMN deadline.client_id IS
'Identificador do cliente ao qual o prazo está associado diretamente, quando informado. Referencia a tabela clients. Não pode ser preenchido simultaneamente com process_id.';

COMMENT ON COLUMN deadline.created_at IS
'Data e hora de criação do registro do prazo.';

COMMENT ON COLUMN deadline.updated_at IS
'Data e hora da última atualização do registro do prazo.';