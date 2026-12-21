import { z } from 'zod';
import { TaskPriority } from '../../generated/prisma/enums.js';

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

const optionalUuid = (message: string) =>
  z.uuid({
    error: `${message} deve ser um UUID válido.`,
  }).nullable().optional();

const optionalDate = (message: string) =>
  z.iso
    .date({ error: `${message} deve estar no formato AAAA-MM-DD.` })
    .transform((val) => new Date(`${val}T00:00:00.000Z`))
    .nullable()
    .optional();

const taskFields = {
  title: z.string().trim().min(1, "O título é obrigatório."),

  description: z
    .string()
    .trim()
    .min(1, "A descrição não pode ser vazia.")
    .nullish(),

  priority: z.enum(TaskPriority),

  dueDate: optionalDate("A data de vencimento"),

  deadlineId: optionalUuid("O ID do prazo"),

  processId: optionalUuid("O ID do processo"),

  clientId: optionalUuid("O ID do cliente"),

  assignedToId: optionalUuid("O ID do responsável"),
};

export const taskSchema = {
  create: {
    body: z.object({
      ...taskFields,
    }),
  },
  list: {
    params: z.object({
      processId: z.uuid("O ID do processo deve ser um UUID válido."),
    }),
  },
};

export type TaskInputCreate = z.infer<typeof taskSchema.create.body>;
export type TaskInputList = z.infer<typeof taskSchema.list.params>;