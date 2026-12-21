import { apiRequest } from '../../lib/http'

// Contrato do backend:
//   POST /api/task                     -> cria tarefa
//   GET  /api/task                     -> lista tarefas acessíveis ao usuário
//   GET  /api/task/process/:id         -> tarefas de um processo
//   GET  /api/user/available-assignees -> usuários que podem ser responsáveis (filtrado por perfil)

export type TaskPriority = 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT'
export type TaskStatus = 'PENDING' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED'

export interface TaskSummary {
  id: string
  title: string
  description: string | null
  priority: TaskPriority
  status: TaskStatus
  dueDate: string | null
  assignedTo: { id: string; name: string; email: string } | null
  createdBy: { id: string; name: string; email: string }
  deadline: { id: string; title: string } | null
  process: { id: string; cnj: string } | null
  client: { id: string; name: string } | null
}

export interface UserOption {
  id: string
  name: string
  role: string
}

export interface CreateTaskInput {
  title: string
  description?: string
  priority: TaskPriority
  dueDate?: string | null
  assignedToId?: string | null
  clientId?: string | null
  processId?: string | null
  deadlineId?: string | null
}

export const taskPriorityLabels: Record<TaskPriority, string> = {
  LOW: 'Baixa',
  MEDIUM: 'Média',
  HIGH: 'Alta',
  URGENT: 'Urgente'
}

export async function createTask(input: CreateTaskInput): Promise<{ id: string }> {
  return apiRequest<{ id: string }>('/task', {
    method: 'POST',
    body: JSON.stringify(input)
  })
}

export async function listTasks(): Promise<TaskSummary[]> {
  const data = await apiRequest<{ data?: TaskSummary[] }>('/task')
  return data.data ?? []
}

export async function listTasksByProcess(processId: string): Promise<TaskSummary[]> {
  const data = await apiRequest<{ data?: TaskSummary[] }>(`/task/process/${processId}`)
  return data.data ?? []
}

export async function listAvailableAssignees(): Promise<UserOption[]> {
  const data = await apiRequest<{ users?: UserOption[] }>('/user/available-assignees')
  return data.users ?? []
}
