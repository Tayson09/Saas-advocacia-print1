COMMENT ON TABLE process_subjects IS
'Tabela associativa que estabelece o relacionamento entre processos jurídicos e assuntos cadastrados nos escritórios. Permite associar múltiplos assuntos a um processo e um mesmo assunto a diferentes processos.';

COMMENT ON COLUMN process_subjects.process_id IS
'Identificador do processo associado ao assunto. Chave estrangeira para processes.';

COMMENT ON COLUMN process_subjects.subject_id IS
'Identificador do assunto jurídico associado ao processo. Chave estrangeira para subjects.';