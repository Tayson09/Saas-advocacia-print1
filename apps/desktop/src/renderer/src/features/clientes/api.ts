import { apiRequest, apiUpload } from '../../lib/http'

// Módulo de clientes e documentos (desktop ↔ API REST).
//
// Nota de arquitetura: o anexo de documentos fala direto com o backend
// (POST /document, multipart), que grava no Supabase Storage + PostgreSQL.
// A camada local (SQLite/filesystem) e a sincronização offline existem no
// processo principal, mas o SyncService ainda é um stub — por isso, para o
// fluxo funcionar de ponta a ponta, usamos a API diretamente. Quando a
// sincronização offline estiver pronta, estas funções podem ser trocadas por
// chamadas de IPC sem alterar as telas.
//
// Contrato do backend:
//   POST   /api/clients                     -> cria cliente (PF/PJ)
//   GET    /api/clients                     -> lista clientes (filtrados por perfil)
//   GET    /api/user?role=LAWYER            -> advogados ativos (apenas ADMIN)
//   POST   /api/document  (multipart)       -> anexa documento { file, clientId, type }
//   GET    /api/document/:clientId          -> documentos de um cliente
//   GET    /api/document/:documentId/download -> URL assinada de download
//   DELETE /api/document/:documentId/remove -> exclui documento

export type ClientType = 'INDIVIDUAL' | 'COMPANY'

export type AddressType = 'RESIDENTIAL' | 'COMMERCIAL' | 'OTHER'

export type DocumentType =
  | 'CONTRACT'
  | 'POWER_OF_ATTORNEY'
  | 'IDENTITY_DOCUMENT'
  | 'PROOF_OF_ADDRESS'
  | 'PROOF_OF_INCOME'
  | 'EVIDENCE'
  | 'PETITION'
  | 'LEGAL_OPINION'
  | 'COURT_DECISION'
  | 'OTHER'

// rótulos em português para os tipos de documento (usados nos seletores/listas)
export const documentTypeLabels: Record<DocumentType, string> = {
  CONTRACT: 'Contrato',
  POWER_OF_ATTORNEY: 'Procuração',
  IDENTITY_DOCUMENT: 'Documento de identidade',
  PROOF_OF_ADDRESS: 'Comprovante de endereço',
  PROOF_OF_INCOME: 'Comprovante de renda',
  EVIDENCE: 'Prova / evidência',
  PETITION: 'Petição',
  LEGAL_OPINION: 'Parecer jurídico',
  COURT_DECISION: 'Decisão judicial',
  OTHER: 'Outro'
}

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

// documento como retornado por GET /document/:clientId (size vem como string)
export interface ClientDocument {
  id: string
  clientId: string
  type: DocumentType
  originalName: string
  mimeType: string
  size: string
  createdAt: string
}

export interface DownloadInfo {
  downloadUrl: string
  originalName: string
  mimeType: string
  size: string
}

// GET /document/:clientId -> documentos do cliente
export async function listDocuments(clientId: string): Promise<ClientDocument[]> {
  const data = await apiRequest<{ documents?: ClientDocument[] }>(
    `/document/${encodeURIComponent(clientId)}`
  )
  return data.documents ?? []
}

// POST /document (multipart) -> anexa um documento ao cliente
export async function uploadDocument(
  clientId: string,
  type: DocumentType,
  file: File
): Promise<ClientDocument> {
  const form = new FormData()
  form.append('file', file)
  form.append('clientId', clientId)
  form.append('type', type)

  const data = await apiUpload<{ data: ClientDocument }>('/document', form)
  return data.data
}

// GET /document/:documentId/download -> URL assinada para baixar o arquivo
export async function getDownloadInfo(documentId: string): Promise<DownloadInfo> {
  return apiRequest<DownloadInfo>(`/document/${encodeURIComponent(documentId)}/download`)
}

// DELETE /document/:documentId/remove -> exclui o documento
export async function deleteDocument(documentId: string): Promise<void> {
  await apiRequest<unknown>(`/document/${encodeURIComponent(documentId)}/remove`, {
    method: 'DELETE'
  })
}
