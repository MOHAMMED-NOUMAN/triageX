import { createContext, ReactNode, useEffect, useMemo, useState } from 'react'

type BandwidthMode = 'high' | 'low'

type UserRolePreference = 'Responder' | 'Doctor' | 'Admin'

interface SettingsState {
  offlineMode: boolean
  audioAlerts: boolean
  bandwidthMode: BandwidthMode
  preferredRole: UserRolePreference
}

interface SettingsContextValue extends SettingsState {
  setOfflineMode: (value: boolean) => void
  setAudioAlerts: (value: boolean) => void
  setBandwidthMode: (value: BandwidthMode) => void
  setPreferredRole: (value: UserRolePreference) => void
}

export const SettingsContext = createContext<SettingsContextValue>({
  offlineMode: false,
  audioAlerts: true,
  bandwidthMode: 'high',
  preferredRole: 'Responder',
  setOfflineMode: () => {},
  setAudioAlerts: () => {},
  setBandwidthMode: () => {},
  setPreferredRole: () => {},
})

const STORAGE_KEY = 'triagex_settings'

interface SettingsProviderProps {
  children: ReactNode
}

const defaultState: SettingsState = {
  offlineMode: false,
  audioAlerts: true,
  bandwidthMode: 'high',
  preferredRole: 'Responder',
}

export function SettingsProvider({ children }: SettingsProviderProps) {
  const [state, setState] = useState<SettingsState>(defaultState)

  useEffect(() => {
    const stored = window.localStorage.getItem(STORAGE_KEY)
    if (stored) {
      try {
        const parsed = JSON.parse(stored) as SettingsState
        setState(parsed)
      } catch {}
    }
  }, [])

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  }, [state])

  const setOfflineMode = (value: boolean) => setState((prev) => ({ ...prev, offlineMode: value }))
  const setAudioAlerts = (value: boolean) => setState((prev) => ({ ...prev, audioAlerts: value }))
  const setBandwidthMode = (value: BandwidthMode) => setState((prev) => ({ ...prev, bandwidthMode: value }))
  const setPreferredRole = (value: UserRolePreference) => setState((prev) => ({ ...prev, preferredRole: value }))

  const value = useMemo(
    () => ({
      ...state,
      setOfflineMode,
      setAudioAlerts,
      setBandwidthMode,
      setPreferredRole,
    }),
    [state],
  )

  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>
}
