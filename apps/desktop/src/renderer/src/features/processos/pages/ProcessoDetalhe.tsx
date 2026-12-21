import './ProcessoDetalhe.css'
import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, CalendarClock, CheckSquare, FilePlus, Gavel } from 'lucide-react'
import AppLayout from '../../../components/layout/AppLayout'
import Button from '../../../components/ui/Button'
import Alert from '../../../components/ui/Alert'
import { ApiError } from '../../../lib/http'
import { listDeadlinesByProcess, deadlineTypeLabels, type DeadlineSummary } from '../../prazos/api'
import { listTasksByProcess, taskPriorityLabels, type TaskSummary } from '../../tarefas/api'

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

const taskStatusLabels: Record<string, string> = {
  PENDING: 'Pendente',
  IN_PROGRESS: 'Em andamento',
  COMPLETED: 'Concluída',
  CANCELLED: 'Cancelada',
}

function ProcessoDetalhe(): React.JSX.Element {
  const { processId } = useParams<{ processId: string }>()
  const navigate = useNavigate()

  const [deadlines, setDeadlines] = useState<DeadlineSummary[]>([])
  const [tasks, setTasks] = useState<TaskSummary[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!processId) return
    let active = true
    Promise.all([
      listDeadlinesByProcess(processId),
      listTasksByProcess(processId),
    ])
      .then(([dl, tk]) => {
        if (active) {
          setDeadlines(dl)
          setTasks(tk)
        }
      })
      .catch((err) => {
        if (active) setError(messageFor(err, 'Não foi possível carregar os dados do processo.'))
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [processId])

  return (
    <AppLayout>
      <div className="processo-detalhe">
        <header className="processo-detalhe__head">
          <div>
            <button className="processo-detalhe__back" onClick={() => navigate('/processos')}>
              <ArrowLeft size={14} /> Processos
            </button>
            <h1 className="processo-detalhe__title">
              <Gavel size={22} /> Detalhe do processo
            </h1>
            <p className="processo-detalhe__subtitle">
              Prazos e tarefas vinculados a este processo.
            </p>
          </div>
          <Button leftIcon={<FilePlus size={16} />} onClick={() => navigate('/prazos/novo')}>
            Novo prazo
          </Button>
        </header>

        {error && <Alert variant="danger">{error}</Alert>}

        {!loading && (
          <>
            <section>
              <h2 className="processo-detalhe__section-title">
                <CalendarClock size={16} /> Prazos
              </h2>
              {deadlines.length === 0 ? (
                <p className="processo-detalhe__empty">Nenhum prazo cadastrado para este processo.</p>
              ) : (
                <ul className="processo-detalhe__list">
                  {deadlines.map((d) => (
                    <li key={d.id} className="processo-detalhe__item">
                      <div>
                        <strong className="processo-detalhe__item-name">{d.title}</strong>
                        <span className="processo-detalhe__item-meta">
                          {deadlineTypeLabels[d.type]} · {formatDate(d.dueDate)}
                        </span>
                      </div>
                      <span className={`processo-detalhe__badge processo-detalhe__badge--${d.status.toLowerCase()}`}>
                        {deadlineStatusLabels[d.status]}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            <section>
              <h2 className="processo-detalhe__section-title">
                <CheckSquare size={16} /> Tarefas
              </h2>
              {tasks.length === 0 ? (
                <p className="processo-detalhe__empty">Nenhuma tarefa cadastrada para este processo.</p>
              ) : (
                <ul className="processo-detalhe__list">
                  {tasks.map((t) => (
                    <li key={t.id} className="processo-detalhe__item">
                      <div>
                        <strong className="processo-detalhe__item-name">{t.title}</strong>
                        <span className="processo-detalhe__item-meta">
                          {taskPriorityLabels[t.priority]}
                          {t.assignedTo ? ` · ${t.assignedTo.name}` : ''}
                          {t.dueDate ? ` · ${formatDate(t.dueDate)}` : ''}
                        </span>
                      </div>
                      <span className={`processo-detalhe__badge processo-detalhe__badge--${t.status.toLowerCase()}`}>
                        {taskStatusLabels[t.status]}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </>
        )}
      </div>
    </AppLayout>
  )
}

export default ProcessoDetalhe
