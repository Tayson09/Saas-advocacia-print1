import { apiRequest } from '../../lib/http'

// Contrato do backend:
//   POST /api/deadline                 -> cria prazo (vinculado a processo, cliente, ou interno)
//   GET  /api/deadline/accessible      -> prazos visíveis ao usuário autenticado
//   GET  /api/deadline/process/:id     -> prazos de um processo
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
  assignedTo?: { id: string; name: string } | null
  createdById: string
  createdBy?: { id: string; name: string }
  process: {
    id: string
    cnj: string
    responsibleLawyerId: string
  } | null
  client: { id: string; name: string } | null
}

export interface UserOption {
  id: string
  name: string
  role: string
}

export interface CreateDeadlineInput {
  title: string
  description?: string
  officeId: string
  processId?: string | null
  clientId?: string | null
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

export async function listDeadlinesByProcess(processId: string): Promise<DeadlineSummary[]> {
  const data = await apiRequest<{ data?: DeadlineSummary[] }>(`/deadline/process/${processId}`)
  return data.data ?? []
}

export async function listAvailableAssignees(): Promise<UserOption[]> {
  const data = await apiRequest<{ users?: UserOption[] }>('/user/available-assignees')
  return data.users ?? []
}
