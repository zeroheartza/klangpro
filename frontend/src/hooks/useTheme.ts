import { useEffect, useState } from 'react'

export type Theme = 'light' | 'dark' | 'auto'

/** ธีม สว่าง / มืด / อัตโนมัติ (ตามระบบ) เก็บไว้ใน localStorage */
export function useTheme() {
  const [theme, setTheme] = useState<Theme>(() => (localStorage.getItem('kp_theme') as Theme) || 'auto')

  useEffect(() => {
    const media = window.matchMedia('(prefers-color-scheme: dark)')
    const apply = () => {
      const dark = theme === 'dark' || (theme === 'auto' && media.matches)
      document.documentElement.classList.toggle('dark', dark)
    }
    apply()
    localStorage.setItem('kp_theme', theme)
    media.addEventListener('change', apply)
    return () => media.removeEventListener('change', apply)
  }, [theme])

  return { theme, setTheme }
}
