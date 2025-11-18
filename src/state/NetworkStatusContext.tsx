import { createContext, ReactNode, useEffect, useMemo, useState } from 'react'

interface NetworkStatusContextValue {
  online: boolean
}

export const NetworkStatusContext = createContext<NetworkStatusContextValue>({
  online: true,
})

interface NetworkStatusProviderProps {
  children: ReactNode
}

export function NetworkStatusProvider({ children }: NetworkStatusProviderProps) {
  const [online, setOnline] = useState<boolean>(typeof navigator !== 'undefined' ? navigator.onLine : true)

  useEffect(() => {
    const handleOnline = () => setOnline(true)
    const handleOffline = () => setOnline(false)

    window.addEventListener('online', handleOnline)
    window.addEventListener('offline', handleOffline)

    return () => {
      window.removeEventListener('online', handleOnline)
      window.removeEventListener('offline', handleOffline)
    }
  }, [])

  const value = useMemo(() => ({ online }), [online])

  return <NetworkStatusContext.Provider value={value}>{children}</NetworkStatusContext.Provider>
}
