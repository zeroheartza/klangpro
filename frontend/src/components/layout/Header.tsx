import { ChevronDown, LayoutDashboard, LogIn, Mail, Menu, Monitor, Moon, Phone, Search, Sun, X } from 'lucide-react'
import { useEffect, useRef, useState, type ComponentProps, type FormEvent } from 'react'
import { Link, NavLink, useLocation, useNavigate } from 'react-router'
import { useAuth } from '../../context/AuthContext'
import { useCategories } from '../../hooks/useCategories'
import type { Category } from '../../lib/types'
import { useTheme, type Theme } from '../../hooks/useTheme'
import { cn } from '../../lib/format'
import { site } from '../../lib/site'
import { CategoryIcon } from '../CategoryIcon'
import { Logo } from './Logo'

const links = [
  { to: '/service', label: 'บริการหลังการขาย' },
  { to: '/about', label: 'เกี่ยวกับเรา' },
  { to: '/blog', label: 'บทความ' },
  { to: '/contact', label: 'ติดต่อเรา' },
]

const themeCycle: Record<Theme, { next: Theme; icon: typeof Sun; label: string }> = {
  light: { next: 'dark', icon: Sun, label: 'สว่าง' },
  dark: { next: 'auto', icon: Moon, label: 'มืด' },
  auto: { next: 'light', icon: Monitor, label: 'อัตโนมัติ' },
}

export function Header() {
  const categories = useCategories()
  const { user } = useAuth()
  const { theme, setTheme } = useTheme()
  const [megaOpen, setMegaOpen] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const location = useLocation()
  const navigate = useNavigate()
  const searchRef = useRef<HTMLInputElement>(null)

  // ปิดเมนูทุกครั้งที่เปลี่ยนหน้า
  useEffect(() => {
    setMegaOpen(false)
    setMobileOpen(false)
    setSearchOpen(false)
  }, [location.pathname, location.search])

  useEffect(() => {
    if (searchOpen) searchRef.current?.focus()
  }, [searchOpen])

  const onSearch = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const q = new FormData(e.currentTarget).get('q')?.toString().trim()
    if (q) navigate(`/products?q=${encodeURIComponent(q)}`)
  }

  const ThemeIcon = themeCycle[theme].icon
  const navCls = ({ isActive }: { isActive: boolean }) =>
    cn(
      'rounded-lg px-3 py-2 text-sm font-medium transition',
      isActive ? 'text-brand-900 dark:text-amber-400' : 'text-slate-600 hover:text-brand-900 dark:text-slate-300 dark:hover:text-white',
    )

  return (
    <header className="sticky top-0 z-40">
      {/* แถบบนสุด: ช่องทางติดต่อ */}
      <div className="hidden bg-brand-950 text-xs text-brand-200 md:block">
        <div className="container-page flex h-9 items-center justify-between">
          <p>{site.tagline}</p>
          <div className="flex items-center gap-5">
            <a href={`tel:${site.hotline[0]}`} className="flex items-center gap-1.5 hover:text-white">
              <Phone size={13} /> Hotline 24 ชม. {site.hotline[0]}
            </a>
            <a href={`mailto:${site.email}`} className="flex items-center gap-1.5 hover:text-white">
              <Mail size={13} /> {site.email}
            </a>
          </div>
        </div>
      </div>

      <div className="border-b border-slate-200 bg-white/90 backdrop-blur dark:border-brand-800 dark:bg-brand-950/90">
        <div className="container-page flex h-16 items-center gap-4">
          <Logo />

          <nav className="ml-6 hidden items-center gap-1 lg:flex" aria-label="เมนูหลัก">
            <NavLink to="/" end className={navCls}>
              หน้าแรก
            </NavLink>
            <div className="relative" onMouseEnter={() => setMegaOpen(true)} onMouseLeave={() => setMegaOpen(false)}>
              <button
                className={cn(navCls({ isActive: location.pathname.startsWith('/products') }), 'flex items-center gap-1')}
                aria-expanded={megaOpen}
                onClick={() => setMegaOpen((o) => !o)}
              >
                สินค้า <ChevronDown size={15} className={cn('transition', megaOpen && 'rotate-180')} />
              </button>
              {megaOpen && <MegaMenu categories={categories} />}
            </div>
            {links.map((l) => (
              <NavLink key={l.to} to={l.to} className={navCls}>
                {l.label}
              </NavLink>
            ))}
          </nav>

          <div className="ml-auto flex items-center gap-1">
            <IconButton label="ค้นหา" onClick={() => setSearchOpen((o) => !o)}>
              <Search size={18} />
            </IconButton>
            <IconButton label={`ธีม: ${themeCycle[theme].label}`} onClick={() => setTheme(themeCycle[theme].next)}>
              <ThemeIcon size={18} />
            </IconButton>
            {user ? (
              <Link to="/admin" className="btn-dark ml-2 hidden px-3.5 py-2 sm:inline-flex">
                <LayoutDashboard size={16} /> หลังบ้าน
              </Link>
            ) : (
              <Link to="/login" className="btn-outline ml-2 hidden px-3.5 py-2 sm:inline-flex">
                <LogIn size={16} /> เข้าสู่ระบบ
              </Link>
            )}
            <Link to="/contact" className="btn-primary ml-1 hidden px-3.5 py-2 md:inline-flex">
              ขอใบเสนอราคา
            </Link>
            <IconButton label="เมนู" className="lg:hidden" onClick={() => setMobileOpen((o) => !o)}>
              {mobileOpen ? <X size={20} /> : <Menu size={20} />}
            </IconButton>
          </div>
        </div>

        {searchOpen && (
          <div className="border-t border-slate-200 dark:border-brand-800">
            <form onSubmit={onSearch} className="container-page flex gap-2 py-3" role="search">
              <input ref={searchRef} name="q" className="input" placeholder="ค้นหาสินค้า ชื่อ หรือรหัสสินค้า (SKU)" />
              <button className="btn-dark">ค้นหา</button>
            </form>
          </div>
        )}
      </div>

      {mobileOpen && (
        <div className="max-h-[calc(100vh-4rem)] overflow-y-auto border-b border-slate-200 bg-white lg:hidden dark:border-brand-800 dark:bg-brand-950">
          <nav className="container-page flex flex-col gap-1 py-4" aria-label="เมนูมือถือ">
            <NavLink to="/" end className={navCls}>
              หน้าแรก
            </NavLink>
            <NavLink to="/products" className={navCls}>
              สินค้าทั้งหมด
            </NavLink>
            {categories.map((c) => (
              <Link key={c.id} to={`/products?category=${c.slug}`} className="flex items-center gap-2 py-2 pl-6 text-sm text-slate-500 dark:text-slate-400">
                <CategoryIcon name={c.icon} size={15} /> {c.name}
              </Link>
            ))}
            {links.map((l) => (
              <NavLink key={l.to} to={l.to} className={navCls}>
                {l.label}
              </NavLink>
            ))}
            <Link to={user ? '/admin' : '/login'} className="btn-dark mt-3">
              {user ? 'หลังบ้าน' : 'เข้าสู่ระบบ'}
            </Link>
          </nav>
        </div>
      )}
    </header>
  )
}

