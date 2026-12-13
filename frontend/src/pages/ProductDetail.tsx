import { CheckCircle2, Package, Phone } from 'lucide-react'
import { useState } from 'react'
import { Link, useParams } from 'react-router'
import { InquiryForm } from '../components/InquiryForm'
import { PageHeader, type Crumb } from '../components/PageHeader'
import { ProductCard } from '../components/ProductCard'
import { ProductImage } from '../components/ProductImage'
import { ErrorBox, Spinner } from '../components/States'
import { useApi } from '../hooks/useApi'
import { cn, formatNumber, formatPrice } from '../lib/format'
import { site } from '../lib/site'
import type { Item, Paginated, Product } from '../lib/types'

export default function ProductDetail() {
  const { slug } = useParams()
  const { data, loading, error, reload } = useApi<Item<Product>>(`/products/${slug}`)

  if (loading) return <Spinner />
  if (error || !data) {
    return (
      <div className="container-page py-20">
        <ErrorBox message={error ?? 'ไม่พบสินค้า'} onRetry={reload} />
        <p className="mt-6 text-center">
          <Link to="/products" className="btn-outline">
            กลับไปหน้าสินค้า
          </Link>
        </p>
      </div>
    )
  }

  const p = data.data
  const crumbs: Crumb[] = [{ to: '/products', label: 'สินค้า' }]
  if (p.category?.parent) crumbs.push({ to: `/products?category=${p.category.parent.slug}`, label: p.category.parent.name })
  if (p.category) crumbs.push({ to: `/products?category=${p.category.slug}`, label: p.category.name })
  crumbs.push({ label: p.name })

  return (
    <>
      <PageHeader title={p.name} subtitle={p.name_en} crumbs={crumbs} />

      <div className="container-page grid gap-10 py-12 lg:grid-cols-2">
        <Gallery product={p} />

        <div>
          <p className="font-mono text-xs text-slate-500">SKU: {p.sku}</p>
          <p className="mt-3 text-lg leading-relaxed text-slate-700 dark:text-slate-300">{p.summary}</p>

          {p.features.length > 0 && (
            <ul className="mt-6 grid gap-3 sm:grid-cols-2">
              {p.features.map((f) => (
                <li key={f} className="flex items-center gap-2.5 rounded-xl border border-slate-200 px-4 py-3 text-sm dark:border-brand-800">
                  <CheckCircle2 size={18} className="shrink-0 text-amber-500" /> {f}
                </li>
              ))}
            </ul>
          )}

          <div className="mt-6 flex flex-wrap items-center gap-x-8 gap-y-2 rounded-xl bg-slate-50 px-5 py-4 dark:bg-brand-900">
            <div>
              <p className="text-xs text-slate-500">ราคา</p>
              <p className="text-xl font-bold text-brand-900 dark:text-white">{formatPrice(p.price)}</p>
            </div>
            <div>
              <p className="text-xs text-slate-500">สถานะสต็อก</p>
              <p className={cn('flex items-center gap-1.5 font-semibold', p.stock_qty > 0 ? 'text-emerald-600' : 'text-slate-500')}>
                <Package size={16} /> {p.stock_qty > 0 ? `พร้อมส่ง (${formatNumber(p.stock_qty)})` : 'สั่งผลิต / สอบถาม'}
              </p>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap gap-3">
            <a href="#inquiry" className="btn-primary">
              ขอใบเสนอราคา
            </a>
            <a href={`tel:${site.phone}`} className="btn-outline">
              <Phone size={16} /> {site.phone}
            </a>
          </div>
        </div>
      </div>

      <div className="container-page grid gap-10 pb-16 lg:grid-cols-[1.4fr_1fr]">
        <div className="space-y-10">
          {p.description && (
            <section>
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">รายละเอียดสินค้า</h2>
              <div className="mt-4 space-y-4 leading-relaxed text-slate-700 dark:text-slate-300">
                {p.description.split(/\n{2,}/).map((para, i) => (
                  <p key={i}>{para}</p>
                ))}
              </div>
            </section>
          )}

          {p.specs.length > 0 && (
            <section>
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">ข้อมูลจำเพาะ</h2>
              <div className="mt-4 overflow-hidden rounded-xl border border-slate-200 dark:border-brand-800">
                <table className="w-full text-sm">
                  <tbody>
                    {p.specs.map((s, i) => (
                      <tr key={i} className="border-b border-slate-200 last:border-0 dark:border-brand-800">
                        <th className="w-2/5 bg-slate-50 px-4 py-3 text-left font-medium text-slate-600 dark:bg-brand-900 dark:text-slate-400">
                          {s.label}
                        </th>
                        <td className="px-4 py-3">{s.value}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}
        </div>

        <aside id="inquiry" className="card scroll-mt-28 p-6 lg:sticky lg:top-28 lg:self-start">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">สนใจสินค้านี้?</h2>
          <p className="mb-5 mt-1 text-sm text-slate-500">ฝากข้อมูลไว้ ทีมขายจะติดต่อกลับพร้อมใบเสนอราคา</p>
          <InquiryForm productId={p.id} productName={p.name} />
        </aside>
      </div>

      {p.category && <Related category={p.category.slug} excludeId={p.id} />}
    </>
  )
}

function Gallery({ product }: { product: Product }) {
  const images = [product.image_url, ...product.gallery].filter(Boolean) as string[]
  const [active, setActive] = useState(0)

  if (images.length === 0) {
    return <ProductImage product={product} className="aspect-square w-full rounded-2xl" iconSize={120} />
  }

  return (
    <div>
      <img src={images[active]} alt={product.name} className="aspect-square w-full rounded-2xl object-cover" />
      {active === 0 && product.image_credit && (
        <p className="mt-2 text-xs text-slate-400">
          รูป:{' '}
          {product.image_source ? (
            <a href={product.image_source} target="_blank" rel="noopener noreferrer" className="underline hover:text-slate-600">
              {product.image_credit}
            </a>
          ) : (
            product.image_credit
          )}
        </p>
      )}
      {images.length > 1 && (
        <div className="mt-3 grid grid-cols-5 gap-2">
          {images.map((src, i) => (
            <button
              key={src}
              onClick={() => setActive(i)}
              className={cn('overflow-hidden rounded-lg border-2', i === active ? 'border-amber-500' : 'border-transparent')}
            >
              <img src={src} alt="" className="aspect-square w-full object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

function Related({ category, excludeId }: { category: string; excludeId: number }) {
  const { data } = useApi<Paginated<Product>>('/products', { category, per_page: 5 })
  const items = (data?.data ?? []).filter((p) => p.id !== excludeId).slice(0, 4)
  if (items.length === 0) return null

  return (
    <section className="bg-slate-50 py-16 dark:bg-brand-900/40">
      <div className="container-page">
        <h2 className="text-2xl font-bold text-slate-900 dark:text-white">สินค้าในหมวดเดียวกัน</h2>
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {items.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </div>
    </section>
  )
}
