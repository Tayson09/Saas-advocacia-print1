import './ClienteProcessos.css'
import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, Gavel } from 'lucide-react'
import AppLayout from '../../../components/layout/AppLayout'
import Alert from '../../../components/ui/Alert'
import { ApiError } from '../../../lib/http'
import { listProcessesByClient, processStatusLabels, type ProcessSummary } from '../../processos/api'

function messageFor(err: unknown, fallback: string): string {
  if (err instanceof ApiError) return err.message
  return fallback
}

function formatCnj(raw: string): string {
  if (raw.length !== 20) return raw
  return `${raw.slice(0, 7)}-${raw.slice(7, 9)}.${raw.slice(9, 13)}.${raw[13]}.${raw.slice(14, 16)}.${raw.slice(16)}`
}

function ClienteProcessos(): React.JSX.Element {
  const { clientId } = useParams<{ clientId: string }>()
  const navigate = useNavigate()

  const [processes, setProcesses] = useState<ProcessSummary[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!clientId) return
    let active = true
    listProcessesByClient(clientId)
      .then((data) => {
        if (active) setProcesses(data)
      })
      .catch((err) => {
        if (active) setError(messageFor(err, 'Não foi possível carregar os processos do cliente.'))
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [clientId])

  return (
    <AppLayout>
      <div className="cliente-processos">
        <header className="cliente-processos__head">
          <div>
            <button className="cliente-processos__back" onClick={() => navigate('/clientes')}>
              <ArrowLeft size={14} /> Clientes
            </button>
            <h1 className="cliente-processos__title">
              <Gavel size={22} /> Processos do cliente
            </h1>
            <p className="cliente-processos__subtitle">
              Processos judiciais vinculados a este cliente.
            </p>
          </div>
        </header>

        {error && <Alert variant="danger">{error}</Alert>}

        {loading ? (
          <p className="cliente-processos__empty">Carregando processos…</p>
        ) : processes.length === 0 ? (
          <div className="cliente-processos__empty-card">
            <Gavel size={28} />
            <p>Nenhum processo cadastrado para este cliente.</p>
          </div>
        ) : (
          <ul className="cliente-processos__list">
            {processes.map((p) => (
              <li
                key={p.id}
                className="cliente-processos__item"
                onClick={() => navigate(`/processos/${p.id}`)}
              >
                <div className="cliente-processos__item-main">
                  <span className="cliente-processos__item-icon">
                    <Gavel size={16} />
                  </span>
                  <div>
                    <strong className="cliente-processos__item-name">{formatCnj(p.cnj)}</strong>
                    <span className="cliente-processos__item-meta">
                      Resp.: {p.responsibleLawyer.name}
                      {p.district ? ` · ${p.district}` : ''}
                    </span>
                  </div>
                </div>
                <span
                  className={`cliente-processos__status-badge cliente-processos__status-badge--${p.status.toLowerCase()}`}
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

export default ClienteProcessos
