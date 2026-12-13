import { createContext, use, useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { api, tokenStore } from '../lib/api'
import type { User } from '../lib/types'

interface AuthContextValue {
  user: User | null
  /** true ระหว่างเช็ก token ที่ค้างอยู่ตอนเปิดเว็บ */
  checking: boolean
  login: (email: string, password: string) => Promise<void>
  logout: () => Promise<void>
  can: (permission: string) => boolean
  hasRole: (role: string) => boolean
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [checking, setChecking] = useState(() => tokenStore.get() !== null)

  // มี token อยู่แล้ว → ดึงข้อมูลผู้ใช้ (interceptor จะ refresh ให้ถ้าหมดอายุ)
  useEffect(() => {
    if (!tokenStore.get()) return
    api
      .get<{ data: User }>('/auth/me')
      .then((res) => setUser(res.data.data))
      .catch(() => tokenStore.clear())
      .finally(() => setChecking(false))
  }, [])

  // refresh ไม่สำเร็จ → interceptor ส่ง event มาให้ล้าง state
  useEffect(() => {
    const onLogout = () => setUser(null)
    window.addEventListener('auth:logout', onLogout)
    return () => window.removeEventListener('auth:logout', onLogout)
  }, [])

  const login = useCallback(async (email: string, password: string) => {
    const { data } = await api.post<{ access_token: string; user: User }>('/auth/login', { email, password })
    tokenStore.set(data.access_token)
    setUser(data.user)
  }, [])

  const logout = useCallback(async () => {
    try {
      await api.post('/auth/logout')
    } finally {
      tokenStore.clear()
      setUser(null)
    }
  }, [])

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      checking,
      login,
      logout,
      // สิทธิ์ฝั่ง UI ใช้แค่ซ่อน/แสดงเมนู การกันจริงอยู่ที่ API (middleware permission:)
      can: (p) => !!user && (user.roles.includes('admin') || user.permissions.includes(p)),
      hasRole: (r) => !!user?.roles.includes(r),
    }),
    [user, checking, login, logout],
  )

  return <AuthContext value={value}>{children}</AuthContext>
}

// React 19: อ่าน context ด้วย use()
export function useAuth() {
  const ctx = use(AuthContext)
  if (!ctx) throw new Error('useAuth ต้องใช้ภายใน <AuthProvider>')
  return ctx
}
