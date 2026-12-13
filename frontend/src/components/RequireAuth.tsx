import type { ReactNode } from 'react'
import { Navigate, useLocation } from 'react-router'
import { useAuth } from '../context/AuthContext'
import { Spinner } from './States'

/** Protected route ฝั่ง React: ไม่ login → ไปหน้า login, ไม่มีสิทธิ์ → แสดงข้อความ */
export function RequireAuth({ permission, children }: { permission?: string; children: ReactNode }) {
  const { user, checking, can } = useAuth()
  const location = useLocation()

  if (checking) return <Spinner label="กำลังตรวจสอบสิทธิ์..." />
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />
  if (permission && !can(permission)) {
    return (
      <div className="card p-10 text-center">
        <p className="text-lg font-semibold">ไม่มีสิทธิ์เข้าถึงหน้านี้</p>
        <p className="mt-2 text-sm text-slate-500">บัญชีของคุณ ({user.roles.join(', ')}) ไม่มีสิทธิ์ {permission}</p>
      </div>
    )
  }
  return children
}
