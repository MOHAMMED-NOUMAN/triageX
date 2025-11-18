import { createContext, ReactNode, useEffect, useMemo, useState } from 'react'

type UserRole = 'Responder' | 'Doctor' | 'Admin' | 'Guest'

interface AuthUser {
  id: string
  name: string
  role: UserRole
  initials: string
  token: string | null
}

interface AuthContextValue {
  user: AuthUser | null
  login: (role: Exclude<UserRole, 'Guest'>) => void
  logout: () => void
}

export const AuthContext = createContext<AuthContextValue>({
  user: null,
  login: () => {},
  logout: () => {},
})

const STORAGE_KEY = 'triagex_auth'

interface AuthProviderProps {
  children: ReactNode
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<AuthUser | null>(null)

  useEffect(() => {
    const stored = window.localStorage.getItem(STORAGE_KEY)
    if (stored) {
      try {
        const parsed = JSON.parse(stored) as AuthUser
        setUser(parsed)
      } catch {}
    }
  }, [])

  const login = (role: Exclude<UserRole, 'Guest'>) => {
    const now = Date.now().toString()
    const name = role === 'Responder' ? 'Field responder' : role === 'Doctor' ? 'Remote doctor' : 'Coordinator'
    const initials = role === 'Responder' ? 'FR' : role === 'Doctor' ? 'DR' : 'AD'
    const next: AuthUser = {
      id: `u_${now}`,
      name,
      role,
      initials,
      token: `mock_${now}`,
    }
    setUser(next)
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
  }

  const logout = () => {
    setUser(null)
    window.localStorage.removeItem(STORAGE_KEY)
  }

  const value = useMemo(() => ({ user, login, logout }), [user])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
