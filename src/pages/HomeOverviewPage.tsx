import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { fetchCases } from '../api/mockApi'
import type { CaseSummary } from '../types'
import { AuthContext } from '../state/AuthContext'
import { useContext } from 'react'

function HomeOverviewPage() {
  const navigate = useNavigate()
  const { user } = useContext(AuthContext)
  const [cases, setCases] = useState<CaseSummary[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let active = true
    setLoading(true)
    fetchCases('all')
      .then((data) => {
        if (!active) return
        setCases(data)
        setError(null)
      })
      .catch(() => {
        if (!active) return
        setError('Unable to load cases. You can still navigate using the menu.')
      })
      .finally(() => {
        if (!active) return
        setLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  const criticalCount = cases.filter((c) => c.triageLevel === 'Critical').length
  const total = cases.length

  const role = user?.role ?? 'Guest'

  return (
    <div className="space-y-4" aria-label="TriageX overview">
      <header className="flex flex-col md:flex-row md:items-end md:justify-between gap-3">
        <div>
          <h1 className="text-xl md:text-2xl font-semibold tracking-tight">Triage overview</h1>
          <p className="text-sm text-slate-600 mt-1">
            Calm, rapid imaging triage support for disaster and low-resource settings.
          </p>
        </div>
        <div className="text-xs text-slate-500">
          <span className="font-medium">Current role: </span>
          <span>{role}</span>
        </div>
      </header>

      <section className="grid gap-3 md:grid-cols-3" aria-label="Triage status cards">
        <button
          type="button"
          onClick={() => navigate('/cases')}
          className="text-left bg-surface shadow-card rounded-lg px-4 py-3 border border-slate-100 hover:border-slate-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
        >
          <p className="text-xs text-slate-500">Active imaging cases</p>
          <p className="mt-1 text-2xl font-semibold">{loading ? '···' : total}</p>
          <p className="mt-1 text-xs text-slate-500">Open queue for triage and review.</p>
        </button>
        <button
          type="button"
          onClick={() => navigate('/cases')}
          className="text-left bg-surface shadow-card rounded-lg px-4 py-3 border border-slate-100 hover:border-slate-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
        >
          <p className="text-xs text-slate-500">Critical cases</p>
          <p className="mt-1 text-2xl font-semibold text-critical">{loading ? '···' : criticalCount}</p>
          <p className="mt-1 text-xs text-slate-500">Prioritized visually on the dashboard.</p>
        </button>
        <button
          type="button"
          onClick={() => navigate('/demo/batch-sim')}
          className="text-left bg-surface shadow-card rounded-lg px-4 py-3 border border-slate-100 hover:border-slate-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
        >
          <p className="text-xs text-slate-500">Simulation mode</p>
          <p className="mt-1 text-2xl font-semibold">Drills</p>
          <p className="mt-1 text-xs text-slate-500">Run batch simulations to plan surge capacity.</p>
        </button>
      </section>

      {error && (
        <p className="text-xs text-amber-700 bg-amber-50 border border-amber-100 rounded px-3 py-2" role="status">
          {error}
        </p>
      )}

      <section className="grid gap-4 md:grid-cols-2" aria-label="Suggested next steps">
        <div className="bg-surface rounded-lg border border-slate-100 shadow-card p-4">
          <h2 className="text-sm font-semibold">Responder flow</h2>
          <ol className="mt-2 space-y-1 text-xs text-slate-600">
            <li>1. Log in as Responder.</li>
            <li>2. Open Upload to capture or add scans.</li>
            <li>3. Follow the triage summary and act on critical alerts.</li>
            <li>4. Use Tele-link for quick remote advice when needed.</li>
          </ol>
        </div>
        <div className="bg-surface rounded-lg border border-slate-100 shadow-card p-4">
          <h2 className="text-sm font-semibold">Remote doctor flow</h2>
          <ol className="mt-2 space-y-1 text-xs text-slate-600">
            <li>1. Log in as Doctor.</li>
            <li>2. Use Tele-link to accept critical consults.</li>
            <li>3. Review images and heatmaps.</li>
            <li>4. Send short, clear guidance and close sessions.</li>
          </ol>
        </div>
      </section>
    </div>
  )
}

export default HomeOverviewPage
