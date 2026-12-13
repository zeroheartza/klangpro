import { Link } from 'react-router'
import { site } from '../../lib/site'
import { cn } from '../../lib/format'

export function Logo({ light, className }: { light?: boolean; className?: string }) {
  return (
    <Link to="/" className={cn('flex items-center gap-2.5', className)} aria-label={`${site.name} หน้าแรก`}>
      <svg viewBox="0 0 32 32" className="h-9 w-9 shrink-0" aria-hidden>
        <rect width="32" height="32" rx="8" className="fill-brand-900 dark:fill-brand-700" />
        <path d="M8 13l8-5 8 5v11H8z" fill="none" stroke="#f59e0b" strokeWidth="2.5" strokeLinejoin="round" />
        <path d="M12 24v-6h8v6" fill="none" stroke="#fff" strokeWidth="2.5" strokeLinejoin="round" />
      </svg>
      <span className="leading-none">
        <span className={cn('block text-lg font-bold tracking-tight', light ? 'text-white' : 'text-brand-900 dark:text-white')}>
          {site.name}
        </span>
        <span className={cn('block text-[11px] font-medium', light ? 'text-brand-200' : 'text-slate-500 dark:text-slate-400')}>
          Logistics &amp; Warehouse
        </span>
      </span>
    </Link>
  )
}
