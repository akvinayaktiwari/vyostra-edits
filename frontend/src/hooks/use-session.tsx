import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import { fetchMe, signOut as apiSignOut } from '../services/api'
import type { MeResponse } from '../types/account'

const SIGNED_OUT: MeResponse = { signInAvailable: false, user: null, lifetime: false, plan: null, purchases: [], country: null }

interface SessionContextValue {
  me: MeResponse
  loading: boolean
  refresh: () => Promise<void>
  signOut: () => Promise<void>
}

const SessionContext = createContext<SessionContextValue | null>(null)

export function SessionProvider({ children }: { children: ReactNode }): JSX.Element {
  const [me, setMe] = useState<MeResponse>(SIGNED_OUT)
  const [loading, setLoading] = useState(true)
  const refresh = useCallback(async (): Promise<void> => {
    try {
      const res = await fetchMe()
      if (res.success) setMe(res.data)
      else console.warn('[session] /api/me failed:', res.error)
    } catch (error) {
      console.warn('[session] API unreachable; treating visitor as signed out', error)
    } finally {
      setLoading(false)
    }
  }, [])
  const signOut = useCallback(async (): Promise<void> => {
    const res = await apiSignOut()
    if (!res.success) console.error('[session] sign-out failed:', res.error)
    await refresh()
  }, [refresh])
  useEffect(() => {
    void refresh()
  }, [refresh])
  return <SessionContext.Provider value={{ me, loading, refresh, signOut }}>{children}</SessionContext.Provider>
}

export function useSession(): SessionContextValue {
  const ctx = useContext(SessionContext)
  if (!ctx) throw new Error('useSession must be used inside <SessionProvider>')
  return ctx
}
