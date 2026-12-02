import './AppLayout.css'
import { ReactNode } from 'react'
import Sidebar from './Sidebar'

interface AppLayoutProps {
  children: ReactNode
}

function AppLayout({ children }: AppLayoutProps): React.JSX.Element {
  return (
    <div className="app-shell">
      <Sidebar />
      <main className="app-content">
        <div className="app-content__inner">{children}</div>
      </main>
    </div>
  )
}

export default AppLayout
