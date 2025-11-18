import { useContext } from 'react'
import { SettingsContext } from '../state/SettingsContext'

function SettingsPage() {
  const { offlineMode, audioAlerts, bandwidthMode, preferredRole, setOfflineMode, setAudioAlerts, setBandwidthMode, setPreferredRole } =
    useContext(SettingsContext)

  return (
    <div className="space-y-4" aria-label="Settings">
      <header className="space-y-1">
        <h1 className="text-xl md:text-2xl font-semibold tracking-tight">Settings</h1>
        <p className="text-sm text-slate-600">Adjust behavior for low bandwidth, offline use, and user roles.</p>
      </header>

      <section className="grid gap-4 md:grid-cols-2" aria-label="Connectivity settings">
        <div className="bg-surface border border-slate-100 rounded-lg p-4 space-y-3">
          <h2 className="text-sm font-semibold">Offline and network</h2>
          <label className="flex items-center justify-between text-xs text-slate-700">
            <span>Offline mode</span>
            <input
              type="checkbox"
              checked={offlineMode}
              onChange={(e) => setOfflineMode(e.target.checked)}
              className="h-4 w-4"
              aria-label="Toggle offline mode"
            />
          </label>
          <label className="flex items-center justify-between text-xs text-slate-700">
            <span>Audio alerts for new critical cases</span>
            <input
              type="checkbox"
              checked={audioAlerts}
              onChange={(e) => setAudioAlerts(e.target.checked)}
              className="h-4 w-4"
              aria-label="Toggle audio alerts"
            />
          </label>
          <div className="text-xs text-slate-600 mt-2">
            Offline uploads are queued locally and can be synced when a connection is available.
          </div>
        </div>
        <div className="bg-surface border border-slate-100 rounded-lg p-4 space-y-3">
          <h2 className="text-sm font-semibold">Bandwidth and role</h2>
          <div className="space-y-2 text-xs text-slate-700">
            <fieldset>
              <legend className="mb-1 font-medium">Bandwidth mode</legend>
              <label className="flex items-center gap-2">
                <input
                  type="radio"
                  name="bandwidth"
                  value="high"
                  checked={bandwidthMode === 'high'}
                  onChange={() => setBandwidthMode('high')}
                />
                <span>High  full resolution where possible.</span>
              </label>
              <label className="flex items-center gap-2 mt-1">
                <input
                  type="radio"
                  name="bandwidth"
                  value="low"
                  checked={bandwidthMode === 'low'}
                  onChange={() => setBandwidthMode('low')}
                />
                <span>Low  compressed previews first.</span>
              </label>
            </fieldset>
            <fieldset className="mt-3">
              <legend className="mb-1 font-medium">Preferred role</legend>
              <select
                value={preferredRole}
                onChange={(e) => setPreferredRole(e.target.value as typeof preferredRole)}
                className="w-full border border-slate-300 rounded px-2 py-1 text-xs"
              >
                <option value="Responder">Responder</option>
                <option value="Doctor">Doctor</option>
                <option value="Admin">Admin</option>
              </select>
            </fieldset>
          </div>
        </div>
      </section>

      <section className="bg-surface border border-slate-100 rounded-lg p-4 text-xs text-slate-600" aria-label="Admin notes">
        <p className="font-semibold mb-1">Admin and user management</p>
        <p>
          This demo does not persist user accounts. In production, connect this area to your identity provider to add or remove
          clinicians and coordinators, manage roles, and review audit logs.
        </p>
      </section>
    </div>
  )
}

export default SettingsPage
