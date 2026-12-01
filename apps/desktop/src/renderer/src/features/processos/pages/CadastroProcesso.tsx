import './Processos.css'
import { FormEvent, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft, FilePlus, Save } from 'lucide-react'
import AppLayout from '../../../components/layout/AppLayout'
import Input from '../../../components/ui/Input'
import Select from '../../../components/ui/Select'
import Button from '../../../components/ui/Button'
import Alert from '../../../components/ui/Alert'
import { useToast } from '../../../components/ui/Toast'
import { ApiError } from '../../../lib/http'
import {
  createProcess,
  listSubjects,
  processStatusLabels,
  type ProcessStatus,
  type SubjectOption
} from '../api'
import { formatCnj, validateProcessForm, type ProcessFieldErrors, type ProcessForm } from '../validation'
import { listClients, type ClientSummary } from '../../clientes/api'

function messageFor(err: unknown, fallback: string): string {
  if (err instanceof ApiError) return err.message
  return fallback
}

const statusOptions = (Object.keys(processStatusLabels) as ProcessStatus[]).map((key) => ({
  value: key,
  label: processStatusLabels[key]
}))

function CadastroProcesso(): React.JSX.Element {
  const navigate = useNavigate()
  const toast = useToast()

  const [form, setForm] = useState<ProcessForm>({
    cnj: '',
    status: 'ACTIVE',
    clientId: '',
    class: '',
    court: '',
    district: '',
    subjectIds: []
  })
  const [errors, setErrors] = useState<ProcessFieldErrors>({})
  const [submitError, setSubmitError] = useState('')
  const [saving, setSaving] = useState(false)

  const [clients, setClients] = useState<ClientSummary[]>([])
  const [clientsError, setClientsError] = useState('')
  const [subjects, setSubjects] = useState<SubjectOption[]>([])

  useEffect(() => {
    let active = true

    listClients()
      .then((data) => {
        if (active) setClients(data)
      })
      .catch(() => {
        if (active) setClientsError('Não foi possível carregar a lista de clientes.')
      })

    listSubjects().then((data) => {
      if (active) setSubjects(data)
    })

    return () => {
      active = false
    }
  }, [])

  function setField<K extends keyof ProcessForm>(key: K, value: ProcessForm[K]): void {
    setForm((prev) => ({ ...prev, [key]: value }))
  }

  function handleCnjChange(value: string): void {
    setField('cnj', formatCnj(value))
  }

  function toggleSubject(id: string): void {
    setForm((prev) => ({
      ...prev,
      subjectIds: prev.subjectIds.includes(id)
        ? prev.subjectIds.filter((s) => s !== id)
        : [...prev.subjectIds, id]
    }))
  }

  async function handleSubmit(event: FormEvent): Promise<void> {
    event.preventDefault()
    setSubmitError('')

    const validationErrors = validateProcessForm(form)
    setErrors(validationErrors)
    if (Object.keys(validationErrors).length > 0) return

    setSaving(true)
    try {
      await createProcess({
        cnj: form.cnj.trim(),
        status: form.status,
        clientId: form.clientId,
        class: form.class.trim() || undefined,
        court: form.court.trim() || undefined,
        district: form.district.trim() || undefined,
        subjectIds: form.subjectIds
      })
      toast.success('Processo cadastrado com sucesso.')
      navigate('/processos')
    } catch (err) {
      if (err instanceof ApiError && err.code === 'PROCESS_ALREADY_EXISTS') {
        setErrors((prev) => ({ ...prev, cnj: err.message }))
      } else {
        setSubmitError(messageFor(err, 'Não foi possível cadastrar o processo.'))
      }
    } finally {
      setSaving(false)
    }
  }

  return (
    <AppLayout>
      <form className="processos processos__form" onSubmit={handleSubmit} noValidate>
        <header className="processos__head">
          <div>
            <button
              type="button"
              className="processos__back"
              onClick={() => navigate('/processos')}
            >
              <ArrowLeft size={16} /> Processos
            </button>
            <h1 className="processos__title">
              <FilePlus size={22} /> Novo processo
            </h1>
            <p className="processos__subtitle">
              Dados do processo judicial. Assuntos e detalhes são opcionais.
            </p>
          </div>
        </header>

        {submitError && <Alert variant="danger">{submitError}</Alert>}
        {clientsError && <Alert variant="info">{clientsError}</Alert>}

        <section className="processos__section">
          <h2 className="processos__section-title">Identificação</h2>
          <div className="processos__grid">
            <Input
              label="Número CNJ"
              required
              value={form.cnj}
              onChange={(e) => handleCnjChange(e.target.value)}
              error={errors.cnj}
              placeholder="0000000-00.0000.0.00.0000"
              inputMode="numeric"
              className="processos__col-2"
            />
            <Select
              label="Status"
              required
              options={statusOptions}
              value={form.status}
              onChange={(value) => setField('status', value as ProcessStatus)}
              error={errors.status}
            />
            <Select
              label="Cliente"
              required
              placeholder="Selecione o cliente"
              options={clients.map((c) => ({ value: c.id, label: c.name }))}
              value={form.clientId}
              onChange={(value) => setField('clientId', value)}
              error={errors.clientId}
            />
          </div>
        </section>

        <section className="processos__section">
          <h2 className="processos__section-title">
            Dados processuais <span className="processos__optional">(opcionais)</span>
          </h2>
          <div className="processos__grid">
            <Input
              label="Classe"
              value={form.class}
              onChange={(e) => setField('class', e.target.value)}
              placeholder="Ex.: Ação Civil Pública"
            />
            <Input
              label="Vara"
              value={form.court}
              onChange={(e) => setField('court', e.target.value)}
              placeholder="Ex.: 1ª Vara Cível"
            />
            <Input
              label="Comarca"
              value={form.district}
              onChange={(e) => setField('district', e.target.value)}
              placeholder="Ex.: São Paulo"
              className="processos__col-2"
            />
          </div>
        </section>

        {subjects.length > 0 && (
          <section className="processos__section">
            <h2 className="processos__section-title">
              Assuntos <span className="processos__optional">(opcionais)</span>
            </h2>
            <div className="processos__subjects">
              {subjects.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  className={`processos__subject-tag${form.subjectIds.includes(s.id) ? ' processos__subject-tag--selected' : ''}`}
                  onClick={() => toggleSubject(s.id)}
                >
                  {s.name}
                </button>
              ))}
            </div>
          </section>
        )}

        <div className="processos__actions">
          <Button type="button" variant="ghost" onClick={() => navigate('/processos')}>
            Cancelar
          </Button>
          <Button type="submit" leftIcon={<Save size={16} />} disabled={saving}>
            {saving ? 'Salvando…' : 'Cadastrar processo'}
          </Button>
        </div>
      </form>
    </AppLayout>
  )
}

export default CadastroProcesso
