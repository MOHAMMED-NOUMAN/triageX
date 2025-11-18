import TriageDashboard from '../components/TriageDashboard'

function CasesDashboardPage() {
  return (
    <div className="space-y-4" aria-label="Triage dashboard">
      <header className="space-y-1">
        <h1 className="text-xl md:text-2xl font-semibold tracking-tight">Triage dashboard</h1>
        <p className="text-sm text-slate-600">
          Monitor incoming imaging cases, prioritize critical findings, and coordinate remote review.
        </p>
      </header>
      <TriageDashboard />
    </div>
  )
}

export default CasesDashboardPage
