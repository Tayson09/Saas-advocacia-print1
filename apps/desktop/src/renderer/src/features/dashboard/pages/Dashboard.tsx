import './Dashboard.css'
import { useNavigate } from 'react-router-dom'
import { Gavel, Link2, Users, UserPlus, ArrowRight } from 'lucide-react'
import AppLayout from '../../../components/layout/AppLayout'
import { useAuth } from '../../auth/context'

interface ModuleCardProps {
  icon: React.ReactNode
  title: string
  description: string
  action: string
  onClick: () => void
  variant?: 'default' | 'admin'
}

function ModuleCard({ icon, title, description, action, onClick, variant = 'default' }: ModuleCardProps): React.JSX.Element {
  return (
    <button
      type="button"
      className={['dash-card', variant === 'admin' ? 'dash-card--admin' : ''].filter(Boolean).join(' ')}
      onClick={onClick}
    >
      <div className="dash-card__icon-wrap">{icon}</div>
      <div className="dash-card__body">
        <strong className="dash-card__title">{title}</strong>
        <p className="dash-card__desc">{description}</p>
      </div>
      <span className="dash-card__action">
        {action}
        <ArrowRight size={15} />
      </span>
    </button>
  )
}

function Dashboard(): React.JSX.Element {
  const { user } = useAuth()
  const navigate = useNavigate()
  const isAdmin = user?.role === 'ADMIN'

  const firstName = user?.name?.trim().split(/\s+/)[0] ?? 'seja bem-vindo'

  return (
    <AppLayout>
      <div className="dashboard">
        <header className="dashboard__head">
          <div>
            <p className="dashboard__eyebrow">Painel</p>
            <h1 className="dashboard__title">Olá, {firstName}.</h1>
            <p className="dashboard__subtitle">
              Acesse os módulos do Verum abaixo.
            </p>
          </div>
        </header>

        <div className={['dashboard__grid', isAdmin ? 'dashboard__grid--4' : 'dashboard__grid--2'].join(' ')}>
          <ModuleCard
            icon={<Users size={22} />}
            title="Clientes"
            description="Cadastre e gerencie clientes do escritório e seus documentos."
            action="Acessar"
            onClick={() => navigate('/clientes')}
          />

          <ModuleCard
            icon={<Gavel size={22} />}
            title="Processos"
            description="Acompanhe os processos judiciais cadastrados no escritório."
            action="Acessar"
            onClick={() => navigate('/processos')}
          />

          {isAdmin && (
            <>
              <ModuleCard
                icon={<UserPlus size={22} />}
                title="Usuários"
                description="Adicione advogados e secretários à equipe do escritório."
                action="Gerenciar"
                onClick={() => navigate('/usuarios/novo')}
                variant="admin"
              />

              <ModuleCard
                icon={<Link2 size={22} />}
                title="Vínculos"
                description="Defina quais secretários apoiam cada advogado."
                action="Gerenciar"
                onClick={() => navigate('/vinculos')}
                variant="admin"
              />
            </>
          )}
        </div>
      </div>
    </AppLayout>
  )
}

export default Dashboard
