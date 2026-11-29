import { z } from "zod";
import { DocumentType } from "../../generated/prisma/enums.js"; // ou o caminho do seu prisma client gerado

export const documentSchemas = {
  create: z.object({
    clientId: z.uuid({ error: "ID do cliente inválido" }),
    type: z
      .enum(DocumentType, {
        error: "Tipo de documento inválido",
      })
      .default(DocumentType.OTHER),
  }),
  clientIdParam: z.object({
    clientId: z.uuid({ error: "ID do cliente inválido" }),
  }),
  documentIdParam: z.object({
    documentId: z.uuid({ error: "ID do documento inválido" }),
  }),
};

export type CreateDocumentInput = z.infer<typeof documentSchemas.create>;
export type ClientIdParamInput = z.infer<typeof documentSchemas.clientIdParam>;
export type DocumentIdParamInput = z.infer<typeof documentSchemas.documentIdParam>;
