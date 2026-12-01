import { z } from 'zod'

// requisitos de senha espelhando setup.schema.ts do backend (RN05)
export const passwordRequirements = [
  { key: 'length', label: '8+ caracteres', test: (v: string) => v.length >= 8 },
  { key: 'upper', label: 'Letra maiúscula', test: (v: string) => /[A-Z]/.test(v) },
  { key: 'lower', label: 'Letra minúscula', test: (v: string) => /[a-z]/.test(v) },
  { key: 'number', label: 'Número', test: (v: string) => /\d/.test(v) },
  { key: 'special', label: 'Caractere especial', test: (v: string) => /[^A-Za-z0-9]/.test(v) }
] as const

const password = z
  .string()
  .min(8, 'A senha deve ter no mínimo 8 caracteres')
  .max(128, 'A senha deve ter no máximo 128 caracteres')
  .regex(/[a-z]/, 'A senha deve conter ao menos uma letra minúscula')
  .regex(/[A-Z]/, 'A senha deve conter ao menos uma letra maiúscula')
  .regex(/\d/, 'A senha deve conter ao menos um número')
  .regex(/[^A-Za-z0-9]/, 'A senha deve conter ao menos um caractere especial')

export const loginSchema = z.object({
  email: z
    .string()
    .trim()
    .toLowerCase()
    .min(1, 'E-mail é obrigatório')
    .pipe(z.email('E-mail inválido')),
  password: z.string().min(1, 'Senha é obrigatória')
})

// nome: letras (com acento), espaços e pontuação simples — rejeita e-mails/números
export const nameRegex = /^\p{L}[\p{L}\s.'-]*$/u

export function isValidName(value: string): boolean {
  const trimmed = value.trim()
  return trimmed.length >= 2 && nameRegex.test(trimmed)
}

export const cnpjRegex = /^\d{14}$/

export function isValidCnpj(value: string): boolean {
  return cnpjRegex.test(value.replace(/\D/g, ''))
}

export const registerAdminSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(1, 'Nome é obrigatório')
      .min(2, 'Nome muito curto')
      .regex(nameRegex, 'Informe um nome válido (somente letras)'),
    email: z
      .string()
      .trim()
      .toLowerCase()
      .min(1, 'E-mail é obrigatório')
      .pipe(z.email('E-mail inválido')),
    password,
    confirmPassword: z.string(),
    consent: z.literal(true, { error: 'É necessário aceitar os termos' }),
    officeCnpj: z
      .string()
      .trim()
      .min(1, 'CNPJ é obrigatório')
      .transform((v) => v.replace(/\D/g, ''))
      .refine((v) => v.length === 14, 'CNPJ deve ter 14 dígitos'),
    officeName: z.string().trim().min(1, 'Nome do escritório é obrigatório'),
    officeTradeName: z.string().trim().optional()
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'As senhas não coincidem',
    path: ['confirmPassword']
  })

export type RegisterAdminForm = z.infer<typeof registerAdminSchema>

// perfis que o administrador pode atribuir a novos usuários (espelha NewUserRole da API)
export const assignableRoles = ['LAWYER', 'SECRETARY'] as const
export type AssignableRole = (typeof assignableRoles)[number]

// rótulos em pt-br dos perfis, usados nos selects e confirmações
export const roleLabels: Record<string, string> = {
  ADMIN: 'Administrador(a)',
  LAWYER: 'Advogado(a)',
  SECRETARY: 'Secretário(a)'
}

export const roleOptions = assignableRoles.map((value) => ({
  value,
  label: roleLabels[value]
}))

// cadastro de usuário feito pelo administrador: sem senha (o usuário define via e-mail)
export const registerUserSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, 'Nome é obrigatório')
    .min(2, 'Nome muito curto')
    .regex(nameRegex, 'Informe um nome válido (somente letras)'),
  email: z
    .string()
    .trim()
    .toLowerCase()
    .min(1, 'E-mail é obrigatório')
    .pipe(z.email('E-mail inválido')),
  role: z.enum(assignableRoles, { error: 'Selecione um perfil de acesso' })
})

export type RegisterUserForm = z.infer<typeof registerUserSchema>

// definição de senha pelo usuário convidado (via link do e-mail)
export const completeSetupSchema = z
  .object({
    password,
    confirmPassword: z.string()
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'As senhas não coincidem',
    path: ['confirmPassword']
  })

export type CompleteSetupForm = z.infer<typeof completeSetupSchema>

// solicitação de redefinição de senha: só o e-mail
export const forgotPasswordSchema = z.object({
  email: z
    .string()
    .trim()
    .toLowerCase()
    .min(1, 'E-mail é obrigatório')
    .pipe(z.email('E-mail inválido'))
})

export type ForgotPasswordForm = z.infer<typeof forgotPasswordSchema>

// redefinição de senha pelo usuário (via link do e-mail) — mesmo formato do primeiro acesso
export const resetPasswordSchema = z
  .object({
    password,
    confirmPassword: z.string()
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'As senhas não coincidem',
    path: ['confirmPassword']
  })

export type ResetPasswordForm = z.infer<typeof resetPasswordSchema>

// quantos requisitos a senha cumpre (0..5) — usado pelo medidor de força
export function passwordScore(value: string): number {
  return passwordRequirements.filter((req) => req.test(value)).length
}
