import './PrazosLista.css'
import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { CalendarClock, FilePlus, Search } from 'lucide-react'
import AppLayout from '../../../components/layout/AppLayout'
import Button from '../../../components/ui/Button'
import Input from '../../../components/ui/Input'
import Alert from '../../../components/ui/Alert'
import { ApiError } from '../../../lib/http'
import { listDeadlines, deadlineTypeLabels, type DeadlineSummary } from '../api'

function messageFor(err: unknown, fallback: string): string {
  if (err instanceof ApiError) return err.message
  return fallback
}

function formatDate(iso: string): string {
  const [y, m, d] = iso.slice(0, 10).split('-')
  return `${d}/${m}/${y}`
}

const deadlineStatusLabels: Record<string, string> = {
  PENDING: 'Pendente',
  COMPLETED: 'Concluído',
  CANCELLED: 'Cancelado',
}

function PrazosLista(): React.JSX.Element {
  const navigate = useNavigate()

  const [deadlines, setDeadlines] = useState<DeadlineSummary[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [query, setQuery] = useState('')

  useEffect(() => {
    let active = true
    listDeadlines()
      .then((data) => {
        if (active) setDeadlines(data)
      })
      .catch((err) => {
        if (active) setError(messageFor(err, 'Não foi possível carregar os prazos.'))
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
    if (!term) return deadlines
    return deadlines.filter(
      (d) =>
        d.title.toLowerCase().includes(term) ||
        (d.process?.cnj ?? '').includes(term)
    )
  }, [deadlines, query])

  return (
    <AppLayout>
      <div className="prazos-lista">
        <header className="prazos-lista__head">
          <div>
            <h1 className="prazos-lista__title">
              <CalendarClock size={22} /> Prazos
            </h1>
            <p className="prazos-lista__subtitle">
              Prazos dos processos do escritório.
            </p>
          </div>
          <Button leftIcon={<FilePlus size={16} />} onClick={() => navigate('/prazos/novo')}>
            Novo prazo
          </Button>
        </header>

        {error && <Alert variant="danger">{error}</Alert>}

        <div className="prazos-lista__search">
          <Input
            leftIcon={<Search size={18} />}
            placeholder="Buscar por título ou CNJ do processo"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label="Buscar prazos"
          />
        </div>

        {loading ? (
          <p className="prazos-lista__empty">Carregando prazos…</p>
        ) : filtered.length === 0 ? (
          <div className="prazos-lista__empty-card">
            <CalendarClock size={28} />
            <p>
              {deadlines.length === 0
                ? 'Nenhum prazo cadastrado ainda.'
                : 'Nenhum prazo encontrado.'}
            </p>
            {deadlines.length === 0 && (
              <Button
                variant="secondary"
                leftIcon={<FilePlus size={16} />}
                onClick={() => navigate('/prazos/novo')}
              >
                Cadastrar o primeiro prazo
              </Button>
            )}
          </div>
        ) : (
          <ul className="prazos-lista__list">
            {filtered.map((d) => (
              <li key={d.id} className="prazos-lista__item">
                <div className="prazos-lista__item-main">
                  <span className="prazos-lista__item-icon">
                    <CalendarClock size={16} />
                  </span>
                  <div>
                    <strong className="prazos-lista__item-name">{d.title}</strong>
                    <span className="prazos-lista__item-meta">
                      {deadlineTypeLabels[d.type]}{d.process ? ` · ${d.process.cnj}` : ''} · {formatDate(d.dueDate)}
                    </span>
                  </div>
                </div>
                <span
                  className={`prazos-lista__status-badge prazos-lista__status-badge--${d.status.toLowerCase()}`}
                >
                  {deadlineStatusLabels[d.status]}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </AppLayout>
  )
}

export default PrazosLista
