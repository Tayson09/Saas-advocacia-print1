COMMENT ON TABLE lawyer_secretary_links IS
'Armazena os vínculos profissionais entre advogados e secretários de um escritório, registrando o período de vigência e, quando aplicável, as informações sobre o cancelamento do vínculo.';

COMMENT ON COLUMN lawyer_secretary_links.id IS
'Identificador único do vínculo entre advogado e secretário (UUID).';

COMMENT ON COLUMN lawyer_secretary_links.lawyer_id IS
'Identificador do usuário com papel de advogado associado ao vínculo.';

COMMENT ON COLUMN lawyer_secretary_links.secretary_id IS
'Identificador do usuário com papel de secretário associado ao vínculo.';

COMMENT ON COLUMN lawyer_secretary_links.canceled_by_id IS
'Identificador do usuário responsável pelo cancelamento do vínculo. NULL indica que não há um responsável pelo cancelamento registrado.';

COMMENT ON COLUMN lawyer_secretary_links.start_date IS
'Data de início da vigência do vínculo entre advogado e secretário.';

COMMENT ON COLUMN lawyer_secretary_links.end_date IS
'Data de encerramento da vigência do vínculo. NULL indica que o vínculo não possui uma data de encerramento registrada.';

COMMENT ON COLUMN lawyer_secretary_links.cancellation_reason IS
'Justificativa apresentada para o cancelamento do vínculo. NULL indica que não há justificativa registrada.';

COMMENT ON COLUMN lawyer_secretary_links.canceled_at IS
'Data e hora em que o cancelamento do vínculo foi registrado. NULL indica que o vínculo não foi cancelado.';

COMMENT ON COLUMN lawyer_secretary_links.created_at IS
'Data e hora de criação do registro do vínculo.';

COMMENT ON COLUMN lawyer_secretary_links.updated_at IS
'Data e hora da última atualização do registro do vínculo.';
