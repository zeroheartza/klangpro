import { CalendarClock, GraduationCap, Headphones, PackageCheck, Wrench, Hammer } from 'lucide-react'
import { Link } from 'react-router'
import { PageHeader } from '../components/PageHeader'
import { site } from '../lib/site'

const services = [
  { icon: Hammer, title: 'ติดตั้งโดยทีมงาน', text: 'ติดตั้งชั้นวาง ประตู และอุปกรณ์ขึ้นลงสินค้าโดยช่างของบริษัท พร้อมตรวจรับงาน' },
  { icon: CalendarClock, title: 'ตรวจเช็กตามรอบ (PM)', text: 'สัญญาบำรุงรักษาเชิงป้องกัน ลดเวลาหยุดงานจากเครื่องเสีย' },
  { icon: Wrench, title: 'ซ่อมฉุกเฉิน 24 ชม.', text: `แจ้งซ่อมได้ตลอดเวลาที่ ${site.hotline.join(' / ')}` },
  { icon: PackageCheck, title: 'อะไหล่แท้', text: 'สต็อกอะไหล่สำหรับสินค้าที่จัดจำหน่าย จัดส่งเร็ว' },
  { icon: GraduationCap, title: 'อบรมการใช้งาน', text: 'อบรมพนักงานใช้อุปกรณ์อย่างปลอดภัย พร้อมเอกสารประกอบ' },
  { icon: Headphones, title: 'ที่ปรึกษาคลังสินค้า', text: 'สำรวจหน้างาน ออกแบบ layout และคำนวณพื้นที่จัดเก็บ' },
]

export default function Service() {
  return (
    <>
      <PageHeader
        title="บริการหลังการขาย"
        subtitle="บริการที่มากกว่าการขาย ดูแลต่อเนื่องตลอดอายุการใช้งาน"
        crumbs={[{ label: 'บริการหลังการขาย' }]}
      />
      <section className="container-page grid gap-6 py-16 sm:grid-cols-2 lg:grid-cols-3">
        {services.map(({ icon: Icon, title, text }) => (
          <div key={title} className="card p-6">
            <Icon size={28} className="text-amber-500" />
            <h2 className="mt-4 text-lg font-semibold text-slate-900 dark:text-white">{title}</h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">{text}</p>
          </div>
        ))}
      </section>
      <section className="container-page pb-16">
        <div className="flex flex-col items-center gap-4 rounded-3xl bg-brand-900 px-6 py-12 text-center text-white">
          <h2 className="text-2xl font-bold">อุปกรณ์มีปัญหา? แจ้งซ่อมได้ทันที</h2>
          <p className="text-brand-200">Hotline 24 ชั่วโมง {site.hotline.join(' / ')}</p>
          <Link to="/contact" className="btn-primary">
            แจ้งผ่านฟอร์ม
          </Link>
        </div>
      </section>
    </>
  )
}
