import { z } from "zod";
import { DocumentType } from "../../generated/prisma/enums.js";

export const createDocumentSchema = z.object({
  clientId: z.uuid({ error: "ID do cliente inválido" }),
  type: z
    .enum(DocumentType, {
      error: "Tipo de documento inválido",
    })
    .default(DocumentType.OTHER),
});

export type CreateDocumentInput = z.infer<typeof createDocumentSchema>;
