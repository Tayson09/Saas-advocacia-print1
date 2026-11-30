import { apiRequest } from '../../lib/http'

// Módulo de clientes (desktop ↔ API REST).
//
// Contrato do backend:
//   POST   /api/clients            -> cria cliente (PF/PJ)
//   GET    /api/clients            -> lista clientes (filtrados por perfil)
//   GET    /api/user?role=LAWYER   -> advogados ativos (apenas ADMIN)

export type ClientType = 'INDIVIDUAL' | 'COMPANY'

export type AddressType = 'RESIDENTIAL' | 'COMMERCIAL' | 'OTHER'

export interface LawyerOption {
  id: string
  name: string
  email: string
}

export interface ClientAddressInput {
  type: AddressType
  zipCode: string
  street: string
  number?: string
  complement?: string
  neighborhood?: string
  city: string
  state: string
  isPrimary?: boolean
}

export interface CreateClientInput {
  type: ClientType
  name: string
  document: string
  responsibleLawyerId: string
  email?: string
  phone?: string
  addresses?: ClientAddressInput[]
}

// cliente como retornado por GET /clients
export interface ClientSummary {
  id: string
  type: ClientType
  name: string
  document: string
  email: string | null
  phone: string | null
  createdAt: string
  responsibleLawyer: {
    id: string
    name: string
    email: string
  }
}

// POST /clients -> cria o cliente e devolve o registro criado (com id)
export async function createClient(input: CreateClientInput): Promise<{ id: string }> {
  return apiRequest<{ id: string }>('/clients', {
    method: 'POST',
    body: JSON.stringify(input)
  })
}

// GET /clients -> clientes visíveis ao usuário autenticado
export async function listClients(): Promise<ClientSummary[]> {
  const data = await apiRequest<{ clients?: ClientSummary[] }>('/clients')
  return data.clients ?? []
}

// GET /user?role=LAWYER -> advogados ativos (endpoint restrito a ADMIN).
// Em caso de falta de permissão (403), devolve lista vazia para a tela decidir
// o fallback (ex.: advogado responsável = o próprio usuário logado).
export async function listLawyers(): Promise<LawyerOption[]> {
  const data = await apiRequest<{ users?: LawyerOption[] }>('/user?role=LAWYER')
  return data.users ?? []
}
