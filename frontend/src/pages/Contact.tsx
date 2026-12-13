import { Clock, Headphones, Mail, MapPin, MessageCircle, Phone, Warehouse } from 'lucide-react'
import type { ReactNode } from 'react'
import { InquiryForm } from '../components/InquiryForm'
import { PageHeader } from '../components/PageHeader'
import { site } from '../lib/site'

export default function Contact() {
  return (
    <>
      <PageHeader
        title="ติดต่อเรา"
        subtitle={`มีคำถามหรือต้องการใบเสนอราคา ส่งข้อความมาที่ ${site.email} หรือกรอกฟอร์มด้านล่าง`}
        crumbs={[{ label: 'ติดต่อเรา' }]}
      />

      <div className="container-page grid gap-10 py-14 lg:grid-cols-[1fr_1.1fr]">
        <div className="space-y-4">
          <InfoCard icon={MapPin} title="สำนักงานใหญ่">
            {site.address}
          </InfoCard>
          <InfoCard icon={Mail} title="อีเมล">
            <a href={`mailto:${site.email}`} className="hover:underline">
              {site.email}
            </a>
            <p className="text-xs text-slate-500">ตอบกลับภายใน 1 วันทำการ</p>
          </InfoCard>
          <InfoCard icon={Phone} title="โทรศัพท์">
            สำนักงาน {site.phone}
            <p className="flex items-center gap-1.5 text-xs text-slate-500">
              <Clock size={12} /> {site.hours}
            </p>
          </InfoCard>
          <InfoCard icon={Headphones} title="แจ้งซ่อม 24 ชั่วโมง">
            {site.hotline.join(' / ')}
          </InfoCard>
          <InfoCard icon={MessageCircle} title="LINE Official">
            {site.line}
          </InfoCard>
          {site.warehouses.map((w) => (
            <InfoCard key={w.name} icon={Warehouse} title={w.name}>
              {w.address}
            </InfoCard>
          ))}
        </div>

        <div className="card p-6 sm:p-8 lg:sticky lg:top-28 lg:self-start">
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white">ส่งข้อความถึงเรา</h2>
          <p className="mb-6 mt-1 text-sm text-slate-500">กรอกข้อมูลให้ครบ ทีมงานจะติดต่อกลับโดยเร็ว</p>
          <InquiryForm />
        </div>
      </div>
    </>
  )
}

function InfoCard({ icon: Icon, title, children }: { icon: typeof Mail; title: string; children: ReactNode }) {
  return (
    <div className="card flex gap-4 p-5">
      <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-400">
        <Icon size={20} />
      </span>
      <div className="text-sm text-slate-700 dark:text-slate-300">
        <p className="font-semibold text-slate-900 dark:text-white">{title}</p>
        <div className="mt-0.5 space-y-0.5">{children}</div>
      </div>
    </div>
  )
}
