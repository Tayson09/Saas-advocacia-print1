import { z } from "zod";
import { DeadlineType } from "../../generated/prisma/enums.js";
z.object({
  id: z.uuid("O ID informado não é um UUID válido"),
});
const requiredDate = (message: string) =>
  z.iso
    .date({ error: `${message} deve estar no formato AAAA-MM-DD.` })
    .transform((val) => new Date(val));

const deadlineFields = {
  title: z.string().trim().min(1, "O título é obrigatório."),
  description: z
    .string()
    .trim()
    .min(1, "A descrição não pode ser vazia.")
    .nullish(),
  processId: z.uuid("O ID do processo deve ser um UUID válido.").nullish(),
  clientId: z.uuid("O ID do cliente deve ser um UUID válido.").nullish(),
  officeId: z.uuid("O ID do escritório deve ser um UUID válido"),
  dueDate: requiredDate("A data de vencimento"),
  type: z.enum(DeadlineType),
  observation: z.string().trim().nullable().optional(),
  assignedToId: z.uuid().nullable().optional(),
};

export const deadlineSchema = {
  create: {
    body: z
      .object({
        ...deadlineFields,
      })
      .refine((data) => !(data.processId && data.clientId), {
        message:
          "O prazo não pode estar vinculado simultaneamente a um processo e a um cliente.",
        path: ["clientId"],
      }),
  },
  list: {
    params: z.object({
      processId: z.uuid("O ID do processo deve ser um UUID válido")
    })
  }
};

export type DeadlineInputCreate = z.infer<typeof deadlineSchema.create.body>;
export type DeadlineInputList = z.infer<typeof deadlineSchema.list.params>;
