import { ConciergeBell, Forklift, Package, Warehouse, Boxes, type LucideProps } from 'lucide-react'

const icons = {
  package: Package,
  forklift: Forklift,
  warehouse: Warehouse,
  concierge: ConciergeBell,
} as const

export function CategoryIcon({ name, ...props }: { name?: string | null } & Omit<LucideProps, 'name'>) {
  const Icon = icons[(name ?? '') as keyof typeof icons] ?? Boxes
  return <Icon {...props} />
}

/** map slug หมวดแม่ → ชื่อไอคอน (ใช้กับสินค้าที่ยังไม่มีรูป) */
export const rootIcon: Record<string, string> = {
  packing: 'package',
  'material-handling': 'forklift',
  warehouse: 'warehouse',
  hospitality: 'concierge',
}
