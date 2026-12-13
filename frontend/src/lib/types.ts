// Type ของ response จาก Laravel API (ตรงกับ app/Http/Resources/*)

export interface Category {
  id: number
  parent_id: number | null
  name: string
  name_en: string | null
  slug: string
  description: string | null
  icon: string | null
  products_count?: number
  children?: Category[]
}

export interface CategoryRef {
  id: number
  name: string
  slug: string
  parent?: CategoryRef | null
}

export interface SpecRow {
  label: string
  value: string
}

export interface Product {
  id: number
  sku: string
  name: string
  name_en: string | null
  slug: string
  summary: string | null
  description: string | null
  features: string[]
  specs: SpecRow[]
  image_url: string | null
  image_credit: string | null
  image_source: string | null
  gallery: string[]
  price: number | null
  stock_qty: number
  is_featured: boolean
  is_active: boolean
  category?: CategoryRef | null
  sap_updated_at: string | null
  updated_at: string | null
}

export interface Article {
  id: number
  title: string
  slug: string
  excerpt: string
  body?: string
  cover_url: string | null
  author: string
  published_at: string | null
}

export type InquiryStatus = 'new' | 'contacted' | 'closed'

export interface Inquiry {
  id: number
  type: 'company' | 'individual'
  company_name: string | null
  name: string
  email: string
  phone: string | null
  message: string
  status: InquiryStatus
  product?: { id: number; name: string; slug: string } | null
  created_at: string
}

export interface OrderLine {
  line_num: number
  item_code: string
  description: string
  quantity: number
  price: number
  line_total: number
}

export interface Order {
  id: number
  doc_entry: number
  doc_num: number
  card_code: string
  card_name: string
  doc_date: string
  doc_due_date: string | null
  doc_total: number
  currency: string
  status: 'open' | 'closed' | 'cancelled'
  lines_count?: number
  lines?: OrderLine[]
  synced_at: string | null
}

export interface User {
  id: number
  name: string
  email: string
  roles: string[]
  permissions: string[]
}

export interface SyncState {
  job: string
  last_sync_at: string | null
  last_status: string | null
  last_message: string | null
}

export interface DashboardStats {
  products_total: number
  products_active: number
  inquiries_new: number
  orders_open: number
  orders_month_total: number
  sync: SyncState[]
}

/** Laravel paginator ผ่าน API Resource */
export interface Paginated<T> {
  data: T[]
  meta: {
    current_page: number
    last_page: number
    per_page: number
    total: number
    from: number | null
    to: number | null
  }
}

export interface Item<T> {
  data: T
}

export interface ApiError {
  message: string
  errors?: Record<string, string[]>
}
