import type { DeadlineType } from './api'

export type PrazoLinkType = 'none' | 'client' | 'process'

export interface PrazoForm {
  title: string
  description: string
  linkType: PrazoLinkType
  processId: string
  clientId: string
  dueDate: string
  type: DeadlineType | ''
  observation: string
  assignedToId: string
}

export type PrazoFieldErrors = Partial<
  Record<'title' | 'processId' | 'clientId' | 'dueDate' | 'type', string>
>

function todayStr(): string {
  return new Date().toISOString().slice(0, 10)
}

export function validatePrazoForm(form: PrazoForm): PrazoFieldErrors {
  const errors: PrazoFieldErrors = {}

  if (!form.title.trim()) {
    errors.title = 'Informe o título do prazo.'
  }
  if (form.linkType === 'process' && !form.processId) {
    errors.processId = 'Selecione o processo.'
  }
  if (form.linkType === 'client' && !form.clientId) {
    errors.clientId = 'Selecione o cliente.'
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
