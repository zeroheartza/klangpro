import { Inbox, Package, ReceiptText, RefreshCw, Wallet } from 'lucide-react'
import { ErrorBox, Spinner } from '../../components/States'
import { useAuth } from '../../context/AuthContext'
import { useApi } from '../../hooks/useApi'
import { cn, formatDateTime, formatNumber, formatPrice } from '../../lib/format'
import type { DashboardStats } from '../../lib/types'
import { AdminTitle } from './AdminLayout'

export default function Dashboard() {
  const { user } = useAuth()
  const { data, loading, error, reload } = useApi<{ data: DashboardStats }>('/admin/stats')

  if (loading) return <Spinner />
  if (error || !data) return <ErrorBox message={error ?? ''} onRetry={reload} />

  const s = data.data
  const tiles = [
    { label: 'สินค้าที่แสดงบนเว็บ', value: `${formatNumber(s.products_active)} / ${formatNumber(s.products_total)}`, icon: Package },
    { label: 'ข้อความใหม่รอติดต่อกลับ', value: formatNumber(s.inquiries_new), icon: Inbox },
    { label: 'Sales Order ที่เปิดอยู่', value: formatNumber(s.orders_open), icon: ReceiptText },
    { label: 'ยอดขายเดือนนี้', value: formatPrice(s.orders_month_total), icon: Wallet },
  ]

  return (
    <>
      <AdminTitle title={`สวัสดี, ${user?.name}`} subtitle="ภาพรวมระบบ" />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {tiles.map(({ label, value, icon: Icon }) => (
          <div key={label} className="card p-5">
            <div className="flex items-center justify-between">
              <p className="text-sm text-slate-500">{label}</p>
              <Icon size={18} className="text-amber-500" />
            </div>
            <p className="mt-3 text-2xl font-bold text-slate-900 dark:text-white">{value}</p>
          </div>
        ))}
      </div>

      <div className="card mt-6 p-5">
        <h2 className="flex items-center gap-2 font-semibold text-slate-900 dark:text-white">
          <RefreshCw size={17} /> สถานะ Sync จาก SAP Business One
        </h2>
        <p className="mt-1 text-sm text-slate-500">Python script (pyodbc → PyMySQL) รันผ่าน cron ทุก 15 นาที</p>
        {s.sync.length === 0 ? (
          <p className="mt-4 rounded-lg bg-slate-50 px-4 py-3 text-sm text-slate-500 dark:bg-brand-950">
            ยังไม่เคย sync: รัน <code>python sync/sync_sap.py --job all</code>
          </p>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-slate-500">
                  <th className="py-2 pr-4 font-medium">Job</th>
                  <th className="py-2 pr-4 font-medium">สถานะ</th>
                  <th className="py-2 pr-4 font-medium">Sync ล่าสุด</th>
                  <th className="py-2 font-medium">ข้อความ</th>
                </tr>
              </thead>
              <tbody>
                {s.sync.map((j) => (
                  <tr key={j.job} className="border-t border-slate-200 dark:border-brand-800">
                    <td className="py-2 pr-4 font-mono">{j.job}</td>
                    <td className="py-2 pr-4">
                      <span
                        className={cn(
                          'rounded-full px-2 py-0.5 text-xs font-semibold',
                          j.last_status === 'ok'
                            ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300'
                            : 'bg-red-100 text-red-700 dark:bg-red-500/15 dark:text-red-300',
                        )}
                      >
                        {j.last_status ?? '-'}
                      </span>
                    </td>
                    <td className="py-2 pr-4">{formatDateTime(j.last_sync_at)}</td>
                    <td className="py-2 text-slate-500">{j.last_message}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </>
  )
}
