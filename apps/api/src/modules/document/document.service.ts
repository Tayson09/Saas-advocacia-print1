import "multer";
import { randomUUID } from "node:crypto";
import { StatusCodes } from "http-status-codes";
import { AppError } from "../../helpers/errors/app-error.js";
import { ClientRepository } from "../clients/client.repository.js";
import { DocumentRepository } from "./document.repository.js";
import { StorageService } from "../storage/storage.service.js";
import { linkRepository } from "../lawyer-secretary-links/lawyer-secretary-links.repository.js";
import { CreateDocumentInput } from "./document.schema.js";
import { UserRole } from "../../generated/prisma/enums.js";
import { Client } from "../../generated/prisma/client.js";

const allowedMimeTypes: Record<string, string> = {
  "application/pdf": ".pdf",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document":
    ".docx",
};

interface CreateDocumentServiceInput {
  input: CreateDocumentInput;
  file?: Express.Multer.File;
  officeId: string;
  uploadedById: string;
  role: UserRole;
}

async function authorizeLawyer(userId: string, client: Client) {
  if (client.responsibleLawyerId !== userId) {
    throw new AppError(
      "Você não tem permissão para acessar os documentos deste cliente.",
      StatusCodes.FORBIDDEN,
      "DOCUMENT_ACCESS_FORBIDDEN",
    );
  }
}

async function authorizeSecretary(userId: string, client: Client) {
  const today = new Date();
  today.setUTCHours(0, 0, 0, 0);

  const activeLink = await linkRepository.hasActiveLink(
    userId,
    client.responsibleLawyerId,
    today,
  );

  if (!activeLink) {
    throw new AppError(
      "Você não tem permissão para acessar os documentos deste cliente.",
      StatusCodes.FORBIDDEN,
      "DOCUMENT_ACCESS_FORBIDDEN",
    );
  }
}

async function getDocumentOrThrow(documentId: string, officeId: string) {
  const document = await DocumentRepository.findById(documentId, officeId);

  if (!document) {
    throw new AppError(
      "Documento não encontrado.",
      StatusCodes.NOT_FOUND,
      "DOCUMENT_NOT_FOUND",
    );
  }

  return document;
}

function authorizeDocumentDeletion(
  role: UserRole,
  userId: string,
  client: Client,
) {
  if (role === "SECRETARY") {
    throw new AppError(
      "Você não tem permissão para excluir documentos.",
      StatusCodes.FORBIDDEN,
      "DOCUMENT_DELETE_FORBIDDEN",
    );
  }

  if (role === "LAWYER" && client.responsibleLawyerId !== userId) {
    throw new AppError(
      "Você não tem permissão para excluir documentos deste cliente.",
      StatusCodes.FORBIDDEN,
      "DOCUMENT_DELETE_FORBIDDEN",
    );
  }
}

async function getClientOrThrow(clientId: string, officeId: string) {
  const client = await ClientRepository.findById(clientId, officeId);

  if (!client) {
    throw new AppError(
      "Cliente não encontrado.",
      StatusCodes.NOT_FOUND,
      "CLIENT_NOT_FOUND",
    );
  }

  return client;
}

