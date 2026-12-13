import { Building2, CheckCircle2, Send, User } from 'lucide-react'
import { useActionState, useState } from 'react'
import { api, errorMessage, fieldErrors } from '../lib/api'
import { cn } from '../lib/format'

type FormState = {
  status: 'idle' | 'success' | 'error'
  message?: string
  errors?: Record<string, string>
  values?: Record<string, string>
}

/**
 * ฟอร์มติดต่อ / ขอใบเสนอราคา: แยกแท็บนิติบุคคลกับบุคคลธรรมดา
 * ใช้ React 19 useActionState: ไม่ต้องเขียน state ของ loading/error เอง
 */
export function InquiryForm({ productId, productName }: { productId?: number; productName?: string }) {
  const [type, setType] = useState<'company' | 'individual'>('company')

  const [state, formAction, pending] = useActionState<FormState, FormData>(async (_prev, formData) => {
    const values = Object.fromEntries(formData.entries()) as Record<string, string>
    try {
      const { data } = await api.post<{ message: string }>('/inquiries', {
        ...values,
        product_id: productId ?? null,
      })
      return { status: 'success', message: data.message }
    } catch (err) {
      // คืนค่าที่กรอกไว้ด้วย เพราะ React 19 reset ฟอร์มหลัง action จบ
      return { status: 'error', message: errorMessage(err), errors: fieldErrors(err), values }
    }
  }, { status: 'idle' })

  if (state.status === 'success') {
    return (
      <div className="flex flex-col items-center gap-3 rounded-2xl bg-emerald-50 px-6 py-12 text-center text-emerald-800 dark:bg-emerald-500/10 dark:text-emerald-300">
        <CheckCircle2 size={40} />
        <p className="text-lg font-semibold">ส่งข้อความเรียบร้อย</p>
        <p className="text-sm">{state.message}</p>
      </div>
    )
  }

  const err = state.errors ?? {}
  const v = state.values ?? {}

  return (
    <form action={formAction} className="space-y-4" noValidate>
      <input type="hidden" name="type" value={type} />

      <div className="grid grid-cols-2 gap-2 rounded-xl bg-slate-100 p-1 dark:bg-brand-950" role="tablist">
        {(
          [
            ['company', 'นิติบุคคล', Building2],
            ['individual', 'บุคคลธรรมดา', User],
          ] as const
        ).map(([value, label, Icon]) => (
          <button
            key={value}
            type="button"
            role="tab"
            aria-selected={type === value}
            onClick={() => setType(value)}
            className={cn(
              'flex items-center justify-center gap-2 rounded-lg py-2 text-sm font-medium transition',
              type === value ? 'bg-white text-brand-900 shadow-sm dark:bg-brand-800 dark:text-white' : 'text-slate-500',
            )}
          >
            <Icon size={16} /> {label}
          </button>
        ))}
      </div>

      {productName && (
        <p className="rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-800 dark:bg-amber-500/10 dark:text-amber-300">
          สอบถามสินค้า: <strong>{productName}</strong>
        </p>
      )}

      {type === 'company' && (
        <Field label="ชื่อบริษัท" name="company_name" error={err.company_name} defaultValue={v.company_name} required />
      )}
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="ชื่อ-นามสกุล" name="name" error={err.name} defaultValue={v.name} required />
        <Field label="เบอร์โทร" name="phone" type="tel" error={err.phone} defaultValue={v.phone} />
      </div>
      <Field label="อีเมล" name="email" type="email" error={err.email} defaultValue={v.email} required />
      <div>
        <label className="label" htmlFor="message">
          รายละเอียด <span className="text-red-500">*</span>
        </label>
        <textarea
          id="message"
          name="message"
          rows={4}
          defaultValue={v.message ?? (productName ? `สนใจสินค้า ${productName} ต้องการใบเสนอราคา` : '')}
          className={cn('input', err.message && 'border-red-400')}
          placeholder="ระบุสินค้า จำนวน หรือรายละเอียดหน้างาน"
        />
        {err.message && <p className="mt-1 text-xs text-red-500">{err.message}</p>}
      </div>

      {state.status === 'error' && !Object.keys(err).length && (
        <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700 dark:bg-red-500/10 dark:text-red-300">{state.message}</p>
      )}

      <button className="btn-primary w-full py-3" disabled={pending}>
        <Send size={16} /> {pending ? 'กำลังส่ง...' : 'ส่งข้อความ'}
      </button>
    </form>
  )
}

function Field({
  label,
  name,
  type = 'text',
  error,
  required,
  defaultValue,
}: {
  label: string
  name: string
  type?: string
  error?: string
  required?: boolean
  defaultValue?: string
}) {
  return (
    <div>
      <label className="label" htmlFor={name}>
        {label} {required && <span className="text-red-500">*</span>}
      </label>
      <input
        id={name}
        name={name}
        type={type}
        defaultValue={defaultValue}
        aria-invalid={!!error}
        className={cn('input', error && 'border-red-400')}
      />
      {error && <p className="mt-1 text-xs text-red-500">{error}</p>}
    </div>
  )
}
