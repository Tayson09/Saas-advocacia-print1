import { apiRequest } from '../../lib/http'

// Contrato do backend:
//   POST /api/deadline                 -> cria prazo vinculado a um processo
//   GET  /api/deadline/accessible      -> prazos visíveis ao usuário autenticado
//   GET  /api/user/available-assignees -> usuários que podem ser responsáveis (filtrado por perfil)

export type DeadlineType = 'FATAL' | 'AUDIENCE' | 'DILIGENCE'
export type DeadlineStatus = 'PENDING' | 'COMPLETED' | 'CANCELLED'

export interface DeadlineSummary {
  id: string
  title: string
  description: string | null
  dueDate: string
  type: DeadlineType
  status: DeadlineStatus
  observation: string | null
  assignedToId: string | null
  createdById: string
  process: {
    id: string
    cnj: string
    responsibleLawyerId: string
  }
}

export interface UserOption {
  id: string
  name: string
  role: string
}

export interface CreateDeadlineInput {
  title: string
  description?: string
  processId: string
  dueDate: string
  type: DeadlineType
  observation?: string
  assignedToId?: string | null
}

export const deadlineTypeLabels: Record<DeadlineType, string> = {
  FATAL: 'Fatal',
  AUDIENCE: 'Audiência',
  DILIGENCE: 'Diligência'
}

export async function createDeadline(input: CreateDeadlineInput): Promise<{ id: string }> {
  return apiRequest<{ id: string }>('/deadline', {
    method: 'POST',
    body: JSON.stringify(input)
  })
}

export async function listDeadlines(): Promise<DeadlineSummary[]> {
  const data = await apiRequest<{ data?: DeadlineSummary[] }>('/deadline/accessible')
  return data.data ?? []
}

export async function listAvailableAssignees(): Promise<UserOption[]> {
  const data = await apiRequest<{ users?: UserOption[] }>('/user/available-assignees')
  return data.users ?? []
}
