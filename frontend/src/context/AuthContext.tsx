import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { api } from '../lib/api'
import type { AuthResponse, AuthUser } from '../lib/types'

interface AuthContextValue {
  user: AuthUser | null
  isAdmin: boolean
  login: (username: string, password: string) => Promise<void>
  register: (username: string, password: string) => Promise<void>
  logout: () => void
}

const AuthContext = createContext<AuthContextValue | null>(null)

const STORAGE_KEY = 'auth_user'

function loadUser(): AuthUser | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? (JSON.parse(raw) as AuthUser) : null
  } catch {
    return null
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(loadUser)

  // Keep auth state in sync across browser tabs.
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY || e.key === 'token') setUser(loadUser())
    }
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [])

  function persist(res: AuthResponse) {
    const u: AuthUser = { id: res.id, username: res.username, isAdmin: res.isAdmin }
    localStorage.setItem('token', res.token)
    localStorage.setItem(STORAGE_KEY, JSON.stringify(u))
    setUser(u)
  }

  async function login(username: string, password: string) {
    const { data } = await api.post<AuthResponse>('/api/auth/login', { username, password })
    persist(data)
  }

  async function register(username: string, password: string) {
    await api.post('/api/auth/register', { username, password })
    // Convenience: log in immediately after registering.
    await login(username, password)
  }

  function logout() {
    localStorage.removeItem('token')
    localStorage.removeItem(STORAGE_KEY)
    setUser(null)
  }

  const value = useMemo<AuthContextValue>(
    () => ({ user, isAdmin: !!user?.isAdmin, login, register, logout }),
    [user],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within <AuthProvider>')
  return ctx
}
