import './Sidebar.css'
import { useEffect, useState } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import {
  Scale,
  LayoutDashboard,
  Users,
  Gavel,
  UserPlus,
  Link2,
  LogOut,
  ChevronLeft,
  ChevronRight,
  CalendarClock,
  ClipboardList
} from 'lucide-react'
import { useAuth } from '../../features/auth/context'
import { roleLabels } from '../../features/auth/validation'

const COLLAPSED_KEY = 'verum:sidebar-collapsed'

function initialsOf(name?: string): string {
  if (!name) return '?'
  const parts = name.trim().split(/\s+/).filter(Boolean)
  const first = parts[0]?.[0] ?? ''
  const last = parts.length > 1 ? (parts[parts.length - 1]?.[0] ?? '') : ''
  return (first + last).toUpperCase()
}

interface NavItemProps {
  to: string
  icon: React.ReactNode
  label: string
  collapsed: boolean
}

function NavItem({ to, icon, label, collapsed }: NavItemProps): React.JSX.Element {
  return (
    <NavLink
      to={to}
      className={({ isActive }) =>
        ['sidebar__nav-item', isActive ? 'sidebar__nav-item--active' : ''].filter(Boolean).join(' ')
      }
      title={collapsed ? label : undefined}
    >
      <span className="sidebar__nav-icon">{icon}</span>
      {!collapsed && <span className="sidebar__nav-label">{label}</span>}
    </NavLink>
  )
}

function Sidebar(): React.JSX.Element {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const [collapsed, setCollapsed] = useState(
    () => localStorage.getItem(COLLAPSED_KEY) === 'true'
  )

  useEffect(() => {
    localStorage.setItem(COLLAPSED_KEY, String(collapsed))
  }, [collapsed])

  const isAdmin = user?.role === 'ADMIN'

  function handleLogout(): void {
    logout()
    navigate('/login', { replace: true })
  }

  return (
    <aside className={['sidebar', collapsed ? 'sidebar--collapsed' : ''].filter(Boolean).join(' ')}>
      {/* marca */}
      <div className="sidebar__brand">
        <div className="sidebar__logo">
          <Scale size={18} aria-hidden="true" />
        </div>
        {!collapsed && <span className="sidebar__brand-name">VERUM</span>}
      </div>

      {/* navegação */}
      <nav className="sidebar__nav" aria-label="Navegação principal">
        <NavItem
          to="/dashboard"
          icon={<LayoutDashboard size={18} />}
          label="Painel"
          collapsed={collapsed}
        />
        <NavItem
          to="/clientes"
          icon={<Users size={18} />}
          label="Clientes"
          collapsed={collapsed}
        />
        <NavItem
          to="/processos"
          icon={<Gavel size={18} />}
          label="Processos"
          collapsed={collapsed}
        />
        <NavItem
          to="/prazos/novo"
          icon={<CalendarClock size={18} />}
          label="Prazos"
          collapsed={collapsed}
        />
        <NavItem
          to="/tarefas/novo"
          icon={<ClipboardList size={18} />}
          label="Tarefas"
          collapsed={collapsed}
        />

        {isAdmin && (
          <>
            <div className="sidebar__separator" />
            <NavItem
              to="/usuarios/novo"
              icon={<UserPlus size={18} />}
              label="Usuários"
              collapsed={collapsed}
            />
            <NavItem
              to="/vinculos"
              icon={<Link2 size={18} />}
              label="Vínculos"
              collapsed={collapsed}
            />
          </>
        )}
      </nav>

      {/* rodapé com usuário e logout */}
      <div className="sidebar__footer">
        <div className="sidebar__user" title={collapsed ? user?.name : undefined}>
          <span className="sidebar__avatar" aria-hidden="true">
            {initialsOf(user?.name)}
          </span>
          {!collapsed && (
            <div className="sidebar__user-info">
              <span className="sidebar__user-name">{user?.name}</span>
              <span className="sidebar__user-role">
                {user ? (roleLabels[user.role] ?? user.role) : ''}
              </span>
            </div>
          )}
        </div>

        <button
          type="button"
          className="sidebar__logout"
          onClick={handleLogout}
          title="Sair"
          aria-label="Sair do sistema"
        >
          <LogOut size={16} aria-hidden="true" />
          {!collapsed && <span>Sair</span>}
        </button>
      </div>

      {/* botão de recolher / expandir */}
      <button
        type="button"
        className="sidebar__toggle"
        onClick={() => setCollapsed((c) => !c)}
        aria-label={collapsed ? 'Expandir navegação' : 'Recolher navegação'}
        title={collapsed ? 'Expandir' : 'Recolher'}
      >
        {collapsed ? <ChevronRight size={13} /> : <ChevronLeft size={13} />}
      </button>
    </aside>
  )
}

export default Sidebar