function MegaMenu({ categories }: { categories: Category[] }) {
  return (
    <div className="absolute left-1/2 top-full w-[min(56rem,calc(100vw-2rem))] -translate-x-1/2 pt-3">
      <div className="card grid grid-cols-2 gap-6 p-6 shadow-xl lg:grid-cols-4">
        {categories.map((c) => (
          <div key={c.id}>
            <Link to={`/products?category=${c.slug}`} className="group flex items-center gap-2 font-semibold text-slate-900 dark:text-white">
              <span className="grid h-8 w-8 place-items-center rounded-lg bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-400">
                <CategoryIcon name={c.icon} size={17} />
              </span>
              <span className="group-hover:text-brand-700 dark:group-hover:text-amber-400">{c.name}</span>
            </Link>
            <ul className="mt-3 space-y-1.5 border-l border-slate-200 pl-4 dark:border-brand-800">
              {c.children?.map((sub) => (
                <li key={sub.id}>
                  <Link
                    to={`/products?category=${sub.slug}`}
                    className="flex justify-between text-sm text-slate-600 hover:text-brand-700 dark:text-slate-400 dark:hover:text-white"
                  >
                    {sub.name}
                    {sub.products_count !== undefined && <span className="text-xs text-slate-400">{sub.products_count}</span>}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
        <Link to="/products" className="col-span-full flex items-center justify-center rounded-xl bg-slate-50 py-3 text-sm font-medium text-brand-800 hover:bg-slate-100 dark:bg-brand-950 dark:text-brand-200">
          ดูสินค้าทั้งหมด →
        </Link>
      </div>
    </div>
  )
}

function IconButton({ label, className, ...props }: ComponentProps<'button'> & { label: string }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      className={cn(
        'grid h-10 w-10 place-items-center rounded-lg text-slate-600 transition hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-brand-900',
        className,
      )}
      {...props}
    />
  )
}
