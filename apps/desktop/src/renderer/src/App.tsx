import { Navigate, Route, Routes } from 'react-router-dom'
import { AuthProvider, useAuth } from './features/auth/context'
import { ToastProvider } from './components/ui/Toast'
import Login from './features/auth/pages/Login'
import CadastroAdmin from './features/auth/pages/CadastroAdmin'
import CadastroUsuario from './features/auth/pages/CadastroUsuario'
import VinculosAdvogadaSecretaria from './features/vinculos/pages/VinculosAdvogadaSecretaria'
import CompletarCadastro from './features/auth/pages/CompletarCadastro'
import EsqueciSenha from './features/auth/pages/EsqueciSenha'
import RedefinirSenha from './features/auth/pages/RedefinirSenha'
import CadastroConcluido from './features/auth/pages/CadastroConcluido'
import AutocadastroBloqueado from './features/auth/pages/AutocadastroBloqueado'
import Dashboard from './features/dashboard/pages/Dashboard'
import ClientesLista from './features/clientes/pages/ClientesLista'
import CadastroCliente from './features/clientes/pages/CadastroCliente'
import ClienteDocumentos from './features/clientes/pages/ClienteDocumentos'
import ProcessosLista from './features/processos/pages/ProcessosLista'
import CadastroProcesso from './features/processos/pages/CadastroProcesso'
import CadastroPrazo from './features/prazos/pages/CadastroPrazo'
import PrazosLista from './features/prazos/pages/PrazosLista'
import CadastroTarefa from './features/tarefas/pages/CadastroTarefa'
import TarefasLista from './features/tarefas/pages/TarefasLista'
import ProcessoDetalhe from './features/processos/pages/ProcessoDetalhe'
import ClienteProcessos from './features/clientes/pages/ClienteProcessos'

function PrivateRoute({ children }: { children: React.ReactNode }): React.JSX.Element {
  const { isAuthenticated } = useAuth()
  return isAuthenticated ? <>{children}</> : <Navigate to="/login" replace />
}

// rota restrita ao administrador: a API também valida (requireAdmin),
// mas evitamos exibir a tela para quem não tem permissão
function AdminRoute({ children }: { children: React.ReactNode }): React.JSX.Element {
  const { isAuthenticated, user } = useAuth()
  if (!isAuthenticated) return <Navigate to="/login" replace />
  if (user?.role !== 'ADMIN') return <Navigate to="/dashboard" replace />
  return <>{children}</>
}

function AppRoutes(): React.JSX.Element {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route path="/login" element={<Login />} />
      <Route path="/cadastro-admin" element={<CadastroAdmin />} />
      <Route path="/complete-setup" element={<CompletarCadastro />} />
      <Route path="/forgot-password" element={<EsqueciSenha />} />
      <Route path="/reset-password" element={<RedefinirSenha />} />
      <Route path="/cadastro-concluido" element={<CadastroConcluido />} />
      <Route path="/autocadastro-bloqueado" element={<AutocadastroBloqueado />} />
      <Route
        path="/dashboard"
        element={
          <PrivateRoute>
            <Dashboard />
          </PrivateRoute>
        }
      />
      <Route
        path="/usuarios/novo"
        element={
          <AdminRoute>
            <CadastroUsuario />
          </AdminRoute>
        }
      />
      <Route
        path="/vinculos"
        element={
          <AdminRoute>
            <VinculosAdvogadaSecretaria />
          </AdminRoute>
        }
      />
      <Route
        path="/clientes"
        element={
          <PrivateRoute>
            <ClientesLista />
          </PrivateRoute>
        }
      />
      <Route
        path="/clientes/novo"
        element={
          <PrivateRoute>
            <CadastroCliente />
          </PrivateRoute>
        }
      />
      <Route
        path="/clientes/:clientId/documentos"
        element={
          <PrivateRoute>
            <ClienteDocumentos />
          </PrivateRoute>
        }
      />
      <Route
        path="/processos"
        element={
          <PrivateRoute>
            <ProcessosLista />
          </PrivateRoute>
        }
      />
      <Route
        path="/processos/novo"
        element={
          <PrivateRoute>
            <CadastroProcesso />
          </PrivateRoute>
        }
      />
      <Route
        path="/prazos/novo"
        element={
          <PrivateRoute>
            <CadastroPrazo />
          </PrivateRoute>
        }
      />
      <Route
        path="/tarefas/novo"
        element={
          <PrivateRoute>
            <CadastroTarefa />
          </PrivateRoute>
        }
      />
      <Route
        path="/prazos"
        element={
          <PrivateRoute>
            <PrazosLista />
          </PrivateRoute>
        }
      />
      <Route
        path="/tarefas"
        element={
          <PrivateRoute>
            <TarefasLista />
          </PrivateRoute>
        }
      />
      <Route
        path="/processos/:processId"
        element={
          <PrivateRoute>
            <ProcessoDetalhe />
          </PrivateRoute>
        }
      />
      <Route
        path="/clientes/:clientId/processos"
        element={
          <PrivateRoute>
            <ClienteProcessos />
          </PrivateRoute>
        }
      />
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  )
}

function App(): React.JSX.Element {
  return (
    <ToastProvider>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </ToastProvider>
  )
}

export default App
