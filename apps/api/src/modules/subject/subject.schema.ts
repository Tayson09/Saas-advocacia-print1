import { z } from "zod";

const idParamsSchema = z.object({
  id: z.uuid("O ID informado não é um UUID válido."),
});

export const subjectSchema = {
  create: {
    body: z.object({
      name: z
        .string()
        .trim()
        .min(1, "O nome do assunto é obrigatório.")
        .max(100, "O nome do assunto deve ter no máximo 100 caracteres."),
    }),
  },

  find: {
    params: idParamsSchema,
  },
};

export type SubjectInput = z.infer<typeof subjectSchema.create.body>;
export type SubjectParamsInput = z.infer<typeof subjectSchema.find.params>;
