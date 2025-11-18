import { useContext } from 'react'
import { AuthContext } from '../state/AuthContext'
import { SettingsContext } from '../state/SettingsContext'
import { NetworkStatusContext } from '../state/NetworkStatusContext'

function Header() {
  const { user } = useContext(AuthContext)
  const { offlineMode } = useContext(SettingsContext)
  const { online } = useContext(NetworkStatusContext)

  const statusLabel = offlineMode || !online ? 'Offline mode  queued' : 'Online'
  const statusColor = offlineMode || !online ? 'bg-amber-100 text-amber-800' : 'bg-emerald-100 text-emerald-800'

  return (
    <header className="flex items-center justify-between px-4 py-3 md:px-6 border-b border-slate-200 bg-surface">
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2">
          <div className="h-8 w-8 rounded-md bg-accent flex items-center justify-center text-white font-semibold">
            TX
          </div>
          <div className="flex flex-col">
            <span className="font-semibold tracking-tight">TriageX</span>
            <span className="text-xs text-slate-500">Rapid imaging triage for disaster zones</span>
          </div>
        </div>
      </div>
      <div className="flex items-center gap-3">
        <div className={`px-2.5 py-1 rounded-full text-xs font-medium flex items-center gap-2 ${statusColor}`} aria-label={statusLabel}>
          <span className="h-2 w-2 rounded-full bg-current" />
          <span>{statusLabel}</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex flex-col items-end">
            <span className="text-xs text-slate-500">Signed in as</span>
            <span className="text-sm font-medium">{user?.role ?? 'Guest'}</span>
          </div>
          <div className="h-8 w-8 rounded-full bg-slate-200 flex items-center justify-center text-xs font-semibold" aria-label="User avatar">
            {user?.initials ?? 'GT'}
          </div>
        </div>
      </div>
    </header>
  )
}

export default Header
