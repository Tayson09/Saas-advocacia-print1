import type { DeadlineType } from './api'

export interface PrazoForm {
  title: string
  description: string
  processId: string
  dueDate: string
  type: DeadlineType | ''
  observation: string
  assignedToId: string
}

export type PrazoFieldErrors = Partial<
  Record<'title' | 'processId' | 'dueDate' | 'type', string>
>

function todayStr(): string {
  return new Date().toISOString().slice(0, 10)
}

export function validatePrazoForm(form: PrazoForm): PrazoFieldErrors {
  const errors: PrazoFieldErrors = {}

  if (!form.title.trim()) {
    errors.title = 'Informe o título do prazo.'
  }
  if (!form.processId) {
    errors.processId = 'Selecione o processo.'
  }
  if (!form.dueDate) {
    errors.dueDate = 'Informe a data de vencimento.'
  } else if (form.dueDate < todayStr()) {
    errors.dueDate = 'A data de vencimento não pode ser anterior a hoje.'
  }
  if (!form.type) {
    errors.type = 'Selecione o tipo de prazo.'
  }

  return errors
}
