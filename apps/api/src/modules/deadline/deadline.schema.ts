import { z } from "zod";
import { DeadlineType } from "../../generated/prisma/enums.js";

const idParamsSchema = z.object({
  id: z.uuid("O ID informado não é um UUID válido"),
});

const requiredUuid = (message: string): z.ZodUUID => {
  return z.uuid({
    error: (issue) =>
      issue.input === undefined
        ? `${message} é obrigatório.`
        : `${message} deve ser um UUID válido.`,
  });
};

const requiredDate = (message: string) =>
  z.iso
    .date(`${message} deve estar no formato AAAA-MM-DD.`)
    .transform((val) => new Date(val));

const deadlineFields = {
  title: z.string().trim().min(1, "O título é obrigatório."),
  description: z
    .string()
    .trim()
    .min(1, "A descrição não pode ser vazia.")
    .nullish(),
  processId: z.uuid().nullish(),
  clientId: z.uuid().nullish(),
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
};

export type DeadlineInputCreate = z.infer<typeof deadlineSchema.create.body>;
