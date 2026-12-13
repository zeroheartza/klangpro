import { Building2, Mail, Phone, User } from 'lucide-react'
import { startTransition, useOptimistic, useState } from 'react'
import { Link } from 'react-router'
import { Pagination } from '../../components/Pagination'
import { Empty, ErrorBox, Spinner } from '../../components/States'
import { useAuth } from '../../context/AuthContext'
import { useApi } from '../../hooks/useApi'
import { api, errorMessage } from '../../lib/api'
import { cn, formatDateTime } from '../../lib/format'
import type { Inquiry, InquiryStatus, Item, Paginated } from '../../lib/types'
import { AdminTitle } from './AdminLayout'

const statusLabel: Record<InquiryStatus, { label: string; cls: string }> = {
  new: { label: 'ใหม่', cls: 'bg-amber-100 text-amber-800 dark:bg-amber-500/15 dark:text-amber-300' },
  contacted: { label: 'ติดต่อแล้ว', cls: 'bg-sky-100 text-sky-800 dark:bg-sky-500/15 dark:text-sky-300' },
  closed: { label: 'ปิดเรื่อง', cls: 'bg-slate-200 text-slate-600 dark:bg-slate-500/20 dark:text-slate-300' },
}

export default function AdminInquiries() {
  const [page, setPage] = useState(1)
  const [status, setStatus] = useState('')
  const { data, loading, error, reload, setData } = useApi<Paginated<Inquiry>>('/admin/inquiries', {
    page,
    status: status || undefined,
  })

  return (
    <>
      <AdminTitle title="ข้อความติดต่อ" subtitle="จากฟอร์มติดต่อและฟอร์มขอใบเสนอราคาในหน้าสินค้า" />

      <div className="mb-4 flex flex-wrap gap-2">
        {[['', 'ทั้งหมด'], ...Object.entries(statusLabel).map(([k, v]) => [k, v.label])].map(([value, label]) => (
          <button
            key={value}
            onClick={() => (setStatus(value), setPage(1))}
            className={cn(
              'rounded-full border px-3.5 py-1 text-sm',
              status === value ? 'border-brand-900 bg-brand-900 text-white dark:border-amber-500 dark:bg-amber-500 dark:text-brand-950' : 'border-slate-300 dark:border-brand-700',
            )}
          >
            {label}
          </button>
        ))}
      </div>

      {loading && <Spinner />}
      {error && <ErrorBox message={error} onRetry={reload} />}
      {data?.data.length === 0 && <Empty>ไม่มีข้อความ</Empty>}

      <div className="space-y-3">
        {!loading &&
          data?.data.map((inq) => (
            <InquiryRow
              key={inq.id}
              inquiry={inq}
              onSaved={(updated) =>
                setData((prev) => prev && { ...prev, data: prev.data.map((x) => (x.id === updated.id ? updated : x)) })
              }
            />
          ))}
      </div>

      {data && (
        <div className="mt-6">
          <Pagination meta={data.meta} onChange={setPage} />
        </div>
      )}
    </>
  )
}

function InquiryRow({ inquiry, onSaved }: { inquiry: Inquiry; onSaved: (i: Inquiry) => void }) {
  const { can } = useAuth()
  const [error, setError] = useState<string | null>(null)
  // React 19 useOptimistic: เปลี่ยนสถานะบนจอทันที ถ้า API ล้มเหลวจะเด้งกลับค่าเดิมเอง
  const [optimisticStatus, setOptimisticStatus] = useOptimistic(inquiry.status)

  const changeStatus = (next: InquiryStatus) => {
    setError(null)
    startTransition(async () => {
      setOptimisticStatus(next)
      try {
        const { data } = await api.patch<Item<Inquiry>>(`/admin/inquiries/${inquiry.id}`, { status: next })
        startTransition(() => onSaved(data.data))
      } catch (err) {
        setError(errorMessage(err))
      }
    })
  }

  const s = statusLabel[optimisticStatus]

  return (
    <article className="card p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="flex items-center gap-2 font-semibold text-slate-900 dark:text-white">
            {inquiry.type === 'company' ? <Building2 size={16} /> : <User size={16} />}
            {inquiry.name}
            {inquiry.company_name && <span className="font-normal text-slate-500">· {inquiry.company_name}</span>}
          </p>
          <p className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-sm text-slate-500">
            <a href={`mailto:${inquiry.email}`} className="flex items-center gap-1 hover:underline">
              <Mail size={13} /> {inquiry.email}
            </a>
            {inquiry.phone && (
              <span className="flex items-center gap-1">
                <Phone size={13} /> {inquiry.phone}
              </span>
            )}
            <span>{formatDateTime(inquiry.created_at)}</span>
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className={cn('rounded-full px-2.5 py-0.5 text-xs font-semibold', s.cls)}>{s.label}</span>
          {can('inquiries.update') && (
            <select
              value={optimisticStatus}
              onChange={(e) => changeStatus(e.target.value as InquiryStatus)}
              className="rounded-lg border border-slate-300 bg-transparent px-2 py-1 text-sm dark:border-brand-700"
              aria-label="เปลี่ยนสถานะ"
            >
              {Object.entries(statusLabel).map(([k, v]) => (
                <option key={k} value={k}>
                  {v.label}
                </option>
              ))}
            </select>
          )}
        </div>
      </div>

      {inquiry.product && (
        <p className="mt-3 text-sm">
          สินค้า:{' '}
          <Link to={`/products/${inquiry.product.slug}`} className="font-medium text-brand-700 hover:underline dark:text-amber-400">
            {inquiry.product.name}
          </Link>
        </p>
      )}
      <p className="mt-3 whitespace-pre-line rounded-lg bg-slate-50 p-3 text-sm text-slate-700 dark:bg-brand-950 dark:text-slate-300">{inquiry.message}</p>
      {error && <p className="mt-2 text-sm text-red-500">{error}</p>}
    </article>
  )
}
