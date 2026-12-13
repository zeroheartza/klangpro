import { Clock, Mail, MapPin, MessageCircle, Phone, Send } from 'lucide-react'
import { useActionState } from 'react'
import { Link } from 'react-router'
import { api, errorMessage } from '../../lib/api'
import { site } from '../../lib/site'
import { Logo } from './Logo'

type NewsletterState = { ok: boolean; message: string } | null

// React 19 Action: ฟอร์มส่งค่าผ่าน FormData, useActionState จัดการ pending + ผลลัพธ์ให้
async function subscribe(_prev: NewsletterState, formData: FormData): Promise<NewsletterState> {
  try {
    const { data } = await api.post<{ message: string }>('/subscribers', { email: formData.get('email') })
    return { ok: true, message: data.message }
  } catch (err) {
    return { ok: false, message: errorMessage(err) }
  }
}

export function Footer() {
  const [state, action, pending] = useActionState(subscribe, null)

  return (
    <footer className="bg-brand-950 text-brand-200">
      <div className="container-page grid gap-10 py-14 md:grid-cols-2 lg:grid-cols-4">
        <div>
          <Logo light />
          <p className="mt-4 text-sm leading-relaxed text-brand-300">
            ผู้จัดจำหน่ายบรรจุภัณฑ์ อุปกรณ์ขนย้าย และระบบคลังสินค้า ดูแลตั้งแต่สายการผลิต การขนส่ง จนถึงคลังสินค้าของลูกค้า
          </p>
        </div>

        <div>
          <h3 className="font-semibold text-white">ติดต่อเรา</h3>
          <ul className="mt-4 space-y-3 text-sm">
            <li className="flex gap-2.5">
              <MapPin size={16} className="mt-0.5 shrink-0 text-amber-400" /> {site.address}
            </li>
            <li className="flex gap-2.5">
              <Phone size={16} className="mt-0.5 shrink-0 text-amber-400" /> {site.phone}
            </li>
            <li className="flex gap-2.5">
              <Mail size={16} className="mt-0.5 shrink-0 text-amber-400" /> {site.email}
            </li>
            <li className="flex gap-2.5">
              <MessageCircle size={16} className="mt-0.5 shrink-0 text-amber-400" /> LINE {site.line}
            </li>
            <li className="flex gap-2.5">
              <Clock size={16} className="mt-0.5 shrink-0 text-amber-400" /> {site.hours}
            </li>
          </ul>
        </div>

        <div>
          <h3 className="font-semibold text-white">เมนู</h3>
          <ul className="mt-4 grid grid-cols-2 gap-2 text-sm lg:grid-cols-1">
            {[
              ['/products', 'สินค้าทั้งหมด'],
              ['/service', 'บริการหลังการขาย'],
              ['/about', 'เกี่ยวกับเรา'],
              ['/blog', 'บทความ'],
              ['/contact', 'ติดต่อเรา'],
              ['/privacy', 'นโยบายความเป็นส่วนตัว'],
            ].map(([to, label]) => (
              <li key={to}>
                <Link to={to} className="hover:text-white">
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="font-semibold text-white">รับข่าวสารและโปรโมชั่น</h3>
          <p className="mt-4 text-sm text-brand-300">สมัครเพื่อรับบทความและโปรโมชั่นใหม่ทางอีเมล</p>
          <form action={action} className="mt-4 flex gap-2">
            <input
              type="email"
              name="email"
              required
              placeholder="อีเมลของคุณ"
              aria-label="อีเมล"
              className="w-full rounded-lg border border-brand-700 bg-brand-900 px-3 py-2 text-sm text-white placeholder:text-brand-400 focus:border-amber-400 focus:outline-none"
            />
            <button className="btn-primary px-3" disabled={pending} aria-label="สมัคร">
              <Send size={16} />
            </button>
          </form>
          {state && (
            <p className={`mt-2 text-xs ${state.ok ? 'text-emerald-400' : 'text-red-400'}`} role="status">
              {state.message}
            </p>
          )}
        </div>
      </div>

      <div className="border-t border-brand-800">
        <div className="container-page flex flex-col gap-2 py-5 text-xs text-brand-400 sm:flex-row sm:justify-between">
          <p>
            © {new Date().getFullYear()} {site.legalName} สงวนลิขสิทธิ์
          </p>
          <p>React 19 · TypeScript · Tailwind CSS · Laravel 12</p>
        </div>
      </div>
    </footer>
  )
}
