import { FormEvent, useState } from 'react'
import batchJobs from '../data/batchJobs.json'

interface SimulationResult {
  scansPerMinute: number
  avgSeverity: number
  predictedLivesSaved: number
}

function DisasterSimulationPage() {
  const [patients, setPatients] = useState(40)
  const [arrivalRate, setArrivalRate] = useState(10)
  const [mode, setMode] = useState<'online' | 'offline'>('online')
  const [result, setResult] = useState<SimulationResult | null>(null)

  const handleRun = (event: FormEvent) => {
    event.preventDefault()
    const baseScansPerMinute = mode === 'online' ? 18 : 12
    const factor = patients > 0 ? patients / 40 : 1
    const scansPerMinute = Math.round(baseScansPerMinute * factor)

    const sampleAvgSeverity =
      batchJobs.reduce((sum, job) => sum + job.avgSeverity, 0) / (batchJobs.length || 1)

    const predictedLivesSaved = Math.round(scansPerMinute * (arrivalRate / 10) * sampleAvgSeverity * 0.1)

    setResult({ scansPerMinute, avgSeverity: sampleAvgSeverity, predictedLivesSaved })
  }

  return (
    <div className="space-y-4" aria-label="Disaster simulation">
      <header className="space-y-1">
        <h1 className="text-xl md:text-2xl font-semibold tracking-tight">Disaster simulation</h1>
        <p className="text-sm text-slate-600">
          Run drills for surge events. Metrics are simulated and should be interpreted as planning aids only.
        </p>
      </header>

      <form onSubmit={handleRun} className="grid gap-4 md:grid-cols-[minmax(0,1.2fr)_minmax(0,1.5fr)] items-start">
        <section className="bg-surface border border-slate-100 rounded-lg p-4 space-y-3" aria-label="Simulation controls">
          <div className="space-y-2 text-xs text-slate-700">
            <label className="flex items-center justify-between gap-2">
              <span>Number of simulated patients</span>
              <input
                type="number"
                min={1}
                max={200}
                value={patients}
                onChange={(e) => setPatients(Number(e.target.value) || 0)}
                className="w-20 border border-slate-300 rounded px-2 py-1 text-xs"
              />
            </label>
            <label className="flex items-center justify-between gap-2">
              <span>Average arrival rate (per hour)</span>
              <input
                type="number"
                min={1}
                max={120}
                value={arrivalRate}
                onChange={(e) => setArrivalRate(Number(e.target.value) || 0)}
                className="w-20 border border-slate-300 rounded px-2 py-1 text-xs"
              />
            </label>
            <fieldset className="mt-2">
              <legend className="mb-1 font-medium">Mode</legend>
              <label className="flex items-center gap-2 text-xs">
                <input
                  type="radio"
                  name="mode"
                  value="online"
                  checked={mode === 'online'}
                  onChange={() => setMode('online')}
                />
                <span>Online  full backend and tele-link available.</span>
              </label>
              <label className="flex items-center gap-2 text-xs mt-1">
                <input
                  type="radio"
                  name="mode"
                  value="offline"
                  checked={mode === 'offline'}
                  onChange={() => setMode('offline')}
                />
                <span>Offline  local triage with queued sync.</span>
              </label>
            </fieldset>
          </div>
          <button
            type="submit"
            className="mt-3 inline-flex items-center rounded bg-slate-900 text-white text-sm px-4 py-1.5 hover:bg-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            Start simulation
          </button>
        </section>

        <section className="bg-surface border border-slate-100 rounded-lg p-4 space-y-3" aria-label="Simulation metrics">
          <div className="grid gap-3 md:grid-cols-3 text-xs">
            <div>
              <p className="text-slate-500">Scans processed / minute</p>
              <p className="mt-1 text-2xl font-semibold">{result ? result.scansPerMinute : ''}</p>
            </div>
            <div>
              <p className="text-slate-500">Average severity (0)</p>
              <p className="mt-1 text-2xl font-semibold">
                {result ? result.avgSeverity.toFixed(2) : ''}
              </p>
            </div>
            <div>
              <p className="text-slate-500">Predicted lives saved (simulated)</p>
              <p className="mt-1 text-2xl font-semibold text-emerald-700">
                {result ? result.predictedLivesSaved : ''}
              </p>
            </div>
          </div>
          <div className="mt-3 text-[11px] text-slate-500">
            Visual timelines and queue heatmaps can be added here using your preferred charting library. Use this area to compare
            scenarios and inform readiness planning.
          </div>
        </section>
      </form>
    </div>
  )
}

export default DisasterSimulationPage
