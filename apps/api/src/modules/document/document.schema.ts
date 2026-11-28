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
};


export type CreateDocumentInput = z.infer<typeof documentSchemas.create>;
