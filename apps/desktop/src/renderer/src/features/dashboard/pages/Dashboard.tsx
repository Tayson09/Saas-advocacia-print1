import './Dashboard.css'
import { useNavigate } from 'react-router-dom'
import { Gavel, Link2, Users, UserPlus } from 'lucide-react'
import AppLayout from '../../../components/layout/AppLayout'
import Button from '../../../components/ui/Button'
import { useAuth } from '../../auth/context'

function Dashboard(): React.JSX.Element {
  const { user } = useAuth()
  const navigate = useNavigate()
  const isAdmin = user?.role === 'ADMIN'

  return (
    <AppLayout>
      <div className="dashboard">
        <header className="dashboard__head">
          <h1 className="dashboard__title">Painel</h1>
          <p className="dashboard__subtitle">
            Seu espaço de trabalho no Verum. Novos módulos aparecerão aqui em breve.
          </p>
        </header>

        <div className="dashboard__card">
          <div>
            <strong className="dashboard__card-title">Clientes e documentos</strong>
            <p className="dashboard__card-text">
              Cadastre clientes do escritório e anexe seus documentos (PDF ou DOCX).
            </p>
          </div>
          <Button leftIcon={<Users size={16} />} onClick={() => navigate('/clientes')}>
            Gerenciar clientes
          </Button>
        </div>

        <div className="dashboard__card">
          <div>
            <strong className="dashboard__card-title">Processos judiciais</strong>
            <p className="dashboard__card-text">
              Cadastre e acompanhe os processos judiciais do escritório.
            </p>
          </div>
          <Button leftIcon={<Gavel size={16} />} onClick={() => navigate('/processos')}>
            Gerenciar processos
          </Button>
        </div>

        {isAdmin && (
          <>
            <div className="dashboard__card">
              <div>
                <strong className="dashboard__card-title">Gestão de usuários</strong>
                <p className="dashboard__card-text">
                  Adicione advogados(as) e secretários(as) à equipe do escritório.
                </p>
              </div>
              <Button leftIcon={<UserPlus size={16} />} onClick={() => navigate('/usuarios/novo')}>
                Cadastrar usuário
              </Button>
            </div>

            <div className="dashboard__card">
              <div>
                <strong className="dashboard__card-title">
                  Vínculos advogado(a) ↔ secretário(a)
                </strong>
                <p className="dashboard__card-text">
                  Defina quais secretários(as) apoiam cada advogado(a) do escritório.
                </p>
              </div>
              <Button leftIcon={<Link2 size={16} />} onClick={() => navigate('/vinculos')}>
                Gerenciar vínculos
              </Button>
            </div>
          </>
        )}
      </div>
    </AppLayout>
  )
}

export default Dashboard
