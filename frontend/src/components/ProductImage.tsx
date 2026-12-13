import type { Product } from '../lib/types'
import { cn } from '../lib/format'
import { CategoryIcon, rootIcon } from './CategoryIcon'

const tones: Record<string, string> = {
  packing: 'from-amber-100 to-orange-50 text-amber-600 dark:from-amber-500/15 dark:to-transparent dark:text-amber-400',
  'material-handling': 'from-sky-100 to-slate-50 text-sky-700 dark:from-sky-500/15 dark:to-transparent dark:text-sky-300',
  warehouse: 'from-brand-100 to-slate-50 text-brand-700 dark:from-brand-500/20 dark:to-transparent dark:text-brand-200',
  hospitality: 'from-emerald-100 to-slate-50 text-emerald-700 dark:from-emerald-500/15 dark:to-transparent dark:text-emerald-300',
}

/** ใช้รูปจริงถ้ามี ไม่มีก็แสดงไอคอนตามหมวด */
export function ProductImage({ product, className, iconSize = 56 }: { product: Product; className?: string; iconSize?: number }) {
  const root = product.category?.parent?.slug ?? product.category?.slug ?? ''

  if (product.image_url) {
    return <img src={product.image_url} alt={product.name} loading="lazy" className={cn('object-cover', className)} />
  }

  return (
    <div
      className={cn('relative grid place-items-center overflow-hidden bg-linear-to-br', tones[root] ?? tones.warehouse, className)}
      aria-hidden
    >
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_1px_1px,currentColor_1px,transparent_0)] [background-size:18px_18px] opacity-[0.08]" />
      <CategoryIcon name={rootIcon[root]} size={iconSize} strokeWidth={1.4} />
      <span className="absolute bottom-3 left-3 rounded bg-white/70 px-1.5 py-0.5 font-mono text-[10px] text-slate-500 dark:bg-black/30 dark:text-slate-300">
        {product.sku}
      </span>
    </div>
  )
}