export const DocumentService = {
  async create(data: CreateDocumentServiceInput) {
    const { input, file, officeId, uploadedById, role } = data;

    // 1. Verifica se o arquivo foi enviado.
    if (!file) {
      throw new AppError(
        "Nenhum arquivo foi enviado.",
        StatusCodes.BAD_REQUEST,
        "FILE_REQUIRED",
      );
    }

    // 2. Verifica o tipo do arquivo.
    const extension = allowedMimeTypes[file.mimetype];

    if (!extension) {
      throw new AppError(
        "Formato de arquivo não permitido.",
        StatusCodes.BAD_REQUEST,
        "INVALID_FILE_TYPE",
      );
    }

    // 3. Verifica se o cliente pertence ao escritório.
    const client = await getClientOrThrow(input.clientId, officeId);

    // 4. Verifica se a secretária possui vínculo ativo
    // com o advogado responsável pelo cliente.
    if (role === "LAWYER") {
      await authorizeLawyer(uploadedById, client);
    }

    if (role === "SECRETARY") {
      await authorizeSecretary(uploadedById, client);
    }

    // 5. Gera um caminho único para o arquivo no Storage.
    const storageKey = `${officeId}/${input.clientId}/${randomUUID()}${extension}`;

    // 6. Envia o arquivo para o Supabase.
    const uploadedFile = await StorageService.upload(
      file.buffer,
      storageKey,
      file.mimetype,
    );

    // 7. Registra os metadados no PostgreSQL.
    try {
      const document = await DocumentRepository.create({
        input,
        officeId,
        uploadedById,
        storageKey: uploadedFile.path,
        originalName: file.originalname,
        mimeType: file.mimetype,
        size: file.size,
      });

      return {
        ...document,
        size: document.size.toString(),
      };
    } catch (error) {
      // 8. Se o cadastro falhar, tenta remover o arquivo enviado.
      try {
        await StorageService.remove(uploadedFile.path);
      } catch (cleanupError) {
        console.error(
          "Não foi possível remover o arquivo após falha no cadastro:",
          cleanupError,
        );
      }

      throw error;
    }
  },

  async listByClient(data: {
    clientId: string;
    officeId: string;
    userId: string;
    role: UserRole;
  }) {
    const { clientId, officeId, userId, role } = data;

    // 1. Verifica se o cliente existe no escritório.
    const client = await getClientOrThrow(clientId, officeId);

    // 2. Verifica as permissões de acesso ao cliente.
    if (role === "LAWYER") {
      await authorizeLawyer(userId, client);
    }

    if (role === "SECRETARY") {
      await authorizeSecretary(userId, client);
    }

    // 3. Busca os documentos do cliente.
    const documents = await DocumentRepository.findByClient(clientId, officeId);

    // 4. Converte BigInt para string, pois JSON não serializa BigInt.
    return documents.map((document) => ({
      ...document,
      size: document.size.toString(),
    }));
  },

  async getDownloadUrl(data: {
    documentId: string;
    officeId: string;
    userId: string;
    role: UserRole;
  }) {
    const { documentId, officeId, userId, role } = data;

    // 1. Busca o documento no escritório.
    const document = await getDocumentOrThrow(documentId, officeId);

    // 2. Busca o cliente associado ao documento.
    const client = await getClientOrThrow(document.clientId, officeId);

    // 3. Verifica as permissões de acesso ao cliente.
    if (role === "LAWYER") {
      await authorizeLawyer(userId, client);
    }

    if (role === "SECRETARY") {
      await authorizeSecretary(userId, client);
    }

    if (!document.storageKey) {
      throw new AppError(
        "Arquivo não encontrado no armazenamento.",
        StatusCodes.NOT_FOUND,
        "DOCUMENT_FILE_NOT_FOUND",
      );
    }
    // 4. Gera uma URL temporária para download.
    const downloadUrl = await StorageService.createSignedUrl(
      document.storageKey,
    );

    return {
      downloadUrl,
      originalName: document.originalName,
      mimeType: document.mimeType,
      size: document.size.toString(),
    };
  },

  async remove(data: {
    documentId: string;
    officeId: string;
    userId: string;
    role: UserRole;
  }) {
    const { documentId, officeId, userId, role } = data;

    // 1. Busca o documento no escritório.
    const document = await getDocumentOrThrow(documentId, officeId);

    // 3. Busca o cliente associado ao documento.
    const client = await getClientOrThrow(document.clientId, officeId);

    // 4. Verifica as permissões de exclusão.
    authorizeDocumentDeletion(role, userId, client);

    // 5. Marca o documento como excluído no banco.
    const deleted = await DocumentRepository.softDelete(documentId, officeId);

    if (deleted.count === 0) {
      throw new AppError(
        "Documento não encontrado.",
        StatusCodes.NOT_FOUND,
        "DOCUMENT_NOT_FOUND",
      );
    }

    // 6. Remove o arquivo do Supabase.
    if (document.storageKey) {
      try {
        await StorageService.remove(document.storageKey);
      } catch (error) {
        // 7. Se a remoção falhar, tenta restaurar o registro.
        try {
          await DocumentRepository.restore(documentId, officeId);
        } catch (restoreError) {
          console.error(
            "Não foi possível restaurar o documento após falha na remoção do Storage:",
            restoreError,
          );
        }

        throw error;
      }
    }

    return {
      message: "Documento excluído com sucesso.",
    };
  },
};
