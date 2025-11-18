import { useContext, useState } from 'react'
import ScanUploader from '../components/ScanUploader'
import type { UploadJobCaseMeta } from '../types'
import { SettingsContext } from '../state/SettingsContext'
import { NetworkStatusContext } from '../state/NetworkStatusContext'

function UploadPage() {
  const { offlineMode } = useContext(SettingsContext)
  const { online } = useContext(NetworkStatusContext)
  const [lastJobCases, setLastJobCases] = useState<UploadJobCaseMeta[] | null>(null)

  const isOffline = offlineMode || !online

  const handleUploadComplete = (cases: UploadJobCaseMeta[]) => {
    setLastJobCases(cases)
  }

  return (
    <div className="space-y-4" aria-label="Upload imaging scans">
      <header className="space-y-1">
        <h1 className="text-xl md:text-2xl font-semibold tracking-tight">Upload scans</h1>
        <p className="text-sm text-slate-600">
          Add single urgent scans or batch files. The system prioritizes critical findings.
        </p>
      </header>

      {isOffline && (
        <p className="text-xs text-amber-800 bg-amber-50 border border-amber-100 rounded px-3 py-2" role="status">
          Offline mode  new uploads will be queued locally and synced when a connection is available.
        </p>
      )}

      <section className="grid gap-4 md:grid-cols-2" aria-label="Upload modes">
        <div className="bg-surface rounded-lg shadow-card border border-slate-100 p-4">
          <h2 className="text-sm font-semibold">Urgent single scan</h2>
          <p className="text-xs text-slate-600 mb-3">Use for time-critical patients at the point of care.</p>
          <ScanUploader mode="single" onUploadComplete={handleUploadComplete} />
        </div>
        <div className="bg-surface rounded-lg shadow-card border border-slate-100 p-4">
          <h2 className="text-sm font-semibold">Batch upload</h2>
          <p className="text-xs text-slate-600 mb-3">
            Use for mass-casualty or backlog processing. Large ZIP files are queued with estimated times.
          </p>
          <ScanUploader mode="batch" onUploadComplete={handleUploadComplete} />
        </div>
      </section>

      {lastJobCases && lastJobCases.length > 0 && (
        <section className="bg-surface border border-emerald-100 rounded-lg p-3 text-xs" aria-label="Recent upload result">
          <p className="font-medium text-emerald-900">Triage complete</p>
          <p className="mt-1 text-slate-600">
            {lastJobCases.length} case(s) created. Open the dashboard to review details and act on any critical alerts.
          </p>
        </section>
      )}
    </div>
  )
}

export default UploadPage
