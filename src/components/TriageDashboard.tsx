import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { fetchCases } from '../api/mockApi'
import type { CaseSummary, TriageLevel } from '../types'

interface FiltersState {
  severity: 'all' | TriageLevel
  modality: 'all' | 'xray' | 'ct' | 'mri' | 'other'
  search: string
}

function TriageDashboard() {
  const navigate = useNavigate()
  const [cases, setCases] = useState<CaseSummary[]>([])
  const [filters, setFilters] = useState<FiltersState>({ severity: 'all', modality: 'all', search: '' })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set())

  useEffect(() => {
    let active = true

    const load = async () => {
      try {
        const data = await fetchCases('all')
        if (!active) return
        setCases(data)
        setError(null)
        setLoading(false)
      } catch {
        if (!active) return
        setError('Unable to refresh cases. Check connectivity or retry later.')
        setLoading(false)
      }
    }

    load()

    return () => {
      active = false
    }
  }, [])

  const filteredCases = useMemo(() => {
    return cases.filter((c) => {
      if (filters.severity !== 'all' && c.triageLevel !== filters.severity) return false
      if (filters.modality !== 'all' && c.modality !== filters.modality) return false
      if (filters.search && !c.caseId.toLowerCase().includes(filters.search.toLowerCase())) return false
      return true
    })
  }, [cases, filters])

  const criticalCount = cases.filter((c) => c.triageLevel === 'Critical').length
  const urgentCount = cases.filter((c) => c.triageLevel === 'Urgent').length
  const stableCount = cases.filter((c) => c.triageLevel === 'Stable').length

  const estimatedBacklog = cases.length
  const aiThroughputPerMin = 15

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  const handleBulkSendTele = () => {
    if (selectedIds.size === 0) return
    window.alert(`Mock: sending ${selectedIds.size} case(s) for remote review.`)
  }

  const handleMarkReviewed = (id: string) => {
    const confirmed = window.confirm('Mark this case as reviewed? This can be reversed in the backend in production.')
    if (!confirmed) return
    setCases((prev) => prev.map((c) => (c.caseId === id ? { ...c, status: 'closed' } : c)))
  }

  const handleEscalate = (id: string) => {
    window.alert(`Mock escalate for case ${id}.`)
  }

  return (
    <section className="space-y-3" aria-label="Cases list">
      <div className="grid gap-3 md:grid-cols-4 text-xs">
        <div className="bg-surface rounded-md border border-slate-100 p-3">
          <p className="text-slate-500">Critical</p>
          <p className="mt-1 text-2xl font-semibold text-critical">
            {criticalCount}
          </p>
          <p className="mt-1 text-[11px] text-slate-500">"Critical  act now" alerts.</p>
        </div>
        <div className="bg-surface rounded-md border border-slate-100 p-3">
          <p className="text-slate-500">Urgent</p>
          <p className="mt-1 text-2xl font-semibold text-amber-600">{urgentCount}</p>
          <p className="mt-1 text-[11px] text-slate-500">Prioritized but time allows short review.</p>
        </div>
        <div className="bg-surface rounded-md border border-slate-100 p-3">
          <p className="text-slate-500">Stable</p>
          <p className="mt-1 text-2xl font-semibold text-stable">{stableCount}</p>
          <p className="mt-1 text-[11px] text-slate-500">Safe to schedule later.</p>
        </div>
        <div className="bg-surface rounded-md border border-slate-100 p-3">
          <p className="text-slate-500">Backlog vs AI throughput</p>
          <p className="mt-1 text-xl font-semibold">{estimatedBacklog} / {aiThroughputPerMin}</p>
          <p className="mt-1 text-[11px] text-slate-500">Cases in queue vs scans/min triaged by AI (simulated).</p>
        </div>
      </div>

      <div className="flex flex-wrap gap-2 items-center text-xs" aria-label="Filters">
        <select
          value={filters.severity}
          onChange={(e) => setFilters((f) => ({ ...f, severity: e.target.value as FiltersState['severity'] }))}
          className="border border-slate-300 rounded px-2 py-1"
          aria-label="Filter by severity"
        >
          <option value="all">All severities</option>
          <option value="Critical">Critical</option>
          <option value="Urgent">Urgent</option>
          <option value="Stable">Stable</option>
        </select>
        <select
          value={filters.modality}
          onChange={(e) => setFilters((f) => ({ ...f, modality: e.target.value as FiltersState['modality'] }))}
          className="border border-slate-300 rounded px-2 py-1"
          aria-label="Filter by modality"
        >
          <option value="all">All modalities</option>
          <option value="xray">X-ray</option>
          <option value="ct">CT</option>
          <option value="mri">MRI</option>
          <option value="other">Other</option>
        </select>
        <input
          type="search"
          value={filters.search}
          onChange={(e) => setFilters((f) => ({ ...f, search: e.target.value }))}
          placeholder="Search by case ID"
          className="border border-slate-300 rounded px-2 py-1 flex-1 min-w-[160px]"
          aria-label="Search cases"
        />
        <button
          type="button"
          onClick={handleBulkSendTele}
          className="ml-auto inline-flex items-center rounded border border-slate-300 px-3 py-1.5 hover:bg-slate-50"
        >
          Send selected to tele-link
        </button>
      </div>

      <div className="bg-surface border border-slate-100 rounded-md overflow-hidden" role="table" aria-label="Cases table">
        <div className="hidden md:grid grid-cols-[auto_auto_minmax(0,1fr)_auto_auto_auto_auto] gap-2 px-3 py-2 text-[11px] text-slate-500 border-b border-slate-100">
          <span />
          <span>Case</span>
          <span>Modality</span>
          <span>Severity</span>
          <span>Time</span>
          <span>Team</span>
          <span>Actions</span>
        </div>
        <ul className="divide-y divide-slate-100 text-xs">
          {filteredCases.map((c) => {
            const isSelected = selectedIds.has(c.caseId)
            return (
              <li key={c.caseId} className="grid md:grid-cols-[auto_auto_minmax(0,1fr)_auto_auto_auto_auto] gap-2 px-3 py-2 items-center">
                <div>
                  <input
                    type="checkbox"
                    checked={isSelected}
                    onChange={() => toggleSelect(c.caseId)}
                    aria-label={`Select case ${c.caseId}`}
                  />
                </div>
                <button
                  type="button"
                  onClick={() => navigate(`/cases/${c.caseId}`)}
                  className="text-left flex flex-col"
                >
                  <span className="font-medium text-slate-800">{c.caseId}</span>
                  <span className="text-[11px] text-slate-500">{c.patientName}</span>
                </button>
                <span className="uppercase text-[11px] text-slate-600">{c.modality}</span>
                <span>
                  <span
                    className={`inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-medium ${
                      c.triageLevel === 'Critical'
                        ? 'bg-critical/10 text-critical'
                        : c.triageLevel === 'Urgent'
                          ? 'bg-urgent/10 text-urgent'
                          : 'bg-stable/10 text-stable'
                    }`}
                  >
                    {c.triageLevel}
                  </span>
                </span>
                <span className="text-[11px] text-slate-500">{new Date(c.timestamp).toLocaleTimeString()}</span>
                <span className="text-[11px] text-slate-500">{c.assignedTeam ?? 'Unassigned'}</span>
                <div className="flex flex-wrap gap-1">
                  <button
                    type="button"
                    onClick={() => navigate(`/cases/${c.caseId}`)}
                    className="border border-slate-300 rounded px-2 py-0.5 hover:bg-slate-50"
                  >
                    View
                  </button>
                  <button
                    type="button"
                    onClick={() => handleEscalate(c.caseId)}
                    className="border border-critical/40 text-critical rounded px-2 py-0.5 hover:bg-critical/5"
                  >
                    Escalate
                  </button>
                  <button
                    type="button"
                    onClick={() => handleMarkReviewed(c.caseId)}
                    className="border border-slate-300 rounded px-2 py-0.5 hover:bg-slate-50"
                  >
                    Reviewed
                  </button>
                </div>
              </li>
            )
          })}
          {!loading && filteredCases.length === 0 && (
            <li className="px-3 py-3 text-xs text-slate-500">No cases match the current filters.</li>
          )}
          {loading && <li className="px-3 py-3 text-xs text-slate-500">Loading cases</li>}
        </ul>
      </div>

      {error && (
        <p className="text-[11px] text-amber-800 bg-amber-50 border border-amber-100 rounded px-2 py-1" role="alert">
          {error}
        </p>
      )}
    </section>
  )
}

export default TriageDashboard
