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
  return d
    .replace(/^(\d{7})(\d)/, '$1-$2')
    .replace(/^(\d{7}-\d{2})(\d)/, '$1.$2')
    .replace(/(\d{4})(\d)/, '$1.$2')
    .replace(/(\d{4}\.\d)(\d)/, '$1.$2')
    .replace(/(\d{4}\.\d\.\d{2})(\d)/, '$1.$2')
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
