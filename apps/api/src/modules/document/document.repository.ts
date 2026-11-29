import { DbClient, defaultDb } from "../../lib/db.js";
import { CreateDocumentInput } from "./document.schema.js";

interface CreateDocumentRepositoryInput {
  input: CreateDocumentInput;
  officeId: string;
  uploadedById: string;
  storageKey: string;
  originalName: string;
  mimeType: string;
  size: number;
}

export const DocumentRepository = {
  async create(data: CreateDocumentRepositoryInput, db: DbClient = defaultDb) {
    return db.document.create({
      data: {
        officeId: data.officeId,
        uploadedById: data.uploadedById,
        clientId: data.input.clientId,

        type: data.input.type,

        storageKey: data.storageKey,
        originalName: data.originalName,
        mimeType: data.mimeType,
        size: BigInt(data.size),
      },
    });
  },

  async findById(id: string, officeId: string, db: DbClient = defaultDb) {
    return db.document.findFirst({
      where: {
        id,
        officeId,
        deletedAt: null,
      },
    });
  },

  async findByClient(
    clientId: string,
    officeId: string,
    db: DbClient = defaultDb,
  ) {
    return db.document.findMany({
      where: {
        clientId,
        officeId,
        deletedAt: null,
      },
      orderBy: {
        createdAt: "desc",
      },
    });
  },

  async softDelete(id: string, officeId: string, db: DbClient = defaultDb) {
    return db.document.updateMany({
      where: {
        id,
        officeId,
        deletedAt: null,
      },
      data: {
        deletedAt: new Date(),
      },
    });
  },

  async restore(id: string, officeId: string, db: DbClient = defaultDb) {
    return db.document.updateMany({
      where: {
        id,
        officeId,
      },
      data: {
        deletedAt: null,
      },
    });
  },
};
