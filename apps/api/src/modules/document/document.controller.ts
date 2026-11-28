import { Request, Response } from "express";
import { StatusCodes } from "http-status-codes";
import { DocumentService } from "./document.service.js";
import { CreateDocumentInput } from "./document.schema.js";

export const DocumentController = {
  async create(req: Request, res: Response) {
    const input = req.body as CreateDocumentInput;

    console.log("Role:", res.locals.role);
console.log("User:", res.locals.userId);
console.log("Office:", res.locals.officeId);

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
};
