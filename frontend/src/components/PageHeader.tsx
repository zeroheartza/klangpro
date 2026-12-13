import { ChevronRight } from 'lucide-react'
import type { ReactNode } from 'react'
import { Link } from 'react-router'

export interface Crumb {
  to?: string
  label: string
}

/** แถบหัวของหน้าย่อย: breadcrumb + ชื่อหน้า */
export function PageHeader({ title, subtitle, crumbs = [] }: { title: ReactNode; subtitle?: ReactNode; crumbs?: Crumb[] }) {
  const all: Crumb[] = [{ to: '/', label: 'หน้าแรก' }, ...crumbs]

  return (
    <section className="relative overflow-hidden bg-brand-900 text-white">
      <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,.04)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,.04)_1px,transparent_1px)] [background-size:40px_40px]" />
      <div className="container-page relative py-12">
        <nav aria-label="breadcrumb" className="flex flex-wrap items-center gap-1 text-sm text-brand-300">
          {all.map((c, i) => (
            <span key={i} className="flex items-center gap-1">
              {i > 0 && <ChevronRight size={14} />}
              {c.to && i < all.length - 1 ? (
                <Link to={c.to} className="hover:text-white">
                  {c.label}
                </Link>
              ) : (
                <span className="text-brand-100">{c.label}</span>
              )}
            </span>
          ))}
        </nav>
        <h1 className="mt-3 text-3xl font-bold sm:text-4xl">{title}</h1>
        {subtitle && <p className="mt-2 max-w-2xl text-brand-200">{subtitle}</p>}
      </div>
    </section>
  )
}
