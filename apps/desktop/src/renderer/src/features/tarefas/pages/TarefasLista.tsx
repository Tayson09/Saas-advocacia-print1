import './TarefasLista.css'
import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { CheckSquare, FilePlus, Search } from 'lucide-react'
import AppLayout from '../../../components/layout/AppLayout'
import Button from '../../../components/ui/Button'
import Input from '../../../components/ui/Input'
import Alert from '../../../components/ui/Alert'
import { ApiError } from '../../../lib/http'
import { listTasks, taskPriorityLabels, type TaskSummary } from '../api'

function messageFor(err: unknown, fallback: string): string {
  if (err instanceof ApiError) return err.message
  return fallback
}

function formatDate(iso: string): string {
  const [y, m, d] = iso.slice(0, 10).split('-')
  return `${d}/${m}/${y}`
}

const taskStatusLabels: Record<string, string> = {
  PENDING: 'Pendente',
  IN_PROGRESS: 'Em andamento',
  COMPLETED: 'Concluída',
  CANCELLED: 'Cancelada',
}

function TarefasLista(): React.JSX.Element {
  const navigate = useNavigate()

  const [tasks, setTasks] = useState<TaskSummary[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [query, setQuery] = useState('')

  useEffect(() => {
    let active = true
    listTasks()
      .then((data) => {
        if (active) setTasks(data)
      })
      .catch((err) => {
        if (active) setError(messageFor(err, 'Não foi possível carregar as tarefas.'))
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
    if (!term) return tasks
    return tasks.filter(
      (t) =>
        t.title.toLowerCase().includes(term) ||
        (t.assignedTo?.name ?? '').toLowerCase().includes(term)
    )
  }, [tasks, query])

  return (
    <AppLayout>
      <div className="tarefas-lista">
        <header className="tarefas-lista__head">
          <div>
            <h1 className="tarefas-lista__title">
              <CheckSquare size={22} /> Tarefas
            </h1>
            <p className="tarefas-lista__subtitle">
              Tarefas do escritório.
            </p>
          </div>
          <Button leftIcon={<FilePlus size={16} />} onClick={() => navigate('/tarefas/novo')}>
            Nova tarefa
          </Button>
        </header>

        {error && <Alert variant="danger">{error}</Alert>}

        <div className="tarefas-lista__search">
          <Input
            leftIcon={<Search size={18} />}
            placeholder="Buscar por título ou responsável"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label="Buscar tarefas"
          />
        </div>

        {loading ? (
          <p className="tarefas-lista__empty">Carregando tarefas…</p>
        ) : filtered.length === 0 ? (
          <div className="tarefas-lista__empty-card">
            <CheckSquare size={28} />
            <p>
              {tasks.length === 0
                ? 'Nenhuma tarefa cadastrada ainda.'
                : 'Nenhuma tarefa encontrada.'}
            </p>
            {tasks.length === 0 && (
              <Button
                variant="secondary"
                leftIcon={<FilePlus size={16} />}
                onClick={() => navigate('/tarefas/novo')}
              >
                Cadastrar a primeira tarefa
              </Button>
            )}
          </div>
        ) : (
          <ul className="tarefas-lista__list">
            {filtered.map((t) => (
              <li key={t.id} className="tarefas-lista__item">
                <div className="tarefas-lista__item-main">
                  <span className="tarefas-lista__item-icon">
                    <CheckSquare size={16} />
                  </span>
                  <div>
                    <strong className="tarefas-lista__item-name">{t.title}</strong>
                    <span className="tarefas-lista__item-meta">
                      {taskPriorityLabels[t.priority]}
                      {t.assignedTo ? ` · ${t.assignedTo.name}` : ''}
                      {t.dueDate ? ` · ${formatDate(t.dueDate)}` : ''}
                    </span>
                  </div>
                </div>
                <span
                  className={`tarefas-lista__status-badge tarefas-lista__status-badge--${t.status.toLowerCase()}`}
                >
                  {taskStatusLabels[t.status]}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </AppLayout>
  )
}

export default TarefasLista
