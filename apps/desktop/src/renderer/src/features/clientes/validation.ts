import type { ClientType } from './api'

// Remove pontuação e normaliza (espelha o backend: clients/schema.ts)
export function normalizeDocument(value: string): string {
  return value.replace(/[.\-/\s]/g, '').toUpperCase()
}

// Validação de CPF (mesma regra do backend)
export function isValidCPF(cpf: string): boolean {
  if (!/^\d{11}$/.test(cpf)) return false
  if (/^(\d)\1{10}$/.test(cpf)) return false

  const calc = (digits: string, factor: number): number => {
    const sum = digits
      .split('')
      .reduce((total, digit, index) => total + Number(digit) * (factor - index), 0)
    const remainder = (sum * 10) % 11
    return remainder === 10 ? 0 : remainder
  }

  const first = calc(cpf.slice(0, 9), 10)
  const second = calc(cpf.slice(0, 10), 11)
  return first === Number(cpf[9]) && second === Number(cpf[10])
}

// Validação de CNPJ numérico e alfanumérico (mesma regra do backend)
export function isValidCNPJ(cnpj: string): boolean {
  if (!/^[A-Z0-9]{12}\d{2}$/.test(cnpj)) return false
  if (/^(\d)\1{13}$/.test(cnpj)) return false

  const calc = (base: string): number => {
    const weights = [2, 3, 4, 5, 6, 7, 8, 9]
    const sum = base
      .split('')
      .reverse()
      .reduce((total, char, index) => {
        const value = char.charCodeAt(0) - 48
        return total + value * weights[index % 8]
      }, 0)
    const remainder = sum % 11
    return remainder < 2 ? 0 : 11 - remainder
  }

  const first = calc(cnpj.slice(0, 12))
  const second = calc(cnpj.slice(0, 12) + first)
  return first === Number(cnpj[12]) && second === Number(cnpj[13])
}

export interface AddressForm {
  type: 'RESIDENTIAL' | 'COMMERCIAL' | 'OTHER'
  zipCode: string
  street: string
  number: string
  complement: string
  neighborhood: string
  city: string
  state: string
}

export interface ClientForm {
  type: ClientType
  name: string
  document: string
  responsibleLawyerId: string
  email: string
  phone: string
  address: AddressForm
}

export type ClientFieldErrors = Partial<
  Record<
    'name' | 'document' | 'responsibleLawyerId' | 'email' | 'zipCode' | 'street' | 'city' | 'state',
    string
  >
>

// true quando o usuário preencheu algum campo do endereço (endereço é opcional)
export function hasAddressData(address: AddressForm): boolean {
  return Boolean(
    address.zipCode.trim() ||
      address.street.trim() ||
      address.number.trim() ||
      address.complement.trim() ||
      address.neighborhood.trim() ||
      address.city.trim() ||
      address.state.trim()
  )
}

// Validação completa do formulário; devolve os erros por campo (vazio = válido)
export function validateClientForm(form: ClientForm): ClientFieldErrors {
  const errors: ClientFieldErrors = {}

  if (!form.name.trim()) {
    errors.name = 'O nome é obrigatório.'
  }

  const doc = normalizeDocument(form.document)
  if (!doc) {
    errors.document = form.type === 'INDIVIDUAL' ? 'Informe o CPF.' : 'Informe o CNPJ.'
  } else if (form.type === 'INDIVIDUAL' && !isValidCPF(doc)) {
    errors.document = 'CPF inválido.'
  } else if (form.type === 'COMPANY' && !isValidCNPJ(doc)) {
    errors.document = 'CNPJ inválido.'
  }

  if (!form.responsibleLawyerId) {
    errors.responsibleLawyerId = 'Selecione o advogado responsável.'
  }

  if (form.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
    errors.email = 'Informe um e-mail válido.'
  }

  // endereço só é validado quando o usuário começou a preenchê-lo
  if (hasAddressData(form.address)) {
    const cep = form.address.zipCode.replace(/\D/g, '')
    if (!/^\d{8}$/.test(cep)) {
      errors.zipCode = 'O CEP deve conter 8 dígitos.'
    }
    if (!form.address.street.trim()) {
      errors.street = 'O logradouro é obrigatório.'
    }
    if (!form.address.city.trim()) {
      errors.city = 'A cidade é obrigatória.'
    }
    if (!/^[A-Za-z]{2}$/.test(form.address.state.trim())) {
      errors.state = 'Informe uma UF válida (2 letras).'
    }
  }

  return errors
}

// ---- máscaras de exibição (não alteram o valor enviado ao backend) ----

export function formatCpf(value: string): string {
  const d = value.replace(/\D/g, '').slice(0, 11)
  return d
    .replace(/^(\d{3})(\d)/, '$1.$2')
    .replace(/^(\d{3})\.(\d{3})(\d)/, '$1.$2.$3')
    .replace(/\.(\d{3})(\d)/, '.$1-$2')
}

export function formatCnpj(value: string): string {
  const d = value.replace(/[^A-Za-z0-9]/g, '').slice(0, 14).toUpperCase()
  return d
    .replace(/^([A-Z0-9]{2})([A-Z0-9])/, '$1.$2')
    .replace(/^([A-Z0-9]{2})\.([A-Z0-9]{3})([A-Z0-9])/, '$1.$2.$3')
    .replace(/\.([A-Z0-9]{3})([A-Z0-9])/, '.$1/$2')
    .replace(/(\d{4})(\d)/, '$1-$2')
}

export function formatCep(value: string): string {
  const d = value.replace(/\D/g, '').slice(0, 8)
  return d.replace(/^(\d{5})(\d)/, '$1-$2')
}

// tamanho de arquivo legível (recebe bytes como string vinda do backend)
export function formatFileSize(sizeInBytes: string | number): string {
  const bytes = typeof sizeInBytes === 'string' ? Number(sizeInBytes) : sizeInBytes
  if (!Number.isFinite(bytes) || bytes <= 0) return '—'
  const units = ['B', 'KB', 'MB', 'GB']
  const exponent = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1)
  const value = bytes / Math.pow(1024, exponent)
  return `${value.toFixed(value >= 10 || exponent === 0 ? 0 : 1)} ${units[exponent]}`
}
