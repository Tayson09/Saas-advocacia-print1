import "multer";
import { randomUUID } from "node:crypto";
import { StatusCodes } from "http-status-codes";
import { AppError } from "../../helpers/errors/app-error.js";
import { ClientRepository } from "../clients/repository.js";
import { DocumentRepository } from "./document.repository.js";
import { StorageService } from "../storage/storage.service.js";
import { linkRepository } from "../lawyer-secretary-links/lawyer-secretary-links.repository.js";
import { CreateDocumentInput } from "./document.schema.js";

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
  role: "ADMIN" | "LAWYER" | "SECRETARY";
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
    const client = await ClientRepository.findById(input.clientId, officeId);

    if (!client) {
      throw new AppError(
        "Cliente não encontrado.",
        StatusCodes.NOT_FOUND,
        "CLIENT_NOT_FOUND",
      );
    }

    // 4. Verifica se a secretária possui vínculo ativo
    // com o advogado responsável pelo cliente.
    if (role === "SECRETARY") {
      const today = new Date();
      today.setUTCHours(0, 0, 0, 0);

      const activeLink = await linkRepository.hasActiveLink(
        uploadedById,
        client.responsibleLawyerId,
        today,
      );

      if (!activeLink) {
        throw new AppError(
          "Você não tem permissão para enviar documentos para este cliente.",
          StatusCodes.FORBIDDEN,
          "DOCUMENT_UPLOAD_FORBIDDEN",
        );
      }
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
};
