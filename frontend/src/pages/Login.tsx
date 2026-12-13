import { LogIn } from 'lucide-react'
import { useActionState } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router'
import { Logo } from '../components/layout/Logo'
import { useAuth } from '../context/AuthContext'
import { errorMessage } from '../lib/api'

const demoAccounts = [
  ['admin@example.com', 'admin: ทุกสิทธิ์'],
  ['editor@example.com', 'editor: จัดการสินค้า'],
  ['sales@example.com', 'sales: ข้อความติดต่อ + ออเดอร์'],
]

export default function Login() {
  const { user, login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const from = (location.state as { from?: string } | null)?.from ?? '/admin'

  const [error, action, pending] = useActionState<string | null, FormData>(async (_prev, formData) => {
    try {
      await login(String(formData.get('email')), String(formData.get('password')))
      navigate(from, { replace: true })
      return null
    } catch (err) {
      return errorMessage(err, 'เข้าสู่ระบบไม่สำเร็จ')
    }
  }, null)

  if (user) return <Navigate to={from} replace />

  return (
    <div className="grid min-h-[calc(100vh-4rem)] place-items-center bg-slate-50 px-4 py-16 dark:bg-brand-950">
      <div className="card w-full max-w-md p-8">
        <Logo />
        <h1 className="mt-6 text-2xl font-bold text-slate-900 dark:text-white">เข้าสู่ระบบหลังบ้าน</h1>
        <p className="mt-1 text-sm text-slate-500">สำหรับพนักงานเท่านั้น</p>

        <form action={action} className="mt-6 space-y-4">
          <div>
            <label className="label" htmlFor="email">
              อีเมล
            </label>
            <input id="email" name="email" type="email" required autoComplete="username" className="input" defaultValue="admin@example.com" />
          </div>
          <div>
            <label className="label" htmlFor="password">
              รหัสผ่าน
            </label>
            <input id="password" name="password" type="password" required autoComplete="current-password" className="input" defaultValue="password" />
          </div>
          {error && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700 dark:bg-red-500/10 dark:text-red-300">{error}</p>}
          <button className="btn-dark w-full py-3" disabled={pending}>
            <LogIn size={16} /> {pending ? 'กำลังเข้าสู่ระบบ...' : 'เข้าสู่ระบบ'}
          </button>
        </form>

        <div className="mt-6 rounded-xl bg-slate-50 p-4 text-xs text-slate-600 dark:bg-brand-950 dark:text-slate-400">
          <p className="font-semibold">บัญชีทดลอง (รหัสผ่าน: password)</p>
          <ul className="mt-2 space-y-1">
            {demoAccounts.map(([email, desc]) => (
              <li key={email}>
                <code>{email}</code> {desc}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  )
}
