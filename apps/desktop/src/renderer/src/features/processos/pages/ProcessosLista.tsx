import './Processos.css'
import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { FilePlus, Gavel, Search } from 'lucide-react'
import AppLayout from '../../../components/layout/AppLayout'
import Button from '../../../components/ui/Button'
import Input from '../../../components/ui/Input'
import Alert from '../../../components/ui/Alert'
import { ApiError } from '../../../lib/http'
import { listProcesses, processStatusLabels, type ProcessSummary } from '../api'

function messageFor(err: unknown, fallback: string): string {
  if (err instanceof ApiError) return err.message
  return fallback
}

function formatCnj(raw: string): string {
  if (raw.length !== 20) return raw
  return `${raw.slice(0, 7)}-${raw.slice(7, 9)}.${raw.slice(9, 13)}.${raw[13]}.${raw.slice(14, 16)}.${raw.slice(16)}`
}

function ProcessosLista(): React.JSX.Element {
  const navigate = useNavigate()

  const [processes, setProcesses] = useState<ProcessSummary[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [query, setQuery] = useState('')

  useEffect(() => {
    let active = true
    listProcesses()
      .then((data) => {
        if (active) setProcesses(data)
      })
      .catch((err) => {
        if (active) setError(messageFor(err, 'Não foi possível carregar os processos.'))
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase()
    if (!term) return processes
    return processes.filter(
      (p) =>
        p.cnj.includes(term) ||
        p.client.name.toLowerCase().includes(term) ||
        p.responsibleLawyer.name.toLowerCase().includes(term) ||
        (p.district ?? '').toLowerCase().includes(term)
    )
  }, [processes, query])

  return (
    <AppLayout>
      <div className="processos">
        <header className="processos__head">
          <div>
            <h1 className="processos__title">
              <Gavel size={22} /> Processos
            </h1>
            <p className="processos__subtitle">
              Processos judiciais cadastrados no escritório.
            </p>
          </div>
          <Button leftIcon={<FilePlus size={16} />} onClick={() => navigate('/processos/novo')}>
            Novo processo
          </Button>
        </header>

        {error && <Alert variant="danger">{error}</Alert>}

        <div className="processos__search">
          <Input
            leftIcon={<Search size={18} />}
            placeholder="Buscar por CNJ, cliente, advogado ou comarca"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label="Buscar processos"
          />
        </div>

        {loading ? (
          <p className="processos__empty">Carregando processos…</p>
        ) : filtered.length === 0 ? (
          <div className="processos__empty-card">
            <Gavel size={28} />
            <p>
              {processes.length === 0
                ? 'Nenhum processo cadastrado ainda.'
                : 'Nenhum processo encontrado.'}
            </p>
            {processes.length === 0 && (
              <Button
                variant="secondary"
                leftIcon={<FilePlus size={16} />}
                onClick={() => navigate('/processos/novo')}
              >
                Cadastrar o primeiro processo
              </Button>
            )}
          </div>
        ) : (
          <ul className="processos__list">
            {filtered.map((p) => (
              <li key={p.id} className="processos__item" onClick={() => navigate(`/processos/${p.id}`)}>
                <div className="processos__item-main">
                  <span className="processos__item-icon">
                    <Gavel size={16} />
                  </span>
                  <div>
                    <strong className="processos__item-name">{formatCnj(p.cnj)}</strong>
                    <span className="processos__item-meta">
                      {p.client.name} · Resp.: {p.responsibleLawyer.name}
                      {p.district ? ` · ${p.district}` : ''}
                    </span>
                  </div>
                </div>
                <span
                  className={`processos__status-badge processos__status-badge--${p.status.toLowerCase()}`}
                >
                  {processStatusLabels[p.status]}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </AppLayout>
  )
}

export default ProcessosLista
