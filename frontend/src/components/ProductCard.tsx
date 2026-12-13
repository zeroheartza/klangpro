import { ArrowUpRight } from 'lucide-react'
import { Link } from 'react-router'
import type { Product } from '../lib/types'
import { formatPrice } from '../lib/format'
import { ProductImage } from './ProductImage'

export function ProductCard({ product }: { product: Product }) {
  return (
    <Link
      to={`/products/${product.slug}`}
      className="group card flex flex-col overflow-hidden transition hover:-translate-y-1 hover:shadow-lg"
    >
      <ProductImage product={product} className="aspect-[4/3] w-full" />
      <div className="flex flex-1 flex-col gap-1.5 p-4">
        <p className="text-xs font-medium text-slate-500 dark:text-slate-400">{product.category?.name}</p>
        <h3 className="font-semibold leading-snug text-slate-900 group-hover:text-brand-700 dark:text-white dark:group-hover:text-amber-400">
          {product.name}
        </h3>
        {product.name_en && <p className="text-sm text-slate-500 dark:text-slate-400">{product.name_en}</p>}
        <div className="mt-auto flex items-center justify-between pt-3">
          <span className="text-sm font-semibold text-brand-800 dark:text-brand-200">{formatPrice(product.price)}</span>
          <ArrowUpRight size={18} className="text-slate-400 transition group-hover:text-amber-500" />
        </div>
      </div>
    </Link>
  )
}
