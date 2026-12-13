import { Search, X } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { Pagination } from '../../components/Pagination'
import { Empty, ErrorBox, Spinner } from '../../components/States'
import { useApi } from '../../hooks/useApi'
import { cn, formatDate, formatDateTime, formatNumber, formatPrice } from '../../lib/format'
import type { Item, Order, Paginated } from '../../lib/types'
import { AdminTitle } from './AdminLayout'

const statusCls: Record<Order['status'], string> = {
  open: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300',
  closed: 'bg-slate-200 text-slate-600 dark:bg-slate-500/20 dark:text-slate-300',
  cancelled: 'bg-red-100 text-red-700 dark:bg-red-500/15 dark:text-red-300',
}

export default function AdminOrders() {
  const [page, setPage] = useState(1)
  const [q, setQ] = useState('')
  const [status, setStatus] = useState('')
  const [selected, setSelected] = useState<number | null>(null)
  const { data, loading, error, reload } = useApi<Paginated<Order>>('/admin/orders', {
    page,
    q: q || undefined,
    status: status || undefined,
  })

  const onSearch = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setQ(new FormData(e.currentTarget).get('q')?.toString().trim() ?? '')
    setPage(1)
  }

  return (
    <>
      <AdminTitle
        title="Sales Orders"
        subtitle="อ่านอย่างเดียว: sync จาก SAP B1 (ORDR + RDR1) การสร้างหรือแก้ไขต้องทำผ่าน SAP Service Layer"
      />

      <div className="mb-4 flex flex-col gap-3 sm:flex-row">
        <form onSubmit={onSearch} className="relative flex-1">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input name="q" className="input pl-9" placeholder="ค้นหาเลขที่เอกสาร / รหัสลูกค้า / ชื่อลูกค้า" />
        </form>
        <select className="input sm:w-40" value={status} onChange={(e) => (setStatus(e.target.value), setPage(1))}>
          <option value="">ทุกสถานะ</option>
          <option value="open">Open</option>
          <option value="closed">Closed</option>
          <option value="cancelled">Cancelled</option>
        </select>
      </div>

      <div className="card overflow-hidden">
        {loading && <Spinner />}
        {error && <div className="p-4"><ErrorBox message={error} onRetry={reload} /></div>}
        {data?.data.length === 0 && <Empty>ยังไม่มีออเดอร์</Empty>}
        {!loading && !!data?.data.length && (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 text-left text-slate-500 dark:bg-brand-950">
                <tr>
                  <th className="px-4 py-3 font-medium">DocNum</th>
                  <th className="px-4 py-3 font-medium">วันที่</th>
                  <th className="px-4 py-3 font-medium">ลูกค้า</th>
                  <th className="px-4 py-3 text-right font-medium">รายการ</th>
                  <th className="px-4 py-3 text-right font-medium">ยอดรวม</th>
                  <th className="px-4 py-3 font-medium">สถานะ</th>
                </tr>
              </thead>
              <tbody>
                {data.data.map((o) => (
                  <tr
                    key={o.id}
                    onClick={() => setSelected(o.id)}
                    className="cursor-pointer border-t border-slate-200 hover:bg-slate-50 dark:border-brand-800 dark:hover:bg-brand-800/50"
                  >
                    <td className="px-4 py-3 font-mono">{o.doc_num}</td>
                    <td className="px-4 py-3">{formatDate(o.doc_date)}</td>
                    <td className="px-4 py-3">
                      <p className="font-medium text-slate-900 dark:text-white">{o.card_name}</p>
                      <p className="font-mono text-xs text-slate-500">{o.card_code}</p>
                    </td>
                    <td className="px-4 py-3 text-right">{o.lines_count}</td>
                    <td className="px-4 py-3 text-right font-medium">{formatPrice(o.doc_total)}</td>
                    <td className="px-4 py-3">
                      <span className={cn('rounded-full px-2 py-0.5 text-xs font-semibold capitalize', statusCls[o.status])}>{o.status}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {data && (
        <div className="mt-6">
          <Pagination meta={data.meta} onChange={setPage} />
        </div>
      )}

      {selected !== null && <OrderDrawer id={selected} onClose={() => setSelected(null)} />}
    </>
  )
}

function OrderDrawer({ id, onClose }: { id: number; onClose: () => void }) {
  const { data, loading, error } = useApi<Item<Order>>(`/admin/orders/${id}`)
  const o = data?.data

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/40" onClick={onClose}>
      <div className="h-full w-full max-w-xl overflow-y-auto bg-white p-6 shadow-2xl dark:bg-brand-900" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold">Sales Order {o ? `#${o.doc_num}` : ''}</h2>
          <button onClick={onClose} aria-label="ปิด" className="rounded p-1 hover:bg-slate-100 dark:hover:bg-brand-800">
            <X size={20} />
          </button>
        </div>
        {loading && <Spinner />}
        {error && <ErrorBox message={error} />}
        {o && (
          <>
            <dl className="mt-4 grid grid-cols-2 gap-3 text-sm">
              {[
                ['DocEntry', o.doc_entry],
                ['ลูกค้า', `${o.card_code} · ${o.card_name}`],
                ['วันที่เอกสาร', formatDate(o.doc_date)],
                ['กำหนดส่ง', formatDate(o.doc_due_date)],
                ['สถานะ', o.status],
                ['Sync ล่าสุด', formatDateTime(o.synced_at)],
              ].map(([k, v]) => (
                <div key={k}>
                  <dt className="text-xs text-slate-500">{k}</dt>
                  <dd className="font-medium">{v}</dd>
                </div>
              ))}
            </dl>
            <table className="mt-6 w-full text-sm">
              <thead className="text-left text-slate-500">
                <tr className="border-b border-slate-200 dark:border-brand-800">
                  <th className="py-2 font-medium">#</th>
                  <th className="py-2 font-medium">สินค้า</th>
                  <th className="py-2 text-right font-medium">จำนวน</th>
                  <th className="py-2 text-right font-medium">ราคา</th>
                  <th className="py-2 text-right font-medium">รวม</th>
                </tr>
              </thead>
              <tbody>
                {o.lines?.map((l) => (
                  <tr key={l.line_num} className="border-b border-slate-100 dark:border-brand-800">
                    <td className="py-2 text-slate-500">{l.line_num + 1}</td>
                    <td className="py-2">
                      <p>{l.description}</p>
                      <p className="font-mono text-xs text-slate-500">{l.item_code}</p>
                    </td>
                    <td className="py-2 text-right">{formatNumber(l.quantity)}</td>
                    <td className="py-2 text-right">{formatNumber(l.price)}</td>
                    <td className="py-2 text-right">{formatNumber(l.line_total)}</td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr>
                  <td colSpan={4} className="py-3 text-right font-semibold">
                    ยอดรวม
                  </td>
                  <td className="py-3 text-right font-bold">{formatPrice(o.doc_total)}</td>
                </tr>
              </tfoot>
            </table>
          </>
        )}
      </div>
    </div>
  )
}
