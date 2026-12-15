import type { TaskPriority } from './api'

export type LinkType = 'none' | 'client' | 'process'

export interface TarefaForm {
  title: string
  description: string
  priority: TaskPriority
  dueDate: string
  assignedToId: string
  linkType: LinkType
  clientId: string
  processId: string
  deadlineId: string
}

export type TarefaFieldErrors = Partial<
  Record<'title' | 'dueDate' | 'clientId' | 'processId', string>
>

function todayStr(): string {
  return new Date().toISOString().slice(0, 10)
}

export function validateTarefaForm(form: TarefaForm): TarefaFieldErrors {
  const errors: TarefaFieldErrors = {}

  if (!form.title.trim()) {
    errors.title = 'Informe o título da tarefa.'
  }
  if (form.dueDate && form.dueDate < todayStr()) {
    errors.dueDate = 'A data de vencimento não pode ser anterior a hoje.'
  }
  if (form.linkType === 'client' && !form.clientId) {
    errors.clientId = 'Selecione o cliente.'
  }
  if (form.linkType === 'process' && !form.processId) {
    errors.processId = 'Selecione o processo.'
  }

  return errors
}
