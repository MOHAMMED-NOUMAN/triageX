import { ReactNode } from 'react'
import Header from './Header'
import SidebarNav from './SidebarNav'
import MobileNav from './MobileNav'
import Footer from './Footer'

interface AppShellProps {
  children: ReactNode
}

function AppShell({ children }: AppShellProps) {
  return (
    <div className="min-h-screen flex flex-col bg-background text-slate-900">
      <Header />
      <div className="flex flex-1">
        <aside className="hidden md:block w-64 border-r border-slate-200 bg-surface">
          <SidebarNav />
        </aside>
        <main className="flex-1 flex flex-col">
          <div className="flex-1 px-4 py-4 md:px-6 md:py-6">
            {children}
          </div>
          <Footer />
        </main>
      </div>
      <div className="md:hidden border-t border-slate-200 bg-surface">
        <MobileNav />
      </div>
    </div>
  )
}

export default AppShell
