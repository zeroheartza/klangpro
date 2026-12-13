import type { ReactNode } from 'react'
import { cn } from '../lib/format'

export function SectionHeading({
  eyebrow,
  title,
  children,
  center,
  className,
}: {
  eyebrow?: string
  title: ReactNode
  children?: ReactNode
  center?: boolean
  className?: string
}) {
  return (
    <div className={cn('max-w-2xl', center && 'mx-auto text-center', className)}>
      {eyebrow && <p className="eyebrow">{eyebrow}</p>}
      <h2 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl dark:text-white">{title}</h2>
      {children && <p className="mt-4 text-base leading-relaxed text-slate-600 dark:text-slate-400">{children}</p>}
    </div>
  )
}
