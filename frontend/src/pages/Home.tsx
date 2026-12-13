import {
  ArrowRight,
  BadgeCheck,
  CalendarCheck,
  ClipboardList,
  Clock,
  Headphones,
  MessageCircle,
  Phone,
  ShieldCheck,
  Truck,
  Users,
  Wrench,
} from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link } from 'react-router'
import { CategoryIcon } from '../components/CategoryIcon'
import { ProductCard } from '../components/ProductCard'
import { SectionHeading } from '../components/SectionHeading'
import { ErrorBox, Spinner } from '../components/States'
import { useApi } from '../hooks/useApi'
import { useCategories } from '../hooks/useCategories'
import { cn, formatDate } from '../lib/format'
import { site, yearsOfExperience } from '../lib/site'
import type { Article, Paginated, Product } from '../lib/types'

export default function Home() {
  return (
    <>
      <Hero />
      <TrustStrip />
      <AboutTeaser />
      <Categories />
      <FeaturedProducts />
      <WhyUs />
      <Process />
      <Support />
      <News />
    </>
  )
}

function Hero() {
  return (
    <section className="relative overflow-hidden bg-brand-950 text-white">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(245,158,11,.18),transparent_55%)]" />
      <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,.035)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,.035)_1px,transparent_1px)] [background-size:48px_48px]" />

      <div className="container-page relative grid items-center gap-12 py-20 lg:grid-cols-[1.1fr_1fr] lg:py-28">
        <div>
          <p className="inline-flex items-center gap-2 rounded-full border border-amber-400/30 bg-amber-400/10 px-3 py-1 text-xs font-medium text-amber-300">
            <Truck size={14} /> Logistics &amp; Warehouse Solutions
          </p>
          <h1 className="mt-6 text-4xl font-bold leading-tight sm:text-5xl lg:text-6xl">
            ยก ย้าย จัดเก็บ <span className="text-amber-400">ครบจบ</span>
            <br />
            ในที่เดียว
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-brand-200">
            โซลูชันด้านโลจิสติกส์และคลังสินค้า ตั้งแต่สายการผลิต การขนส่ง จนถึงมือลูกค้า
            พร้อมทีมงานที่ดูแลต่อหลังการขาย
          </p>
          <ul className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-sm text-brand-100">
            {['บริการเหนือการขาย', 'ทีมงานมืออาชีพ', 'สินค้ามาตรฐานสากล'].map((t) => (
              <li key={t} className="flex items-center gap-2">
                <BadgeCheck size={16} className="text-amber-400" /> {t}
              </li>
            ))}
          </ul>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link to="/products" className="btn-primary px-6 py-3 text-base">
              ดูสินค้าทั้งหมด <ArrowRight size={18} />
            </Link>
            <Link to="/contact" className="btn border border-white/20 px-6 py-3 text-base text-white hover:bg-white/10">
              ติดต่อฝ่ายขาย
            </Link>
          </div>
        </div>

        <HeroVisual />
      </div>
    </section>
  )
}

/** ภาพประกอบ hero: ชั้นวางพาเลทวาดด้วย SVG + การ์ดตัวเลข */
function HeroVisual() {
  const boxes = [
    [0, 0], [1, 0], [2, 0], [0, 1], [2, 1], [1, 2], [2, 2], [0, 2],
  ]
  return (
    <div className="relative mx-auto w-full max-w-md">
      <svg viewBox="0 0 320 300" className="w-full drop-shadow-2xl" aria-hidden>
        {/* เสาและคานชั้นวาง */}
        {[20, 300].map((x) => (
          <rect key={x} x={x - 6} y="10" width="12" height="280" rx="2" fill="#3f71a8" />
        ))}
        {[90, 180, 270].map((y) => (
          <rect key={y} x="14" y={y} width="292" height="10" rx="2" fill="#f59e0b" />
        ))}
        {/* กล่องสินค้าบนพาเลท */}
        {boxes.map(([col, row]) => {
          const x = 36 + col * 90
          const y = 20 + row * 90
          return (
            <g key={`${col}-${row}`}>
              <rect x={x} y={y + 56} width="76" height="10" fill="#8ec3ff" opacity=".35" />
              <rect x={x + 4} y={y + 8} width="68" height="48" rx="3" fill="#c8a165" />
              <rect x={x + 4} y={y + 8} width="68" height="10" rx="3" fill="#b38b52" />
              <rect x={x + 33} y={y + 8} width="10" height="48" fill="#e6cfa3" opacity=".7" />
            </g>
          )
        })}
      </svg>
      <div className="absolute -bottom-6 -left-4 rounded-2xl border border-white/10 bg-brand-900/90 px-5 py-4 backdrop-blur sm:-left-10">
        <p className="text-3xl font-bold text-amber-400">{yearsOfExperience()}+</p>
        <p className="text-xs text-brand-200">ปีแห่งประสบการณ์</p>
      </div>
      <div className="absolute -right-2 -top-4 flex items-center gap-2 rounded-2xl border border-white/10 bg-brand-900/90 px-4 py-3 backdrop-blur">
        <Headphones size={18} className="text-amber-400" />
        <span className="text-xs text-brand-100">บริการ 24 ชม.</span>
      </div>
    </div>
  )
}

