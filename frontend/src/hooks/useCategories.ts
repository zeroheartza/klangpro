import { useEffect, useState } from 'react'
import { api } from '../lib/api'
import type { Category } from '../lib/types'

// หมวดหมู่ใช้ทั้ง header, หน้าแรก และหน้าสินค้า → ดึงครั้งเดียวแล้วแชร์กัน
let cache: Promise<Category[]> | null = null

function loadCategories() {
  cache ??= api
    .get<{ data: Category[] }>('/categories')
    .then((res) => res.data.data)
    .catch((err) => {
      cache = null // ให้ลองใหม่ได้รอบหน้า
      throw err
    })
  return cache
}

export function useCategories() {
  const [categories, setCategories] = useState<Category[]>([])

  useEffect(() => {
    let alive = true
    loadCategories()
      .then((c) => alive && setCategories(c))
      .catch(() => {})
    return () => {
      alive = false
    }
  }, [])

  return categories
}
