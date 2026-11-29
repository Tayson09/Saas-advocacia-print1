import { getDatabase } from '../database/database';
import {
  LocalDocumentRepository,
  type LocalDocument
} from '../database/repositories/LocalDocumentRepository';
import { SyncQueueRepository } from '../database/repositories/SyncQueueRepository';
import { DocumentStorage } from '../storage/DocumentStorage';

export interface AttachDocumentData {
  fileBuffer: Buffer;
  originalName: string;
  mimeType: string;
  clientId: string;
  type: string;
}

export const LocalDocumentService = {
  /**
   * Salva o arquivo no computador, registra seus metadados
   * e cria uma operação UPLOAD na fila.
   */
  async attach(data: AttachDocumentData): Promise<LocalDocument> {
    const localPath = await DocumentStorage.save(data.fileBuffer, data.originalName);

    try {
      const db = getDatabase();

      const transaction = db.transaction(() => {
        const document = LocalDocumentRepository.create({
          clientId: data.clientId,
          type: data.type,
          originalName: data.originalName,
          mimeType: data.mimeType,
          size: data.fileBuffer.length,
          localPath,
          offlineAvailable: true,
          syncStatus: 'PENDING_UPLOAD'
        });

        SyncQueueRepository.create({
          operation: 'UPLOAD',
          localDocumentId: document.localId,
          payload: JSON.stringify({
            clientId: data.clientId,
            type: data.type
          })
        });

        return document;
      });

      return transaction();
    } catch (error) {
      // Se o SQLite falhar, tentamos remover o arquivo físico.
      try {
        await DocumentStorage.remove(localPath);
      } catch (cleanupError) {
        console.error(
          'Não foi possível remover o arquivo após falha no cadastro local:',
          cleanupError
        );
      }

      throw error;
    }
  },

  /**
   * Exclui um documento criado offline ou agenda
   * a exclusão de um documento que já existe no servidor.
   */
  async remove(localDocumentId: string): Promise<boolean> {
    const document = LocalDocumentRepository.findById(localDocumentId);

    if (!document) {
      return false;
    }

    const operations = SyncQueueRepository.findByDocumentId(localDocumentId);

    // Não podemos cancelar com segurança uma operação
    // que já está sendo executada pelo sincronizador.
    const processingOperation = operations.find((operation) => operation.status === 'PROCESSING');

    if (processingOperation) {
      throw new Error(
        'O documento possui uma operação em processamento. Tente excluí-lo novamente após a sincronização.'
      );
    }

    // CASO 1: documento ainda não foi enviado ao servidor.
    if (!document.remoteId) {
      return this.removeLocalDocument(document);
    }

    // CASO 2: documento já existe no servidor.
    const existingDeleteOperation = operations.find(
      (operation) => operation.operation === 'DELETE_REMOTE'
    );

    if (document.syncStatus === 'PENDING_DELETE' && existingDeleteOperation) {
      // A exclusão já está agendada.
      return true;
    }

    const db = getDatabase();

    const transaction = db.transaction(() => {
      const updatedDocument = LocalDocumentRepository.update(localDocumentId, {
        syncStatus: 'PENDING_DELETE'
      });

      if (!updatedDocument) {
        throw new Error('Não foi possível atualizar o documento local.');
      }

      if (!existingDeleteOperation) {
        SyncQueueRepository.create({
          operation: 'DELETE_REMOTE',
          localDocumentId,
          payload: null
        });
      }
    });

    transaction();

    // Não removemos o arquivo físico nem o registro local.
    // O SyncService fará isso após a confirmação do servidor.
    return true;
  },

  /**
   * Cancela operações pendentes e exclui um documento
   * que ainda não possui registro no servidor.
   */
  async removeLocalDocument(document: LocalDocument): Promise<boolean> {
    const db = getDatabase();

    const transaction = db.transaction(() => {
      SyncQueueRepository.deleteByDocumentId(document.localId);

      const deleted = LocalDocumentRepository.delete(document.localId);

      if (!deleted) {
        throw new Error('Não foi possível excluir o documento local.');
      }
    });

    transaction();

    // A exclusão do registro SQLite já foi confirmada.
    // Agora removemos o arquivo físico.
    try {
      await DocumentStorage.remove(document.localPath);
    } catch (error) {
      throw new Error(
        'O documento foi removido do banco local, mas não foi possível remover o arquivo físico. Será necessária uma limpeza posterior.',
        { cause: error }
      );
    }

    return true;
  }
};
