import { ChevronLeft, ChevronRight } from 'lucide-react'
import type { Paginated } from '../lib/types'
import { cn } from '../lib/format'

export function Pagination({ meta, onChange }: { meta: Paginated<unknown>['meta']; onChange: (page: number) => void }) {
  if (meta.last_page <= 1) return null

  const { current_page: page, last_page: last } = meta
  // แสดงหน้าแรก หน้าสุดท้าย และ ±1 รอบหน้าปัจจุบัน
  const pages = [...new Set([1, page - 1, page, page + 1, last])].filter((p) => p >= 1 && p <= last).sort((a, b) => a - b)

  const btn = 'grid h-9 min-w-9 place-items-center rounded-lg border px-2 text-sm transition'

  return (
    <nav className="flex flex-wrap items-center justify-center gap-1.5" aria-label="เปลี่ยนหน้า">
      <button
        className={cn(btn, 'border-slate-200 disabled:opacity-40 dark:border-brand-800')}
        disabled={page === 1}
        onClick={() => onChange(page - 1)}
        aria-label="หน้าก่อนหน้า"
      >
        <ChevronLeft size={16} />
      </button>
      {pages.map((p, i) => (
        <span key={p} className="flex items-center gap-1.5">
          {i > 0 && p - pages[i - 1] > 1 && <span className="px-1 text-slate-400">…</span>}
          <button
            onClick={() => onChange(p)}
            aria-current={p === page ? 'page' : undefined}
            className={cn(
              btn,
              p === page
                ? 'border-brand-900 bg-brand-900 text-white dark:border-amber-500 dark:bg-amber-500 dark:text-brand-950'
                : 'border-slate-200 hover:border-brand-400 dark:border-brand-800',
            )}
          >
            {p}
          </button>
        </span>
      ))}
      <button
        className={cn(btn, 'border-slate-200 disabled:opacity-40 dark:border-brand-800')}
        disabled={page === last}
        onClick={() => onChange(page + 1)}
        aria-label="หน้าถัดไป"
      >
        <ChevronRight size={16} />
      </button>
    </nav>
  )
}
