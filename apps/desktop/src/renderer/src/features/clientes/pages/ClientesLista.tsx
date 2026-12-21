import './Clientes.css'
import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { FolderOpen, Gavel, Search, UserPlus, Users } from 'lucide-react'
import AppLayout from '../../../components/layout/AppLayout'
import Button from '../../../components/ui/Button'
import Input from '../../../components/ui/Input'
import Alert from '../../../components/ui/Alert'
import { ApiError } from '../../../lib/http'
import { listClients, type ClientSummary } from '../api'
import { formatCnpj, formatCpf } from '../validation'

function messageFor(err: unknown, fallback: string): string {
  if (err instanceof ApiError) return err.message
  return fallback
}

function formatDocument(client: ClientSummary): string {
  return client.type === 'INDIVIDUAL'
    ? formatCpf(client.document)
    : formatCnpj(client.document)
}

function ClientesLista(): React.JSX.Element {
  const navigate = useNavigate()

  const [clients, setClients] = useState<ClientSummary[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [query, setQuery] = useState('')

  // setState apenas em callbacks assíncronos (evita setState síncrono no effect)
  useEffect(() => {
    let active = true
    listClients()
      .then((data) => {
        if (active) setClients(data)
      })
      .catch((err) => {
        if (active) setError(messageFor(err, 'Não foi possível carregar os clientes.'))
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
    if (!term) return clients
    return clients.filter(
      (client) =>
        client.name.toLowerCase().includes(term) ||
        client.document.toLowerCase().includes(term) ||
        client.responsibleLawyer.name.toLowerCase().includes(term)
    )
  }, [clients, query])

  return (
    <AppLayout>
      <div className="clientes">
        <header className="clientes__head">
          <div>
            <h1 className="clientes__title">Clientes</h1>
            <p className="clientes__subtitle">
              Cadastre clientes do escritório e anexe seus documentos.
            </p>
          </div>
          <Button leftIcon={<UserPlus size={16} />} onClick={() => navigate('/clientes/novo')}>
            Novo cliente
          </Button>
        </header>

        {error && <Alert variant="danger">{error}</Alert>}

        <div className="clientes__search">
          <Input
            leftIcon={<Search size={18} />}
            placeholder="Buscar por nome, documento ou advogado responsável"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label="Buscar clientes"
          />
        </div>

        {loading ? (
          <p className="clientes__empty">Carregando clientes…</p>
        ) : filtered.length === 0 ? (
          <div className="clientes__empty-card">
            <Users size={28} />
            <p>{clients.length === 0 ? 'Nenhum cliente cadastrado ainda.' : 'Nenhum cliente encontrado.'}</p>
            {clients.length === 0 && (
              <Button variant="secondary" leftIcon={<UserPlus size={16} />} onClick={() => navigate('/clientes/novo')}>
                Cadastrar o primeiro cliente
              </Button>
            )}
          </div>
        ) : (
          <ul className="clientes__list">
            {filtered.map((client) => (
              <li key={client.id} className="clientes__item">
                <div className="clientes__item-main">
                  <span className={`clientes__badge clientes__badge--${client.type.toLowerCase()}`}>
                    {client.type === 'INDIVIDUAL' ? 'PF' : 'PJ'}
                  </span>
                  <div>
                    <strong className="clientes__item-name">{client.name}</strong>
                    <span className="clientes__item-meta">
                      {formatDocument(client)} · Resp.: {client.responsibleLawyer.name}
                    </span>
                  </div>
                </div>
                <div className="clientes__item-actions">
                  <Button
                    variant="secondary"
                    leftIcon={<Gavel size={16} />}
                    onClick={() => navigate(`/clientes/${client.id}/processos`)}
                  >
                    Processos
                  </Button>
                  <Button
                    variant="secondary"
                    leftIcon={<FolderOpen size={16} />}
                    onClick={() =>
                      navigate(`/clientes/${client.id}/documentos`, {
                        state: { clientName: client.name }
                      })
                    }
                  >
                    Documentos
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </AppLayout>
  )
}

export default ClientesLista
