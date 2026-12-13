import { Link } from 'react-router'
import { PageHeader } from '../components/PageHeader'
import { site } from '../lib/site'

export function Privacy() {
  return (
    <>
      <PageHeader title="นโยบายความเป็นส่วนตัว" crumbs={[{ label: 'นโยบายความเป็นส่วนตัว' }]} />
      <div className="container-page max-w-3xl space-y-4 py-14 leading-relaxed text-slate-700 dark:text-slate-300">
        <p>
          {site.legalName} เก็บข้อมูลที่คุณกรอกในฟอร์มติดต่อ (ชื่อ อีเมล เบอร์โทร รายละเอียด) เพื่อใช้ติดต่อกลับและจัดทำใบเสนอราคาเท่านั้น
        </p>
        <p>เราไม่ขายหรือเปิดเผยข้อมูลให้บุคคลภายนอก เว้นแต่กฎหมายกำหนด คุณขอลบข้อมูลได้ทางอีเมล {site.email}</p>
        <p className="text-sm text-slate-500">(ข้อความตัวอย่างสำหรับโปรเจกต์สาธิต)</p>
      </div>
    </>
  )
}

export function NotFound() {
  return (
    <div className="container-page flex flex-col items-center gap-4 py-28 text-center">
      <p className="text-7xl font-bold text-amber-500">404</p>
      <h1 className="text-2xl font-bold">ไม่พบหน้าที่คุณต้องการ</h1>
      <Link to="/" className="btn-dark">
        กลับหน้าแรก
      </Link>
    </div>
  )
}
