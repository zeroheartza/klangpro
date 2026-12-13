const thb = new Intl.NumberFormat('th-TH', { style: 'currency', currency: 'THB', maximumFractionDigits: 0 })
const num = new Intl.NumberFormat('th-TH', { maximumFractionDigits: 2 })
const date = new Intl.DateTimeFormat('th-TH', { day: 'numeric', month: 'short', year: 'numeric' })
const dateTime = new Intl.DateTimeFormat('th-TH', { dateStyle: 'medium', timeStyle: 'short' })

export const formatPrice = (v: number | null) => (v == null ? 'สอบถามราคา' : thb.format(v))
export const formatNumber = (v: number) => num.format(v)
export const formatDate = (v: string | null) => (v ? date.format(new Date(v)) : '-')
export const formatDateTime = (v: string | null) => (v ? dateTime.format(new Date(v)) : '-')

export const cn = (...classes: (string | false | null | undefined)[]) => classes.filter(Boolean).join(' ')
