import { Link } from 'react-router'
import { PageHeader } from '../components/PageHeader'
import { SectionHeading } from '../components/SectionHeading'
import { site, yearsOfExperience } from '../lib/site'

const timeline = [
  { year: site.founded, text: 'ก่อตั้งบริษัท เริ่มจากจัดจำหน่ายบรรจุภัณฑ์สำหรับงานส่งออก' },
  { year: site.founded + 4, text: 'ขยายไลน์อุปกรณ์ขนย้ายวัสดุ และเปิดศูนย์บริการซ่อมบำรุง' },
  { year: site.founded + 9, text: 'เริ่มรับออกแบบและติดตั้งระบบคลังสินค้าครบวงจร' },
  { year: site.founded + 15, text: 'เปิดคลังสินค้าแห่งที่สอง และแผนกสินค้าเพื่องานบริการ' },
  { year: new Date().getFullYear(), text: 'เชื่อมระบบขายออนไลน์กับ ERP ให้ลูกค้าดูสต็อกและสถานะคำสั่งซื้อได้รวดเร็ว' },
]

export default function About() {
  return (
    <>
      <PageHeader title="เกี่ยวกับเรา" subtitle={site.tagline} crumbs={[{ label: 'เกี่ยวกับเรา' }]} />

      <section className="container-page grid gap-12 py-16 lg:grid-cols-2">
        <SectionHeading eyebrow="Our story" title={`${yearsOfExperience()} ปีบนเส้นทางโลจิสติกส์`}>
          {site.name} ({site.nameTh}) เป็นผู้จัดจำหน่ายและให้บริการโซลูชันด้านบรรจุภัณฑ์ อุปกรณ์ขนย้าย
          และระบบคลังสินค้า เราดูแลลูกค้าตั้งแต่สายการผลิต การขนส่ง จนถึงการจัดเก็บ ด้วยทีมที่ปรึกษา ทีมติดตั้ง
          และทีมบริการหลังการขายของเราเอง
        </SectionHeading>

        <ol className="relative space-y-6 border-l-2 border-amber-400 pl-6">
          {timeline.map((t) => (
            <li key={t.year} className="relative">
              <span className="absolute -left-[33px] top-1 h-4 w-4 rounded-full border-4 border-white bg-amber-500 dark:border-brand-950" />
              <p className="text-sm font-bold text-amber-600 dark:text-amber-400">{t.year}</p>
              <p className="text-slate-700 dark:text-slate-300">{t.text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="bg-slate-50 py-16 dark:bg-brand-900/40">
        <div className="container-page grid gap-6 md:grid-cols-3">
          {[
            ['วิสัยทัศน์', 'เป็นพันธมิตรด้านโลจิสติกส์ที่ลูกค้าไว้วางใจที่สุด'],
            ['พันธกิจ', 'ส่งมอบสินค้าและบริการที่ช่วยให้ลูกค้าทำงานได้ปลอดภัย รวดเร็ว และคุ้มค่า'],
            ['ค่านิยม', 'ซื่อตรง รับผิดชอบ และใส่ใจบริการหลังการขาย'],
          ].map(([title, text]) => (
            <div key={title} className="card p-6">
              <h3 className="text-lg font-semibold text-slate-900 dark:text-white">{title}</h3>
              <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">{text}</p>
            </div>
          ))}
        </div>
        <p className="mt-10 text-center">
          <Link to="/contact" className="btn-primary">
            คุยกับทีมงานของเรา
          </Link>
        </p>
      </section>
    </>
  )
}
