import { ExternalLink, Inbox, LayoutDashboard, LogOut, Package, ReceiptText } from 'lucide-react'
import type { ReactNode } from 'react'
import { NavLink, Outlet } from 'react-router'
import { Logo } from '../../components/layout/Logo'
import { useAuth } from '../../context/AuthContext'
import { cn } from '../../lib/format'

const menu = [
  { to: '/admin', label: 'ภาพรวม', icon: LayoutDashboard, end: true },
  { to: '/admin/products', label: 'สินค้า', icon: Package, permission: 'products.manage' },
  { to: '/admin/inquiries', label: 'ข้อความติดต่อ', icon: Inbox, permission: 'inquiries.view' },
  { to: '/admin/orders', label: 'Sales Orders (SAP)', icon: ReceiptText, permission: 'orders.view' },
]

export default function AdminLayout() {
  const { user, can, logout } = useAuth()

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 lg:flex-row dark:bg-brand-950">
      <aside className="border-b border-slate-200 bg-white lg:sticky lg:top-0 lg:h-screen lg:w-64 lg:shrink-0 lg:border-b-0 lg:border-r dark:border-brand-800 dark:bg-brand-900">
        <div className="flex h-full flex-col gap-6 p-5">
          <Logo />
          <nav className="flex gap-1 overflow-x-auto lg:flex-col">
            {/* RBAC ฝั่ง UI: ซ่อนเมนูที่ไม่มีสิทธิ์ (API ก็กันซ้ำอีกชั้น) */}
            {menu
              .filter((m) => !m.permission || can(m.permission))
              .map(({ to, label, icon: Icon, end }) => (
                <NavLink
                  key={to}
                  to={to}
                  end={end}
                  className={({ isActive }) =>
                    cn(
                      'flex shrink-0 items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition',
                      isActive
                        ? 'bg-brand-900 text-white dark:bg-amber-500 dark:text-brand-950'
                        : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-brand-800',
                    )
                  }
                >
                  <Icon size={17} /> {label}
                </NavLink>
              ))}
          </nav>

          <div className="mt-auto hidden space-y-3 lg:block">
            <NavLink to="/" className="flex items-center gap-2 text-sm text-slate-500 hover:text-slate-900 dark:hover:text-white">
              <ExternalLink size={15} /> ดูหน้าเว็บ
            </NavLink>
            <div className="rounded-xl bg-slate-50 p-3 dark:bg-brand-950">
              <p className="truncate text-sm font-semibold">{user?.name}</p>
              <p className="truncate text-xs text-slate-500">{user?.email}</p>
              <div className="mt-2 flex flex-wrap gap-1">
                {user?.roles.map((r) => (
                  <span key={r} className="rounded bg-amber-100 px-1.5 py-0.5 text-[11px] font-semibold text-amber-800 dark:bg-amber-500/20 dark:text-amber-300">
                    {r}
                  </span>
                ))}
              </div>
            </div>
            <button onClick={logout} className="btn-outline w-full">
              <LogOut size={15} /> ออกจากระบบ
            </button>
          </div>
        </div>
      </aside>

      <main className="min-w-0 flex-1 p-4 sm:p-8">
        <Outlet />
        <button onClick={logout} className="btn-outline mt-8 w-full lg:hidden">
          <LogOut size={15} /> ออกจากระบบ
        </button>
      </main>
    </div>
  )
}

export function AdminTitle({ title, subtitle, action }: { title: string; subtitle?: string; action?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">{title}</h1>
        {subtitle && <p className="mt-1 text-sm text-slate-500">{subtitle}</p>}
      </div>
      {action}
    </div>
  )
}
