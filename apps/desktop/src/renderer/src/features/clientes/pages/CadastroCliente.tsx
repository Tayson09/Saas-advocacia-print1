import './Clientes.css'
import { FormEvent, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft, Save, UserPlus } from 'lucide-react'
import AppLayout from '../../../components/layout/AppLayout'
import Input from '../../../components/ui/Input'
import Select from '../../../components/ui/Select'
import Button from '../../../components/ui/Button'
import Alert from '../../../components/ui/Alert'
import { useToast } from '../../../components/ui/Toast'
import { useAuth } from '../../auth/context'
import { ApiError } from '../../../lib/http'
import {
  createClient,
  listLawyers,
  type ClientType,
  type CreateClientInput,
  type LawyerOption
} from '../api'
import {
  formatCep,
  formatCnpj,
  formatCpf,
  hasAddressData,
  normalizeDocument,
  validateClientForm,
  type AddressForm,
  type ClientFieldErrors,
  type ClientForm
} from '../validation'

function messageFor(err: unknown, fallback: string): string {
  if (err instanceof ApiError) return err.message
  return fallback
}

const emptyAddress: AddressForm = {
  type: 'RESIDENTIAL',
  zipCode: '',
  street: '',
  number: '',
  complement: '',
  neighborhood: '',
  city: '',
  state: ''
}

const typeOptions = [
  { value: 'INDIVIDUAL', label: 'Pessoa física (PF)' },
  { value: 'COMPANY', label: 'Pessoa jurídica (PJ)' }
]

const addressTypeOptions = [
  { value: 'RESIDENTIAL', label: 'Residencial' },
  { value: 'COMMERCIAL', label: 'Comercial' },
  { value: 'OTHER', label: 'Outro' }
]

