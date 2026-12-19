import { z } from "zod";
import { ProcessStatus } from "../../generated/prisma/enums.js";

const idParamsSchema = z.object({
  id: z.uuid("O ID informado não é um UUID válido."),
});

const requiredUuid = (message: string): z.ZodUUID => {
  return z.uuid({
    error: (issue) =>
      issue.input === undefined
        ? `${message} é obrigatório.`
        : `${message} deve ser um UUID válido.`,
  });
};

const processStatusSchema = z.enum(ProcessStatus);

export const processSchema = {
  create: {
    body: z.object({
      cnj: z
        .string()
        .trim()
        .regex(
          /^\d{7}-\d{2}\.\d{4}\.\d\.\d{2}\.\d{4}$/,
          "O número CNJ deve seguir o formato NNNNNNN-DD.AAAA.J.TR.OOOO.",
        )
        .transform((value) => value.replace(/\D/g, "")),

      status: processStatusSchema,

      clientId: requiredUuid("O ID do cliente"),

      class: z
        .string()
        .trim()
        .max(150, "A classe deve ter no máximo 150 caracteres.")
        .nullish(),

      court: z
        .string()
        .trim()
        .max(150, "A vara deve ter no máximo 150 caracteres.")
        .nullish(),

      district: z
        .string()
        .trim()
        .max(150, "A comarca deve ter no máximo 150 caracteres.")
        .nullish(),

      subjectIds: z
        .array(z.uuid("O ID do assunto deve ser um UUID válido."))
        .default([])
        .refine(
          (ids) => new Set(ids).size === ids.length,
          "Não é permitido informar assuntos duplicados.",
        ),
    }),
  },
  list: {
    params: z.object({
      clientId: z.uuid("O ID do cliente deve ser um UUID válido."),
    })
  },

  find: {
    params: idParamsSchema,
  },
};

export type ProcessInput = z.infer<typeof processSchema.create.body>;
export type ProcessParamsInput = z.infer<typeof processSchema.find.params>;
export type ProcessInputList = z.infer<typeof processSchema.list.params>;