function TrustStrip() {
  // แบรนด์สมมติ: วิ่งวนแบบ marquee
  const brands = ['NORDPACK', 'LIFTMAX', 'RACKLINE', 'DRYSHIELD', 'DOCKPRO', 'SAFEZONE', 'CLEANWAY', 'PALLETCO']
  return (
    <section className="border-b border-slate-200 bg-slate-50 py-6 dark:border-brand-800 dark:bg-brand-900/40">
      <div className="container-page flex items-center gap-8">
        <p className="shrink-0 text-sm font-semibold text-slate-500">แบรนด์ที่เราจัดจำหน่าย</p>
        <div className="relative overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_10%,black_90%,transparent)]">
          <div className="flex w-max animate-marquee gap-12 hover:[animation-play-state:paused]">
            {[...brands, ...brands].map((b, i) => (
              <span key={i} className="text-lg font-bold tracking-widest text-slate-400 dark:text-brand-400">
                {b}
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}

function AboutTeaser() {
  const stats = [
    { value: `${yearsOfExperience()}+`, label: 'ปีประสบการณ์' },
    { value: '2,000+', label: 'ลูกค้าองค์กร' },
    { value: '24/7', label: 'Hotline ซ่อมบำรุง' },
    { value: '2', label: 'คลังสินค้าสำรองของ' },
  ]
  return (
    <section className="container-page grid gap-12 py-20 lg:grid-cols-2 lg:items-center">
      <div>
        <SectionHeading eyebrow="About us" title={`รู้จักกับ ${site.name}`}>
          ผู้นำด้านโซลูชันโลจิสติกส์และคลังสินค้า ตั้งแต่ต้นทางจนถึงปลายทาง ก่อตั้งในปี {site.founded}
          เริ่มจากบรรจุภัณฑ์สำหรับส่งออก แล้วขยายสู่อุปกรณ์ขนย้ายและระบบคลังสินค้าครบวงจร
        </SectionHeading>
        <Link to="/about" className="mt-6 inline-flex items-center gap-1.5 font-semibold text-brand-700 hover:gap-2.5 dark:text-amber-400">
          อ่านเพิ่มเติม <ArrowRight size={16} />
        </Link>
      </div>
      <div className="grid grid-cols-2 gap-4">
        {stats.map((s) => (
          <div key={s.label} className="card p-6">
            <p className="text-4xl font-bold text-brand-900 dark:text-white">{s.value}</p>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{s.label}</p>
          </div>
        ))}
      </div>
    </section>
  )
}

function Categories() {
  const categories = useCategories()
  return (
    <section className="bg-slate-50 py-20 dark:bg-brand-900/40">
      <div className="container-page">
        <SectionHeading eyebrow="Our products" title="หมวดหมู่สินค้า" center>
          ครอบคลุมทุกขั้นตอนของห่วงโซ่อุปทาน ตั้งแต่บรรจุ ขนย้าย จัดเก็บ ไปจนถึงงานบริการ
        </SectionHeading>
        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {categories.map((c) => (
            <Link
              key={c.id}
              to={`/products?category=${c.slug}`}
              className="group card flex flex-col p-6 transition hover:-translate-y-1 hover:border-amber-400 hover:shadow-lg"
            >
              <span className="grid h-12 w-12 place-items-center rounded-xl bg-brand-900 text-amber-400 transition group-hover:bg-amber-500 group-hover:text-brand-950">
                <CategoryIcon name={c.icon} size={24} />
              </span>
              <h3 className="mt-5 text-lg font-semibold text-slate-900 dark:text-white">{c.name}</h3>
              <p className="mt-2 flex-1 text-sm leading-relaxed text-slate-600 dark:text-slate-400">{c.description}</p>
              <span className="mt-4 text-xs text-slate-400">{c.children?.map((s) => s.name).join(' · ')}</span>
            </Link>
          ))}
        </div>
        <div className="mt-10 text-center">
          <Link to="/contact" className="btn-dark">
            สอบถามเพิ่มเติม
          </Link>
        </div>
      </div>
    </section>
  )
}

function FeaturedProducts() {
  const categories = useCategories()
  const [tab, setTab] = useState('all')
  const { data, loading, error, reload } = useApi<Paginated<Product>>('/products', { featured: 1, per_page: 24 })

  const products = useMemo(() => {
    const all = data?.data ?? []
    if (tab === 'all') return all
    return all.filter((p) => (p.category?.parent?.slug ?? p.category?.slug) === tab)
  }, [data, tab])

  const tabs = [{ slug: 'all', name: 'ทั้งหมด' }, ...categories.map((c) => ({ slug: c.slug, name: c.name_en ?? c.name }))]

  return (
    <section className="container-page py-20">
      <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
        <SectionHeading eyebrow="Featured" title="สินค้าแนะนำ" />
        <div className="flex flex-wrap gap-2" role="tablist">
          {tabs.map((t) => (
            <button
              key={t.slug}
              role="tab"
              aria-selected={tab === t.slug}
              onClick={() => setTab(t.slug)}
              className={cn(
                'rounded-full border px-4 py-1.5 text-sm transition',
                tab === t.slug
                  ? 'border-brand-900 bg-brand-900 text-white dark:border-amber-500 dark:bg-amber-500 dark:text-brand-950'
                  : 'border-slate-200 text-slate-600 hover:border-brand-400 dark:border-brand-700 dark:text-slate-300',
              )}
            >
              {t.name}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-10">
        {loading && <Spinner />}
        {error && <ErrorBox message={error} onRetry={reload} />}
        {!loading && !error && (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {products.slice(0, 8).map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        )}
      </div>

      <div className="mt-10 text-center">
        <Link to={tab === 'all' ? '/products' : `/products?category=${tab}`} className="btn-outline">
          ดูสินค้าทั้งหมด <ArrowRight size={16} />
        </Link>
      </div>
    </section>
  )
}

function WhyUs() {
  const points = [
    { icon: Users, title: 'ทีมบริการมืออาชีพ', text: 'ช่างและวิศวกรที่ผ่านการอบรมจากผู้ผลิต พร้อมออกหน้างานทั่วประเทศ' },
    { icon: Headphones, title: 'บริการเหนือการขาย', text: `Hotline ซ่อมบำรุงตลอด 24 ชั่วโมง โทร ${site.hotline.join(' / ')}` },
    { icon: ShieldCheck, title: 'มาตรฐานสากล', text: 'สินค้าผ่านการรับรองคุณภาพ พร้อมอะไหล่และการรับประกัน' },
  ]
  return (
    <section className="bg-brand-900 py-20 text-white">
      <div className="container-page grid gap-12 lg:grid-cols-[1fr_1.4fr] lg:items-center">
        <div>
          <p className="eyebrow">Why choose us</p>
          <h2 className="mt-2 text-3xl font-bold sm:text-4xl">ทำไมต้องเลือกเรา?</h2>
          <p className="mt-4 leading-relaxed text-brand-200">
            เราไม่ได้แค่ขายสินค้า แต่ดูแลต่อหลังการขาย ตั้งแต่ติดตั้ง ตรวจเช็กตามรอบ จนถึงซ่อมฉุกเฉิน
          </p>
          <Link to="/service" className="btn-primary mt-8">
            บริการหลังการขาย <ArrowRight size={16} />
          </Link>
        </div>
        <div className="grid gap-4 sm:grid-cols-3">
          {points.map(({ icon: Icon, title, text }) => (
            <div key={title} className="rounded-2xl border border-white/10 bg-white/5 p-6">
              <Icon className="text-amber-400" size={28} />
              <h3 className="mt-4 font-semibold">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-brand-200">{text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

function Process() {
  const steps = [
    { icon: Phone, title: 'รับเรื่อง 24 ชม.', text: 'แจ้งผ่าน hotline หรือ LINE ได้ตลอดเวลา' },
    { icon: ClipboardList, title: 'วางแผนงาน', text: 'สำรวจหน้างานและเสนอแนวทางที่เหมาะสม' },
    { icon: Wrench, title: 'ดำเนินการ', text: 'ทีมช่างลงมือตามแผน มีมาตรฐานความปลอดภัย' },
    { icon: CalendarCheck, title: 'ส่งมอบตรงเวลา', text: 'ส่งมอบงานพร้อมรายงานและการรับประกัน' },
  ]
  return (
    <section className="container-page py-20">
      <SectionHeading eyebrow="How we work" title="รับเรื่องฉับไว ด้วยใจบริการ" center />
      <ol className="relative mt-14 grid gap-8 md:grid-cols-4">
        <div className="absolute left-0 right-0 top-7 hidden h-px bg-slate-200 md:block dark:bg-brand-800" aria-hidden />
        {steps.map(({ icon: Icon, title, text }, i) => (
          <li key={title} className="relative text-center">
            <span className="relative mx-auto grid h-14 w-14 place-items-center rounded-full border-4 border-white bg-amber-500 text-brand-950 shadow dark:border-brand-950">
              <Icon size={22} />
            </span>
            <p className="mt-4 text-xs font-semibold text-amber-600 dark:text-amber-400">ขั้นตอนที่ {i + 1}</p>
            <h3 className="mt-1 font-semibold text-slate-900 dark:text-white">{title}</h3>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{text}</p>
          </li>
        ))}
      </ol>
    </section>
  )
}

function Support() {
  return (
    <section className="container-page pb-20">
      <div className="grid gap-6 overflow-hidden rounded-3xl bg-amber-500 p-8 text-brand-950 sm:p-12 lg:grid-cols-3">
        <div className="lg:col-span-1">
          <h2 className="text-2xl font-bold sm:text-3xl">ต้องการความช่วยเหลือ?</h2>
          <p className="mt-2 text-brand-900/80">ทีมงานพร้อมให้คำปรึกษาฟรี เลือกช่องทางที่สะดวก</p>
        </div>
        <div className="grid gap-4 sm:grid-cols-3 lg:col-span-2">
          <SupportItem icon={Clock} title="สำนักงานและโชว์รูม" lines={[site.hours, `โทร ${site.phone}`]} />
          <SupportItem icon={Headphones} title="แจ้งซ่อม 24 ชั่วโมง" lines={site.hotline} />
          <SupportItem icon={MessageCircle} title="LINE Official" lines={[site.line, 'ตอบกลับภายใน 15 นาที']} />
        </div>
      </div>
    </section>
  )
}

function SupportItem({ icon: Icon, title, lines }: { icon: typeof Clock; title: string; lines: string[] }) {
  return (
    <div className="rounded-2xl bg-white/40 p-5">
      <Icon size={22} />
      <p className="mt-3 font-semibold">{title}</p>
      {lines.map((l) => (
        <p key={l} className="text-sm text-brand-900/80">
          {l}
        </p>
      ))}
    </div>
  )
}

function News() {
  const { data, loading } = useApi<Paginated<Article>>('/articles', { per_page: 3 })
  if (loading || !data?.data.length) return null

  return (
    <section className="bg-slate-50 py-20 dark:bg-brand-900/40">
      <div className="container-page">
        <div className="flex items-end justify-between gap-4">
          <SectionHeading eyebrow="News & Articles" title="ข่าวสารและบทความ" />
          <Link to="/blog" className="hidden shrink-0 items-center gap-1.5 font-semibold text-brand-700 sm:inline-flex dark:text-amber-400">
            ดูทั้งหมด <ArrowRight size={16} />
          </Link>
        </div>
        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {data.data.map((a) => (
            <ArticleCard key={a.id} article={a} />
          ))}
        </div>
      </div>
    </section>
  )
}

export function ArticleCard({ article }: { article: Article }) {
  return (
    <Link to={`/blog/${article.slug}`} className="group card flex flex-col overflow-hidden transition hover:shadow-lg">
      <div className="grid aspect-[16/9] place-items-center bg-linear-to-br from-brand-800 to-brand-950 text-amber-400">
        {article.cover_url ? (
          <img src={article.cover_url} alt="" className="h-full w-full object-cover" loading="lazy" />
        ) : (
          <span className="px-6 text-center text-lg font-semibold text-white/90">{article.title}</span>
        )}
      </div>
      <div className="flex flex-1 flex-col p-5">
        <p className="text-xs text-slate-500">{formatDate(article.published_at)}</p>
        <h3 className="mt-2 font-semibold leading-snug text-slate-900 group-hover:text-brand-700 dark:text-white dark:group-hover:text-amber-400">
          {article.title}
        </h3>
        <p className="mt-2 line-clamp-2 text-sm text-slate-600 dark:text-slate-400">{article.excerpt}</p>
        <p className="mt-auto pt-4 text-xs font-medium text-slate-500">โดย {article.author}</p>
      </div>
    </Link>
  )
}
