COMMENT ON TABLE documents IS
'Cadastro de documentos associados aos clientes dos escritórios de advocacia. Armazena metadados dos arquivos, informações de armazenamento, integridade e controle de exclusão lógica.';

COMMENT ON COLUMN documents.id IS
'Identificador único do documento, armazenado no formato UUID.';

COMMENT ON COLUMN documents.office_id IS
'Identificador do escritório ao qual o documento pertence. Referencia a tabela offices.';

COMMENT ON COLUMN documents.uploaded_by_id IS
'Identificador do usuário responsável pelo envio do documento. Referencia a tabela users.';

COMMENT ON COLUMN documents.client_id IS
'Identificador do cliente ao qual o documento está associado. Referencia a tabela clients.';

COMMENT ON COLUMN documents.type IS
'Categorias de documentos que podem ser cadastrados no sistema para os clientes dos escritórios de advocacia.

Valores permitidos:
CONTRACT: Contrato;
POWER_OF_ATTORNEY: Procuração;
IDENTITY_DOCUMENT: Documento de identificação;
PROOF_OF_ADDRESS: Comprovante de endereço;
PROOF_OF_INCOME: Comprovante de renda;
EVIDENCE: Prova ou evidência;
PETITION: Petição;
LEGAL_OPINION: Parecer jurídico;
COURT_DECISION: Decisão judicial;
OTHER: Outros documentos.';

COMMENT ON COLUMN documents.original_name IS
'Nome original do arquivo enviado pelo usuário.';

COMMENT ON COLUMN documents.storage_key IS
'Chave ou identificador utilizado para localizar o arquivo no serviço ou sistema de armazenamento. Pode ser nulo enquanto não houver uma referência de armazenamento definida.';

COMMENT ON COLUMN documents.mime_type IS
'Tipo MIME do arquivo, utilizado para identificar seu formato e conteúdo.';

COMMENT ON COLUMN documents.size IS
'Tamanho do arquivo em bytes, armazenado como inteiro de 64 bits (BigInt).';

COMMENT ON COLUMN documents.checksum IS
'Valor de verificação de integridade do arquivo, utilizado para identificar alterações ou verificar sua consistência.';

COMMENT ON COLUMN documents.deleted_at IS
'Data e hora da exclusão lógica do documento. Quando preenchido, indica que o documento foi marcado como excluído, sem necessariamente remover seu registro do banco de dados.';

COMMENT ON COLUMN documents.created_at IS
'Data e hora de criação do registro do documento.';

COMMENT ON COLUMN documents.updated_at IS
'Data e hora da última atualização do registro do documento.';

COMMENT ON COLUMN documents.type IS
'Categoria do documento. Valores permitidos:
CONTRACT: Contrato;
POWER_OF_ATTORNEY: Procuração;
IDENTITY_DOCUMENT: Documento de identificação;
PROOF_OF_ADDRESS: Comprovante de endereço;
PROOF_OF_INCOME: Comprovante de renda;
EVIDENCE: Prova ou evidência;
PETITION: Petição;
LEGAL_OPINION: Parecer jurídico;
COURT_DECISION: Decisão judicial;
OTHER: Outros documentos.';