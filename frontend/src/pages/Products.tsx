import { Search, X } from 'lucide-react'
import { useMemo, type FormEvent, type ReactNode } from 'react'
import { useSearchParams } from 'react-router'
import { CategoryIcon } from '../components/CategoryIcon'
import { PageHeader } from '../components/PageHeader'
import { Pagination } from '../components/Pagination'
import { ProductCard } from '../components/ProductCard'
import { Empty, ErrorBox, Spinner } from '../components/States'
import { useApi } from '../hooks/useApi'
import { useCategories } from '../hooks/useCategories'
import { cn } from '../lib/format'
import type { Paginated, Product } from '../lib/types'

export default function Products() {
  const [params, setParams] = useSearchParams()
  const categories = useCategories()

  // เก็บ filter ไว้ใน URL: แชร์ลิงก์ได้ และปุ่ม back ใช้ได้
  const category = params.get('category') ?? ''
  const q = params.get('q') ?? ''
  const sort = params.get('sort') ?? 'latest'
  const page = Number(params.get('page') ?? 1)

  const { data, loading, error, reload } = useApi<Paginated<Product>>('/products', {
    category: category || undefined,
    q: q || undefined,
    sort,
    page,
    per_page: 12,
  })

  const update = (next: Record<string, string | null>) => {
    const p = new URLSearchParams(params)
    for (const [k, v] of Object.entries(next)) v ? p.set(k, v) : p.delete(k)
    if (!('page' in next)) p.delete('page') // เปลี่ยน filter → กลับหน้า 1
    setParams(p)
  }

  const current = useMemo(() => {
    for (const root of categories) {
      if (root.slug === category) return { root, sub: null }
      const sub = root.children?.find((c) => c.slug === category)
      if (sub) return { root, sub }
    }
    return null
  }, [categories, category])

  const onSearch = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    update({ q: new FormData(e.currentTarget).get('q')?.toString().trim() || null })
  }

  const crumbs = [{ to: '/products', label: 'สินค้า' }]
  if (current) crumbs.push({ to: `/products?category=${current.root.slug}`, label: current.root.name })
  if (current?.sub) crumbs.push({ to: '', label: current.sub.name })

  return (
    <>
      <PageHeader
        title={current?.sub?.name ?? current?.root.name ?? 'สินค้าทั้งหมด'}
        subtitle={current?.root.description ?? 'บรรจุภัณฑ์ อุปกรณ์ขนย้าย ระบบคลังสินค้า และสินค้าเพื่องานบริการ'}
        crumbs={crumbs}
      />

      <div className="container-page grid gap-8 py-10 lg:grid-cols-[260px_1fr]">
        {/* Sidebar หมวดหมู่ */}
        <aside className="space-y-1 lg:sticky lg:top-28 lg:self-start">
          <FilterLink active={!category} onClick={() => update({ category: null })}>
            สินค้าทั้งหมด
          </FilterLink>
          {categories.map((root) => (
            <div key={root.id}>
              <FilterLink active={category === root.slug} onClick={() => update({ category: root.slug })}>
                <CategoryIcon name={root.icon} size={16} /> {root.name}
              </FilterLink>
              {(current?.root.id === root.id || category === root.slug) && (
                <div className="ml-6 border-l border-slate-200 pl-2 dark:border-brand-800">
                  {root.children?.map((sub) => (
                    <FilterLink key={sub.id} small active={category === sub.slug} onClick={() => update({ category: sub.slug })}>
                      {sub.name}
                    </FilterLink>
                  ))}
                </div>
              )}
            </div>
          ))}
        </aside>

        <div>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <form onSubmit={onSearch} className="relative flex-1" role="search" key={q}>
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input name="q" defaultValue={q} className="input pl-9" placeholder="ค้นหาชื่อสินค้าหรือรหัส SKU" />
            </form>
            <select value={sort} onChange={(e) => update({ sort: e.target.value })} className="input sm:w-44" aria-label="เรียงลำดับ">
              <option value="latest">ล่าสุด</option>
              <option value="name">ชื่อ ก-ฮ</option>
            </select>
          </div>

          <div className="mt-4 flex min-h-6 flex-wrap items-center gap-2 text-sm text-slate-500">
            {data && <span>พบ {data.meta.total} รายการ</span>}
            {q && (
              <button onClick={() => update({ q: null })} className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-0.5 dark:bg-brand-900">
                “{q}” <X size={13} />
              </button>
            )}
          </div>

          <div className="mt-6">
            {loading && <Spinner />}
            {error && <ErrorBox message={error} onRetry={reload} />}
            {!loading && data?.data.length === 0 && <Empty>ไม่พบสินค้าที่ตรงกับเงื่อนไข</Empty>}
            {!loading && !!data?.data.length && (
              <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                {data.data.map((p) => (
                  <ProductCard key={p.id} product={p} />
                ))}
              </div>
            )}
          </div>

          {data && (
            <div className="mt-10">
              <Pagination meta={data.meta} onChange={(p) => update({ page: String(p) })} />
            </div>
          )}
        </div>
      </div>
    </>
  )
}

function FilterLink({ active, small, onClick, children }: { active: boolean; small?: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button
      onClick={onClick}
      className={cn(
        'flex w-full items-center gap-2 rounded-lg px-3 text-left transition',
        small ? 'py-1.5 text-sm' : 'py-2 text-sm font-medium',
        active
          ? 'bg-brand-900 text-white dark:bg-amber-500 dark:text-brand-950'
          : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-brand-900',
      )}
    >
      {children}
    </button>
  )
}
