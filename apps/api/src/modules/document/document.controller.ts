import { Request, Response } from "express";
import { StatusCodes } from "http-status-codes";
import { DocumentService } from "./document.service.js";
import {
  CreateDocumentInput,
  ClientIdParamInput,
  DocumentIdParamInput,
} from "./document.schema.js";

export const DocumentController = {
  async create(req: Request, res: Response) {
    const input = req.body as CreateDocumentInput;

    const document = await DocumentService.create({
      input,
      file: req.file,
      officeId: res.locals.officeId,
      uploadedById: res.locals.userId,
      role: res.locals.role,
    });

    return res.status(StatusCodes.CREATED).json({
      message: "Documento cadastrado com sucesso.",
      data: document,
    });
  },

  async listByClient(req: Request, res: Response) {
    const { clientId } = req.params as ClientIdParamInput;

    const documents = await DocumentService.listByClient({
      clientId,
      officeId: res.locals.officeId,
      userId: res.locals.userId,
      role: res.locals.role,
    });

    return res.status(StatusCodes.OK).json({ documents });
  },

  async getDownloadUrl(req: Request, res: Response) {
    const { documentId } = req.params as DocumentIdParamInput;

    const result = await DocumentService.getDownloadUrl({
      documentId,
      officeId: res.locals.officeId,
      userId: res.locals.userId,
      role: res.locals.role,
    });

    return res.status(StatusCodes.OK).json(result);
  },

  async remove(req: Request, res: Response) {
    const { documentId } = req.params as DocumentIdParamInput;

    const result = await DocumentService.remove({
      documentId,
      officeId: res.locals.officeId,
      userId: res.locals.userId,
      role: res.locals.role,
    });

    return res.status(StatusCodes.OK).json(result);
  },
};
