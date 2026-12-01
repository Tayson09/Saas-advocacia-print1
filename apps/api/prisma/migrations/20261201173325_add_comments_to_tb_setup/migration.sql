COMMENT ON TABLE system_setup IS
'Armazena o estado da configuração inicial do sistema, permitindo identificar se o processo de configuração do primeiro administrador foi concluído.';

COMMENT ON COLUMN system_setup.id IS
'Identificador do registro de configuração do sistema.';

COMMENT ON COLUMN system_setup.completed_at IS
'Data e hora em que a configuração inicial do sistema foi concluída.';
