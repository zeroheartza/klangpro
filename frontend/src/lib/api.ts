import axios, { AxiosError, type InternalAxiosRequestConfig } from 'axios'
import type { ApiError } from './types'

const TOKEN_KEY = 'kp_token'

export const tokenStore = {
  get: () => localStorage.getItem(TOKEN_KEY),
  set: (token: string) => localStorage.setItem(TOKEN_KEY, token),
  clear: () => localStorage.removeItem(TOKEN_KEY),
}

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? '/api',
  headers: { Accept: 'application/json' },
  timeout: 15000,
})

// แนบ JWT ทุก request
api.interceptors.request.use((config) => {
  const token = tokenStore.get()
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

/**
 * ถ้าโดน 401 → ขอ token ใหม่ที่ /auth/refresh แล้วยิง request เดิมซ้ำ 1 ครั้ง
 * ใช้ promise เดียวร่วมกัน: ถ้ามีหลาย request โดน 401 พร้อมกัน จะ refresh แค่ครั้งเดียว
 */
let refreshing: Promise<string> | null = null

async function refreshToken(): Promise<string> {
  const { data } = await axios.post<{ access_token: string }>(
    `${api.defaults.baseURL}/auth/refresh`,
    null,
    { headers: { Accept: 'application/json', Authorization: `Bearer ${tokenStore.get()}` } },
  )
  tokenStore.set(data.access_token)
  return data.access_token
}

api.interceptors.response.use(
  (res) => res,
  async (error: AxiosError) => {
    const original = error.config as (InternalAxiosRequestConfig & { _retry?: boolean }) | undefined
    const isAuthCall = original?.url?.includes('/auth/login') || original?.url?.includes('/auth/refresh')

    if (error.response?.status === 401 && original && !original._retry && !isAuthCall && tokenStore.get()) {
      original._retry = true
      try {
        refreshing ??= refreshToken().finally(() => (refreshing = null))
        const token = await refreshing
        original.headers.Authorization = `Bearer ${token}`
        return api(original)
      } catch {
        tokenStore.clear()
        window.dispatchEvent(new Event('auth:logout'))
      }
    }
    return Promise.reject(error)
  },
)

/** ดึงข้อความ error จาก response ของ Laravel ให้อ่านง่าย */
export function errorMessage(err: unknown, fallback = 'เกิดข้อผิดพลาด กรุณาลองใหม่'): string {
  if (axios.isAxiosError<ApiError>(err)) {
    if (!err.response) return 'เชื่อมต่อเซิร์ฟเวอร์ไม่ได้'
    return err.response.data?.message ?? fallback
  }
  return fallback
}

/** error ของ validation (422) แบบ { field: "ข้อความแรก" } */
export function fieldErrors(err: unknown): Record<string, string> {
  if (axios.isAxiosError<ApiError>(err) && err.response?.status === 422) {
    const errors = err.response.data?.errors ?? {}
    return Object.fromEntries(Object.entries(errors).map(([k, v]) => [k, v[0]]))
  }
  return {}
}
