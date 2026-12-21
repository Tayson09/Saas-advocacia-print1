import './Prazos.css'
import { FormEvent, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft, CalendarClock, Save } from 'lucide-react'
import AppLayout from '../../../components/layout/AppLayout'
import Input from '../../../components/ui/Input'
import Select from '../../../components/ui/Select'
import Button from '../../../components/ui/Button'
import Alert from '../../../components/ui/Alert'
import { useToast } from '../../../components/ui/Toast'
import { ApiError } from '../../../lib/http'
import { useAuth } from '../../auth/context'
import {
  createDeadline,
  listAvailableAssignees,
  deadlineTypeLabels,
  type DeadlineType,
  type UserOption
} from '../api'
import {
  validatePrazoForm,
  type PrazoForm,
  type PrazoFieldErrors,
  type PrazoLinkType
} from '../validation'
import { listProcesses, type ProcessSummary } from '../../processos/api'
import { listClients, type ClientSummary } from '../../clientes/api'

const DEADLINE_TYPES: DeadlineType[] = ['FATAL', 'AUDIENCE', 'DILIGENCE']

function messageFor(err: unknown, fallback: string): string {
  if (err instanceof ApiError) return err.message
  return fallback
}

function CadastroPrazo(): React.JSX.Element {
  const navigate = useNavigate()
  const toast = useToast()
  const { user } = useAuth()

  const [form, setForm] = useState<PrazoForm>({
    title: '',
    description: '',
    linkType: 'none',
    processId: '',
    clientId: '',
    dueDate: '',
    type: '',
    observation: '',
    assignedToId: ''
  })
  const [errors, setErrors] = useState<PrazoFieldErrors>({})
  const [submitError, setSubmitError] = useState('')
  const [saving, setSaving] = useState(false)

  const [processes, setProcesses] = useState<ProcessSummary[]>([])
  const [clients, setClients] = useState<ClientSummary[]>([])
  const [assignees, setAssignees] = useState<UserOption[]>([])
  const [loadError, setLoadError] = useState('')

  useEffect(() => {
    let active = true

    Promise.all([
      listProcesses().catch(() => [] as ProcessSummary[]),
      listClients().catch(() => [] as ClientSummary[]),
      listAvailableAssignees().catch(() => [] as UserOption[])
    ]).then(([p, c, a]) => {
      if (!active) return
      setProcesses(p)
      setClients(c)
      setAssignees(a)
    }).catch(() => {
      if (active) setLoadError('Não foi possível carregar os dados. Tente novamente.')
    })

    return () => { active = false }
  }, [])

  function setField<K extends keyof PrazoForm>(key: K, value: PrazoForm[K]): void {
    setForm((prev) => ({ ...prev, [key]: value }))
  }

  function clearFieldError(key: keyof PrazoFieldErrors): void {
    setErrors((prev) => ({ ...prev, [key]: undefined }))
  }

  function handleLinkType(type: PrazoLinkType): void {
    setForm((prev) => ({ ...prev, linkType: type, processId: '', clientId: '' }))
    setErrors((prev) => ({ ...prev, processId: undefined, clientId: undefined }))
  }

  async function handleSubmit(event: FormEvent): Promise<void> {
    event.preventDefault()
    setSubmitError('')

    const validationErrors = validatePrazoForm(form)
    setErrors(validationErrors)
    if (Object.keys(validationErrors).length > 0) return

    setSaving(true)
    try {
      await createDeadline({
        title: form.title.trim(),
        description: form.description.trim() || undefined,
        officeId: user!.officeId,
        processId: form.linkType === 'process' ? form.processId : null,
        clientId: form.linkType === 'client' ? form.clientId : null,
        dueDate: form.dueDate,
        type: form.type as DeadlineType,
        observation: form.observation.trim() || undefined,
        assignedToId: form.assignedToId || null
      })
      toast.success('Prazo cadastrado com sucesso.')
      navigate('/prazos')
    } catch (err) {
      setSubmitError(messageFor(err, 'Não foi possível cadastrar o prazo.'))
    } finally {
      setSaving(false)
    }
  }

  const selectedProcess = processes.find((p) => p.id === form.processId)

  return (
    <AppLayout>
      <form className="prazos prazos__form" onSubmit={handleSubmit} noValidate>
        <header className="prazos__head">
          <div>
            <button
              type="button"
              className="prazos__back"
              onClick={() => navigate('/prazos')}
            >
              <ArrowLeft size={16} /> Prazos
            </button>
            <h1 className="prazos__title">
              <CalendarClock size={22} /> Novo prazo
            </h1>
            <p className="prazos__subtitle">
              Defina a data de vencimento. Vincule a um processo, cliente ou deixe sem vínculo.
            </p>
          </div>
        </header>

        {submitError && <Alert variant="danger">{submitError}</Alert>}
        {loadError && <Alert variant="info">{loadError}</Alert>}

        <section className="prazos__section">
          <h2 className="prazos__section-title">Identificação</h2>
          <div className="prazos__grid">
            <Input
              label="Título"
              required
              value={form.title}
              onChange={(e) => {
                setField('title', e.target.value)
                if (e.target.value.trim()) clearFieldError('title')
              }}
              error={errors.title}
              placeholder="Ex.: Contestação"
              maxLength={120}
              className="prazos__col-2"
            />
            <Input
              label="Descrição"
              value={form.description}
              onChange={(e) => setField('description', e.target.value)}
              placeholder="Detalhes sobre o prazo"
              className="prazos__col-2"
            />

            <div className="prazos__col-2">
              <span
                style={{
                  display: 'block',
                  fontWeight: 600,
                  fontSize: 14,
                  marginBottom: 'var(--space-2)',
                  color: 'var(--color-label)'
                }}
              >
                Tipo de prazo <span style={{ color: 'var(--color-danger)' }}>*</span>
              </span>
              <div className="prazos__tipos">
                {DEADLINE_TYPES.map((t) => (
                  <button
                    key={t}
                    type="button"
                    className={[
                      'prazos__tipo-tag',
                      form.type === t ? 'prazos__tipo-tag--selected' : ''
                    ]
                      .filter(Boolean)
                      .join(' ')}
                    onClick={() => {
                      setField('type', t)
                      clearFieldError('type')
                    }}
                  >
                    {deadlineTypeLabels[t]}
                  </button>
                ))}
              </div>
              {errors.type && (
                <p className="prazos__tipo-error">{errors.type}</p>
              )}
            </div>
          </div>
        </section>

        <section className="prazos__section">
          <h2 className="prazos__section-title">Vínculo</h2>
          <div className="prazos__grid">
            <div className="prazos__col-2">
              <span
                style={{
                  display: 'block',
                  fontWeight: 600,
                  fontSize: 14,
                  marginBottom: 'var(--space-2)',
                  color: 'var(--color-label)'
                }}
              >
                Vincular a
              </span>
              <div className="prazos__tipos">
                {(['none', 'process', 'client'] as PrazoLinkType[]).map((t) => (
                  <button
                    key={t}
                    type="button"
                    className={[
                      'prazos__tipo-tag',
                      form.linkType === t ? 'prazos__tipo-tag--selected' : ''
                    ]
                      .filter(Boolean)
                      .join(' ')}
                    onClick={() => handleLinkType(t)}
                  >
                    {t === 'none' ? 'Nenhum' : t === 'process' ? 'Processo' : 'Cliente'}
                  </button>
                ))}
              </div>
            </div>

            {form.linkType === 'process' && (
              <>
                <Select
                  label="Processo"
                  required
                  placeholder="Selecione o processo"
                  options={processes.map((p) => ({
                    value: p.id,
                    label: `${p.cnj} · ${p.client.name}`
                  }))}
                  value={form.processId}
                  onChange={(value) => {
                    setField('processId', value)
                    if (value) clearFieldError('processId')
                  }}
                  error={errors.processId}
                  className="prazos__col-2"
                />
                {selectedProcess && (
                  <div
                    className="prazos__col-2"
                    style={{
                      padding: 'var(--space-3) var(--space-4)',
                      background: 'var(--color-bg)',
                      border: '1px solid var(--color-border)',
                      borderRadius: 'var(--radius-lg)',
                      fontSize: 13,
                      color: 'var(--color-muted)',
                      display: 'grid',
                      gap: 'var(--space-1)'
                    }}
                  >
                    <span>
                      <strong style={{ color: 'var(--color-text)' }}>Cliente:</strong>{' '}
                      {selectedProcess.client.name}
                    </span>
                    <span>
                      <strong style={{ color: 'var(--color-text)' }}>Advogado:</strong>{' '}
                      {selectedProcess.responsibleLawyer.name}
                    </span>
                  </div>
                )}
              </>
            )}

            {form.linkType === 'client' && (
              <Select
                label="Cliente"
                required
                placeholder="Selecione o cliente"
                options={clients.map((c) => ({ value: c.id, label: c.name }))}
                value={form.clientId}
                onChange={(value) => {
                  setField('clientId', value)
                  if (value) clearFieldError('clientId')
                }}
                error={errors.clientId}
                className="prazos__col-2"
              />
            )}
          </div>
        </section>

        <section className="prazos__section">
          <h2 className="prazos__section-title">Data e responsável</h2>
          <div className="prazos__grid">
            <Input
              label="Data de vencimento"
              required
              type="date"
              value={form.dueDate}
              onChange={(e) => {
                setField('dueDate', e.target.value)
                if (e.target.value) clearFieldError('dueDate')
              }}
              error={errors.dueDate}
              min={new Date().toISOString().slice(0, 10)}
            />
            <Select
              label="Responsável"
              placeholder="Sem responsável definido"
              options={assignees.map((u) => ({ value: u.id, label: u.name }))}
              value={form.assignedToId}
              onChange={(value) => setField('assignedToId', value)}
            />
          </div>
        </section>

        <section className="prazos__section">
          <h2 className="prazos__section-title">
            Observações <span className="prazos__optional">(opcional)</span>
          </h2>
          <Input
            label="Observação"
            value={form.observation}
            onChange={(e) => setField('observation', e.target.value)}
            placeholder="Informações adicionais sobre o prazo"
          />
        </section>

        <div className="prazos__actions">
          <Button type="button" variant="ghost" onClick={() => navigate('/prazos')}>
            Cancelar
          </Button>
          <Button type="submit" leftIcon={<Save size={16} />} disabled={saving}>
            {saving ? 'Salvando…' : 'Cadastrar prazo'}
          </Button>
        </div>
      </form>
    </AppLayout>
  )
}

export default CadastroPrazo
