import './Tarefas.css'
import { FormEvent, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft, ClipboardList, Save } from 'lucide-react'
import AppLayout from '../../../components/layout/AppLayout'
import Input from '../../../components/ui/Input'
import Select from '../../../components/ui/Select'
import Button from '../../../components/ui/Button'
import Alert from '../../../components/ui/Alert'
import { useToast } from '../../../components/ui/Toast'
import { ApiError } from '../../../lib/http'
import {
  createTask,
  listAvailableAssignees,
  taskPriorityLabels,
  type TaskPriority,
  type UserOption
} from '../api'
import {
  validateTarefaForm,
  type TarefaForm,
  type TarefaFieldErrors,
  type LinkType
} from '../validation'
import { listProcesses, type ProcessSummary } from '../../processos/api'
import { listClients, type ClientSummary } from '../../clientes/api'
import { listDeadlines, type DeadlineSummary } from '../../prazos/api'

const PRIORITIES: TaskPriority[] = ['LOW', 'MEDIUM', 'HIGH', 'URGENT']

function messageFor(err: unknown, fallback: string): string {
  if (err instanceof ApiError) return err.message
  return fallback
}

function CadastroTarefa(): React.JSX.Element {
  const navigate = useNavigate()
  const toast = useToast()

  const [form, setForm] = useState<TarefaForm>({
    title: '',
    description: '',
    priority: 'MEDIUM',
    dueDate: '',
    assignedToId: '',
    linkType: 'none',
    clientId: '',
    processId: '',
    deadlineId: ''
  })
  const [errors, setErrors] = useState<TarefaFieldErrors>({})
  const [submitError, setSubmitError] = useState('')
  const [saving, setSaving] = useState(false)

  const [assignees, setAssignees] = useState<UserOption[]>([])
  const [clients, setClients] = useState<ClientSummary[]>([])
  const [processes, setProcesses] = useState<ProcessSummary[]>([])
  const [deadlines, setDeadlines] = useState<DeadlineSummary[]>([])
  const [loadError, setLoadError] = useState('')

  useEffect(() => {
    let active = true

    Promise.all([
      listAvailableAssignees().catch(() => [] as UserOption[]),
      listClients().catch(() => [] as ClientSummary[]),
      listProcesses().catch(() => [] as ProcessSummary[]),
      listDeadlines().catch(() => [] as DeadlineSummary[])
    ]).then(([a, c, p, d]) => {
      if (!active) return
      setAssignees(a)
      setClients(c)
      setProcesses(p)
      setDeadlines(d)
    }).catch(() => {
      if (active) setLoadError('Não foi possível carregar os dados. Tente novamente.')
    })

    return () => { active = false }
  }, [])

  function setField<K extends keyof TarefaForm>(key: K, value: TarefaForm[K]): void {
    setForm((prev) => ({ ...prev, [key]: value }))
  }

  function clearFieldError(key: keyof TarefaFieldErrors): void {
    setErrors((prev) => ({ ...prev, [key]: undefined }))
  }

  function handleLinkType(type: LinkType): void {
    setForm((prev) => ({
      ...prev,
      linkType: type,
      clientId: '',
      processId: '',
      deadlineId: ''
    }))
    setErrors((prev) => ({ ...prev, clientId: undefined, processId: undefined }))
  }

  const deadlinesForProcess = deadlines.filter((d) => d.process?.id === form.processId)

  async function handleSubmit(event: FormEvent): Promise<void> {
    event.preventDefault()
    setSubmitError('')

    const validationErrors = validateTarefaForm(form)
    setErrors(validationErrors)
    if (Object.keys(validationErrors).length > 0) return

    setSaving(true)
    try {
      await createTask({
        title: form.title.trim(),
        description: form.description.trim() || undefined,
        priority: form.priority,
        dueDate: form.dueDate || null,
        assignedToId: form.assignedToId || null,
        clientId: form.linkType === 'client' ? form.clientId : null,
        processId: form.linkType === 'process' ? form.processId : null,
        deadlineId: form.linkType === 'process' && form.deadlineId ? form.deadlineId : null
      })
      toast.success('Tarefa criada com sucesso.')
      navigate('/tarefas')
    } catch (err) {
      setSubmitError(messageFor(err, 'Não foi possível criar a tarefa.'))
    } finally {
      setSaving(false)
    }
  }

  return (
    <AppLayout>
      <form className="tarefas tarefas__form" onSubmit={handleSubmit} noValidate>
        <header className="tarefas__head">
          <div>
            <button
              type="button"
              className="tarefas__back"
              onClick={() => navigate('/tarefas')}
            >
              <ArrowLeft size={16} /> Tarefas
            </button>
            <h1 className="tarefas__title">
              <ClipboardList size={22} /> Nova tarefa
            </h1>
            <p className="tarefas__subtitle">
              Crie uma tarefa e atribua a um responsável. Vincule a um cliente ou processo se necessário.
            </p>
          </div>
        </header>

        {submitError && <Alert variant="danger">{submitError}</Alert>}
        {loadError && <Alert variant="info">{loadError}</Alert>}

        <section className="tarefas__section">
          <h2 className="tarefas__section-title">Identificação</h2>
          <div className="tarefas__grid">
            <Input
              label="Título"
              required
              value={form.title}
              onChange={(e) => {
                setField('title', e.target.value)
                if (e.target.value.trim()) clearFieldError('title')
              }}
              error={errors.title}
              placeholder="Ex.: Revisar minuta da contestação"
              maxLength={120}
              className="tarefas__col-2"
            />
            <Input
              label="Descrição"
              value={form.description}
              onChange={(e) => setField('description', e.target.value)}
              placeholder="Detalhe o que precisa ser feito"
              className="tarefas__col-2"
            />

            <div className="tarefas__col-2">
              <span
                style={{
                  display: 'block',
                  fontWeight: 600,
                  fontSize: 14,
                  marginBottom: 'var(--space-2)',
                  color: 'var(--color-label)'
                }}
              >
                Prioridade
              </span>
              <div className="tarefas__prioridades">
                {PRIORITIES.map((p) => (
                  <button
                    key={p}
                    type="button"
                    className={[
                      'tarefas__prio-tag',
                      form.priority === p ? 'tarefas__prio-tag--selected' : '',
                      p === 'URGENT' ? 'tarefas__prio-tag--urgent' : ''
                    ]
                      .filter(Boolean)
                      .join(' ')}
                    onClick={() => setField('priority', p)}
                  >
                    {taskPriorityLabels[p]}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className="tarefas__section">
          <h2 className="tarefas__section-title">
            Prazo e responsável <span className="tarefas__optional">(opcionais)</span>
          </h2>
          <div className="tarefas__grid">
            <Input
              label="Data de vencimento"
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

        <section className="tarefas__section">
          <h2 className="tarefas__section-title">
            Vínculo <span className="tarefas__optional">(opcional)</span>
          </h2>

          <div className="tarefas__seg" role="group" aria-label="Tipo de vínculo">
            {(['none', 'client', 'process'] as LinkType[]).map((type) => {
              const labels: Record<LinkType, string> = {
                none: 'Nenhum',
                client: 'Cliente',
                process: 'Processo'
              }
              return (
                <button
                  key={type}
                  type="button"
                  className={[
                    'tarefas__seg-btn',
                    form.linkType === type ? 'tarefas__seg-btn--active' : ''
                  ]
                    .filter(Boolean)
                    .join(' ')}
                  onClick={() => handleLinkType(type)}
                >
                  {labels[type]}
                </button>
              )
            })}
          </div>

          <p className="tarefas__hint">Uma tarefa pode ter cliente ou processo, não os dois.</p>

          {form.linkType === 'client' && (
            <div className="tarefas__link-panel">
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
              />
            </div>
          )}

          {form.linkType === 'process' && (
            <div className="tarefas__link-panel">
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
                  setForm((prev) => ({ ...prev, processId: value, deadlineId: '' }))
                  if (value) clearFieldError('processId')
                }}
                error={errors.processId}
              />
              <Select
                label="Prazo"
                placeholder={
                  form.processId
                    ? deadlinesForProcess.length > 0
                      ? 'Selecione um prazo (opcional)'
                      : 'Nenhum prazo cadastrado para este processo'
                    : 'Escolha um processo primeiro'
                }
                options={deadlinesForProcess.map((d) => ({
                  value: d.id,
                  label: `${d.title} · ${new Date(d.dueDate).toLocaleDateString('pt-BR')}`
                }))}
                value={form.deadlineId}
                onChange={(value) => setField('deadlineId', value)}
              />
            </div>
          )}
        </section>

        <div className="tarefas__actions">
          <Button type="button" variant="ghost" onClick={() => navigate('/tarefas')}>
            Cancelar
          </Button>
          <Button type="submit" leftIcon={<Save size={16} />} disabled={saving}>
            {saving ? 'Salvando…' : 'Criar tarefa'}
          </Button>
        </div>
      </form>
    </AppLayout>
  )
}

export default CadastroTarefa