function CadastroCliente(): React.JSX.Element {
  const navigate = useNavigate()
  const toast = useToast()
  const { user } = useAuth()

  const [form, setForm] = useState<ClientForm>({
    type: 'INDIVIDUAL',
    name: '',
    document: '',
    responsibleLawyerId: '',
    email: '',
    phone: '',
    address: emptyAddress
  })
  const [errors, setErrors] = useState<ClientFieldErrors>({})
  const [submitError, setSubmitError] = useState('')
  const [saving, setSaving] = useState(false)

  const [lawyers, setLawyers] = useState<LawyerOption[]>([])
  const [lawyersError, setLawyersError] = useState('')

  // carrega os advogados para o seletor de responsável.
  // o endpoint é restrito a ADMIN; se falhar e o usuário for advogado,
  // assume o próprio usuário como responsável (ele só atende os clientes dele).
  useEffect(() => {
    let active = true
    listLawyers()
      .then((data) => {
        if (!active) return
        if (data.length > 0) {
          setLawyers(data)
          if (user?.role === 'LAWYER') {
            setForm((prev) => ({ ...prev, responsibleLawyerId: user.id }))
          }
          return
        }
        applyLawyerFallback()
      })
      .catch(() => {
        if (active) applyLawyerFallback()
      })

    function applyLawyerFallback(): void {
      if (user?.role === 'LAWYER') {
        setLawyers([{ id: user.id, name: `${user.name} (você)`, email: user.email }])
        setForm((prev) => ({ ...prev, responsibleLawyerId: user.id }))
      } else {
        setLawyersError(
          'Não foi possível carregar a lista de advogados. Verifique suas permissões e tente novamente.'
        )
      }
    }

    return () => {
      active = false
    }
  }, [user])

  function setField<K extends keyof ClientForm>(key: K, value: ClientForm[K]): void {
    setForm((prev) => ({ ...prev, [key]: value }))
  }

  function setAddressField<K extends keyof AddressForm>(key: K, value: AddressForm[K]): void {
    setForm((prev) => ({ ...prev, address: { ...prev.address, [key]: value } }))
  }

  function handleTypeChange(value: string): void {
    // troca PF/PJ reseta o documento (a máscara e a validação mudam)
    setForm((prev) => ({ ...prev, type: value as ClientType, document: '' }))
    setErrors((prev) => ({ ...prev, document: undefined }))
  }

  function handleDocumentChange(value: string): void {
    const masked = form.type === 'INDIVIDUAL' ? formatCpf(value) : formatCnpj(value)
    setField('document', masked)
  }

  async function handleSubmit(event: FormEvent): Promise<void> {
    event.preventDefault()
    setSubmitError('')

    const validationErrors = validateClientForm(form)
    setErrors(validationErrors)
    if (Object.keys(validationErrors).length > 0) return

    const input: CreateClientInput = {
      type: form.type,
      name: form.name.trim(),
      document: normalizeDocument(form.document),
      responsibleLawyerId: form.responsibleLawyerId,
      email: form.email.trim() || undefined,
      phone: form.phone.trim() || undefined
    }

    if (hasAddressData(form.address)) {
      input.addresses = [
        {
          type: form.address.type,
          zipCode: form.address.zipCode.replace(/\D/g, ''),
          street: form.address.street.trim(),
          number: form.address.number.trim() || undefined,
          complement: form.address.complement.trim() || undefined,
          neighborhood: form.address.neighborhood.trim() || undefined,
          city: form.address.city.trim(),
          state: form.address.state.trim().toUpperCase(),
          isPrimary: true
        }
      ]
    }

    setSaving(true)
    try {
      const created = await createClient(input)
      toast.success('Cliente cadastrado com sucesso.')
      // leva direto para os documentos do cliente recém-criado
      navigate(`/clientes/${created.id}/documentos`, { state: { clientName: input.name } })
    } catch (err) {
      if (err instanceof ApiError && err.code === 'CLIENT_ALREADY_EXISTS') {
        setErrors((prev) => ({ ...prev, document: err.message }))
      } else {
        setSubmitError(messageFor(err, 'Não foi possível cadastrar o cliente.'))
      }
    } finally {
      setSaving(false)
    }
  }

  const isCompany = form.type === 'COMPANY'

  return (
    <AppLayout>
      <form className="clientes clientes__form" onSubmit={handleSubmit} noValidate>
        <header className="clientes__head">
          <div>
            <button
              type="button"
              className="clientes__back"
              onClick={() => navigate('/clientes')}
            >
              <ArrowLeft size={16} /> Clientes
            </button>
            <h1 className="clientes__title">
              <UserPlus size={22} /> Novo cliente
            </h1>
            <p className="clientes__subtitle">
              Dados principais do cliente. O endereço é opcional.
            </p>
          </div>
        </header>

        {submitError && <Alert variant="danger">{submitError}</Alert>}
        {lawyersError && <Alert variant="info">{lawyersError}</Alert>}

        <section className="clientes__section">
          <h2 className="clientes__section-title">Identificação</h2>
          <div className="clientes__grid">
            <Select
              label="Tipo de cliente"
              required
              options={typeOptions}
              value={form.type}
              onChange={handleTypeChange}
            />
            <Select
              label="Advogado responsável"
              required
              placeholder="Selecione o advogado"
              options={lawyers.map((l) => ({ value: l.id, label: l.name }))}
              value={form.responsibleLawyerId}
              onChange={(value) => setField('responsibleLawyerId', value)}
              error={errors.responsibleLawyerId}
              searchable={lawyers.length > 4}
            />
            <Input
              label={isCompany ? 'Razão social' : 'Nome completo'}
              required
              value={form.name}
              onChange={(e) => setField('name', e.target.value)}
              error={errors.name}
              className="clientes__col-2"
            />
            <Input
              label={isCompany ? 'CNPJ' : 'CPF'}
              required
              value={form.document}
              onChange={(e) => handleDocumentChange(e.target.value)}
              error={errors.document}
              placeholder={isCompany ? '00.000.000/0000-00' : '000.000.000-00'}
              inputMode={isCompany ? 'text' : 'numeric'}
            />
            <Input
              label="Telefone"
              value={form.phone}
              onChange={(e) => setField('phone', e.target.value)}
              placeholder="(00) 00000-0000"
            />
            <Input
              label="E-mail"
              type="email"
              value={form.email}
              onChange={(e) => setField('email', e.target.value)}
              error={errors.email}
              className="clientes__col-2"
            />
          </div>
        </section>

        <section className="clientes__section">
          <h2 className="clientes__section-title">
            Endereço <span className="clientes__optional">(opcional)</span>
          </h2>
          <div className="clientes__grid">
            <Select
              label="Tipo"
              options={addressTypeOptions}
              value={form.address.type}
              onChange={(value) => setAddressField('type', value as AddressForm['type'])}
            />
            <Input
              label="CEP"
              value={form.address.zipCode}
              onChange={(e) => setAddressField('zipCode', formatCep(e.target.value))}
              error={errors.zipCode}
              placeholder="00000-000"
              inputMode="numeric"
            />
            <Input
              label="Logradouro"
              value={form.address.street}
              onChange={(e) => setAddressField('street', e.target.value)}
              error={errors.street}
              className="clientes__col-2"
            />
            <Input
              label="Número"
              value={form.address.number}
              onChange={(e) => setAddressField('number', e.target.value)}
            />
            <Input
              label="Complemento"
              value={form.address.complement}
              onChange={(e) => setAddressField('complement', e.target.value)}
            />
            <Input
              label="Bairro"
              value={form.address.neighborhood}
              onChange={(e) => setAddressField('neighborhood', e.target.value)}
            />
            <Input
              label="Cidade"
              value={form.address.city}
              onChange={(e) => setAddressField('city', e.target.value)}
              error={errors.city}
            />
            <Input
              label="UF"
              value={form.address.state}
              onChange={(e) => setAddressField('state', e.target.value.toUpperCase().slice(0, 2))}
              error={errors.state}
              placeholder="SP"
              maxLength={2}
            />
          </div>
        </section>

        <div className="clientes__actions">
          <Button type="button" variant="ghost" onClick={() => navigate('/clientes')}>
            Cancelar
          </Button>
          <Button type="submit" leftIcon={<Save size={16} />} disabled={saving}>
            {saving ? 'Salvando…' : 'Cadastrar cliente'}
          </Button>
        </div>
      </form>
    </AppLayout>
  )
}

export default CadastroCliente
