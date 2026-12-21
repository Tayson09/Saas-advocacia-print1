import { apiRequest } from '../../lib/http'

// Contrato do backend:
//   POST /api/process       -> cria processo
//   GET  /api/process       -> lista processos (filtrado por perfil: ADMIN vê todos, LAWYER vê os seus, SECRETARY vê dos advogados vinculados)

export type ProcessStatus = 'ACTIVE' | 'ARCHIVED' | 'SUSPENDED' | 'CLOSED'

export interface SubjectOption {
  id: string
  name: string
}

export interface ProcessSummary {
  id: string
  cnj: string
  status: ProcessStatus
  class: string | null
  court: string | null
  district: string | null
  createdAt: string
  client: {
    id: string
    name: string
  }
  responsibleLawyer: {
    id: string
    name: string
  }
  subjects: { id: string; name: string }[]
}

export interface CreateProcessInput {
  cnj: string
  status: ProcessStatus
  clientId: string
  class?: string
  court?: string
  district?: string
  subjectIds: string[]
}

export async function createProcess(input: CreateProcessInput): Promise<{ id: string }> {
  const data = await apiRequest<{ data: { id: string } }>('/process', {
    method: 'POST',
    body: JSON.stringify(input)
  })
  return data.data
}

export async function listProcesses(): Promise<ProcessSummary[]> {
  const data = await apiRequest<{ data?: ProcessSummary[] }>('/process')
  return data.data ?? []
}

export async function listSubjects(): Promise<SubjectOption[]> {
  const data = await apiRequest<{ data?: SubjectOption[] }>('/subject')
  return data.data ?? []
}

export async function listProcessesByClient(clientId: string): Promise<ProcessSummary[]> {
  const data = await apiRequest<{ data?: ProcessSummary[] }>(`/process/client/${clientId}`)
  return data.data ?? []
}

export const processStatusLabels: Record<ProcessStatus, string> = {
  ACTIVE: 'Ativo',
  ARCHIVED: 'Arquivado',
  SUSPENDED: 'Suspenso',
  CLOSED: 'Encerrado'
}
