import { Pencil, Plus, Search, Star, Trash2, X } from 'lucide-react'
import { useActionState, useState, type ComponentProps, type FormEvent, type ReactNode } from 'react'
import { Pagination } from '../../components/Pagination'
import { Empty, ErrorBox, Spinner } from '../../components/States'
import { useApi } from '../../hooks/useApi'
import { useCategories } from '../../hooks/useCategories'
import { api, errorMessage, fieldErrors } from '../../lib/api'
import { cn, formatNumber, formatPrice } from '../../lib/format'
import type { Paginated, Product } from '../../lib/types'
import { AdminTitle } from './AdminLayout'

export default function AdminProducts() {
  const [page, setPage] = useState(1)
  const [q, setQ] = useState('')
  const [status, setStatus] = useState('')
  const [editing, setEditing] = useState<Product | 'new' | null>(null)
  const { data, loading, error, reload } = useApi<Paginated<Product>>('/admin/products', {
    page,
    q: q || undefined,
    status: status || undefined,
  })

  const onSearch = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setQ(new FormData(e.currentTarget).get('q')?.toString().trim() ?? '')
    setPage(1)
  }

  const remove = async (p: Product) => {
    if (!confirm(`ลบสินค้า "${p.name}" ?`)) return
    try {
      await api.delete(`/admin/products/${p.id}`)
      reload()
    } catch (err) {
      alert(errorMessage(err))
    }
  }

  return (
    <>
      <AdminTitle
        title="จัดการสินค้า"
        subtitle="ฟิลด์ชื่อ สต็อก และสถานะ sync มาจาก SAP (OITM) ส่วนรายละเอียดหน้าเว็บแก้ที่นี่"
        action={
          <button className="btn-primary" onClick={() => setEditing('new')}>
            <Plus size={16} /> เพิ่มสินค้า
          </button>
        }
      />

      <div className="mb-4 flex flex-col gap-3 sm:flex-row">
        <form onSubmit={onSearch} className="relative flex-1">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input name="q" className="input pl-9" placeholder="ค้นหาชื่อ / SKU" />
        </form>
        <select className="input sm:w-40" value={status} onChange={(e) => (setStatus(e.target.value), setPage(1))}>
          <option value="">ทุกสถานะ</option>
          <option value="active">แสดงบนเว็บ</option>
          <option value="inactive">ซ่อน</option>
        </select>
      </div>

      <div className="card overflow-hidden">
        {loading && <Spinner />}
        {error && <div className="p-4"><ErrorBox message={error} onRetry={reload} /></div>}
        {data?.data.length === 0 && <Empty>ไม่พบสินค้า</Empty>}
        {!loading && !!data?.data.length && (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 text-left text-slate-500 dark:bg-brand-950">
                <tr>
                  <th className="px-4 py-3 font-medium">SKU</th>
                  <th className="px-4 py-3 font-medium">ชื่อสินค้า</th>
                  <th className="px-4 py-3 font-medium">หมวด</th>
                  <th className="px-4 py-3 text-right font-medium">ราคา</th>
                  <th className="px-4 py-3 text-right font-medium">สต็อก</th>
                  <th className="px-4 py-3 font-medium">สถานะ</th>
                  <th className="px-4 py-3" />
                </tr>
              </thead>
              <tbody>
                {data.data.map((p) => (
                  <tr key={p.id} className="border-t border-slate-200 dark:border-brand-800">
                    <td className="px-4 py-3 font-mono text-xs">{p.sku}</td>
                    <td className="px-4 py-3">
                      <p className="flex items-center gap-1.5 font-medium text-slate-900 dark:text-white">
                        {p.is_featured && <Star size={13} className="fill-amber-400 text-amber-400" />}
                        {p.name}
                      </p>
                      <p className="text-xs text-slate-500">{p.name_en}</p>
                    </td>
                    <td className="px-4 py-3 text-slate-500">{p.category?.name ?? '-'}</td>
                    <td className="px-4 py-3 text-right">{formatPrice(p.price)}</td>
                    <td className="px-4 py-3 text-right">{formatNumber(p.stock_qty)}</td>
                    <td className="px-4 py-3">
                      <span
                        className={cn(
                          'rounded-full px-2 py-0.5 text-xs font-semibold',
                          p.is_active ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300' : 'bg-slate-200 text-slate-600',
                        )}
                      >
                        {p.is_active ? 'แสดง' : 'ซ่อน'}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-right">
                      <button className="rounded p-1.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-brand-800" onClick={() => setEditing(p)} aria-label="แก้ไข">
                        <Pencil size={15} />
                      </button>
                      <button className="rounded p-1.5 text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10" onClick={() => remove(p)} aria-label="ลบ">
                        <Trash2 size={15} />
                      </button>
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

      {editing && (
        <ProductForm
          key={editing === 'new' ? 'new' : editing.id}
          product={editing === 'new' ? null : editing}
          onClose={() => setEditing(null)}
          onSaved={() => {
            setEditing(null)
            reload()
          }}
        />
      )}
    </>
  )
}

type SaveState = { error?: string; errors?: Record<string, string> }

function ProductForm({ product, onClose, onSaved }: { product: Product | null; onClose: () => void; onSaved: () => void }) {
  const categories = useCategories()
  const [features, setFeatures] = useState<string[]>(product?.features ?? [])
  const [specs, setSpecs] = useState(product?.specs ?? [])

  const [state, action, pending] = useActionState<SaveState, FormData>(async (_prev, fd) => {
    const payload = {
      sku: fd.get('sku'),
      name: fd.get('name'),
      name_en: fd.get('name_en') || null,
      slug: fd.get('slug') || null,
      category_id: fd.get('category_id') ? Number(fd.get('category_id')) : null,
      summary: fd.get('summary') || null,
      description: fd.get('description') || null,
      image_url: fd.get('image_url') || null,
      image_credit: fd.get('image_credit') || null,
      image_source: fd.get('image_source') || null,
      price: fd.get('price') ? Number(fd.get('price')) : null,
      stock_qty: fd.get('stock_qty') ? Number(fd.get('stock_qty')) : 0,
      is_active: fd.get('is_active') === 'on',
      is_featured: fd.get('is_featured') === 'on',
      features: features.map((f) => f.trim()).filter(Boolean),
      specs: specs.filter((s) => s.label.trim() && s.value.trim()),
    }
    try {
      if (product) await api.put(`/admin/products/${product.id}`, payload)
      else await api.post('/admin/products', payload)
      onSaved()
      return {}
    } catch (err) {
      return { error: errorMessage(err), errors: fieldErrors(err) }
    }
  }, {})

  const err = state.errors ?? {}
  const field = (name: keyof Product, label: string, props: ComponentProps<'input'> = {}) => (
    <div>
      <label className="label" htmlFor={`f-${name}`}>
        {label}
      </label>
      <input id={`f-${name}`} name={name} defaultValue={(product?.[name] as string | number | null) ?? ''} className={cn('input', err[name] && 'border-red-400')} {...props} />
      {err[name] && <p className="mt-1 text-xs text-red-500">{err[name]}</p>}
    </div>
  )

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/40" onClick={onClose}>
      <div className="h-full w-full max-w-2xl overflow-y-auto bg-white shadow-2xl dark:bg-brand-900" onClick={(e) => e.stopPropagation()}>
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-200 bg-white px-6 py-4 dark:border-brand-800 dark:bg-brand-900">
          <h2 className="text-lg font-semibold">{product ? `แก้ไข: ${product.name}` : 'เพิ่มสินค้าใหม่'}</h2>
          <button onClick={onClose} aria-label="ปิด" className="rounded p-1 hover:bg-slate-100 dark:hover:bg-brand-800">
            <X size={20} />
          </button>
        </div>

        <form action={action} className="space-y-4 p-6">
          <div className="grid gap-4 sm:grid-cols-2">
            {field('sku', 'SKU (ItemCode) *', { required: true })}
            <div>
              <label className="label" htmlFor="f-category">หมวดหมู่</label>
              <select id="f-category" name="category_id" defaultValue={product?.category?.id ?? ''} className="input">
                <option value="">- ไม่ระบุ -</option>
                {categories.map((root) => (
                  <optgroup key={root.id} label={root.name}>
                    {root.children?.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </optgroup>
                ))}
              </select>
            </div>
            {field('name', 'ชื่อสินค้า (ไทย) *', { required: true })}
            {field('name_en', 'ชื่อสินค้า (อังกฤษ)')}
            {field('slug', 'Slug (เว้นว่าง = สร้างอัตโนมัติ)')}
            {field('image_url', 'รูปภาพ (URL หรือ /images/...)', { placeholder: 'https://... หรือ /images/products/x.jpg' })}
            {field('price', 'ราคา (บาท) เว้นว่าง = สอบถามราคา', { type: 'number', min: 0, step: '0.01' })}
            {field('stock_qty', 'สต็อก', { type: 'number', min: 0, step: '0.001' })}
            {field('image_credit', 'เครดิตรูป (ผู้ถ่าย / ไลเซนส์)')}
            {field('image_source', 'ลิงก์ที่มาของรูป', { type: 'url' })}
          </div>

          {field('summary', 'คำอธิบายสั้น')}
          <div>
            <label className="label" htmlFor="f-description">รายละเอียด (เว้นบรรทัดว่าง = ขึ้นย่อหน้าใหม่)</label>
            <textarea id="f-description" name="description" rows={5} defaultValue={product?.description ?? ''} className="input" />
          </div>

          <ListEditor
            label="จุดเด่น (features)"
            items={features}
            onChange={setFeatures}
            render={(f, set) => <input className="input" value={f} onChange={(e) => set(e.target.value)} placeholder="เช่น ทนสารเคมี" />}
            empty=""
          />
          <ListEditor
            label="ข้อมูลจำเพาะ (specs)"
            items={specs}
            onChange={setSpecs}
            render={(s, set) => (
              <div className="grid flex-1 grid-cols-2 gap-2">
                <input className="input" value={s.label} onChange={(e) => set({ ...s, label: e.target.value })} placeholder="หัวข้อ" />
                <input className="input" value={s.value} onChange={(e) => set({ ...s, value: e.target.value })} placeholder="ค่า" />
              </div>
            )}
            empty={{ label: '', value: '' }}
          />

          <div className="flex gap-6">
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" name="is_active" defaultChecked={product?.is_active ?? true} className="h-4 w-4 accent-amber-500" /> แสดงบนเว็บ
            </label>
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" name="is_featured" defaultChecked={product?.is_featured ?? false} className="h-4 w-4 accent-amber-500" /> สินค้าแนะนำ
            </label>
          </div>

          {state.error && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700 dark:bg-red-500/10 dark:text-red-300">{state.error}</p>}

          <div className="flex justify-end gap-2 border-t border-slate-200 pt-4 dark:border-brand-800">
            <button type="button" className="btn-outline" onClick={onClose}>
              ยกเลิก
            </button>
            <button className="btn-dark" disabled={pending}>
              {pending ? 'กำลังบันทึก...' : 'บันทึก'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

/** แก้ไข array แบบเพิ่ม/ลบแถว (generic ใช้ได้ทั้ง string และ object) */
function ListEditor<T>({
  label,
  items,
  onChange,
  render,
  empty,
}: {
  label: string
  items: T[]
  onChange: (items: T[]) => void
  render: (item: T, set: (v: T) => void) => ReactNode
  empty: T
}) {
  return (
    <div>
      <p className="label">{label}</p>
      <div className="space-y-2">
        {items.map((item, i) => (
          <div key={i} className="flex items-center gap-2">
            {render(item, (v) => onChange(items.map((x, j) => (j === i ? v : x))))}
            <button type="button" onClick={() => onChange(items.filter((_, j) => j !== i))} className="rounded p-2 text-slate-400 hover:text-red-500" aria-label="ลบแถว">
              <X size={16} />
            </button>
          </div>
        ))}
      </div>
      <button type="button" onClick={() => onChange([...items, empty])} className="mt-2 text-sm font-medium text-brand-700 hover:underline dark:text-amber-400">
        + เพิ่มแถว
      </button>
    </div>
  )
}
