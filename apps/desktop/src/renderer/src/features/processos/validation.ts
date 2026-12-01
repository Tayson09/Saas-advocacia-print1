import type { ProcessStatus } from './api'

export interface ProcessForm {
  cnj: string
  status: ProcessStatus
  clientId: string
  class: string
  court: string
  district: string
  subjectIds: string[]
}

export type ProcessFieldErrors = Partial<
  Record<'cnj' | 'status' | 'clientId', string>
>

const CNJ_REGEX = /^\d{7}-\d{2}\.\d{4}\.\d\.\d{2}\.\d{4}$/

export function formatCnj(value: string): string {
  const d = value.replace(/\D/g, '').slice(0, 20)

  let result = d.slice(0, 7)

  if (d.length > 7) result += `-${d.slice(7, 9)}`
  if (d.length > 9) result += `.${d.slice(9, 13)}`
  if (d.length > 13) result += `.${d.slice(13, 14)}`
  if (d.length > 14) result += `.${d.slice(14, 16)}`
  if (d.length > 16) result += `.${d.slice(16, 20)}`

  return result
}

export function validateProcessForm(form: ProcessForm): ProcessFieldErrors {
  const errors: ProcessFieldErrors = {}

  if (!CNJ_REGEX.test(form.cnj.trim())) {
    errors.cnj = 'O número CNJ deve seguir o formato NNNNNNN-DD.AAAA.J.TR.OOOO.'
  }

  if (!form.status) {
    errors.status = 'Selecione o status do processo.'
  }

  if (!form.clientId) {
    errors.clientId = 'Selecione o cliente.'
  }

  return errors
}
