import { AlertTriangle, Inbox, Loader2 } from 'lucide-react'
import type { ReactNode } from 'react'

export function Spinner({ label = 'กำลังโหลด...' }: { label?: string }) {
  return (
    <div className="flex items-center justify-center gap-2 py-16 text-slate-500" role="status">
      <Loader2 className="animate-spin" size={20} />
      <span className="text-sm">{label}</span>
    </div>
  )
}

export function ErrorBox({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-xl border border-red-200 bg-red-50 px-6 py-10 text-center text-red-700 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-300">
      <AlertTriangle size={24} />
      <p className="text-sm">{message}</p>
      {onRetry && (
        <button className="btn-outline text-xs" onClick={onRetry}>
          ลองใหม่
        </button>
      )}
    </div>
  )
}

export function Empty({ children = 'ไม่พบข้อมูล' }: { children?: ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-2 py-16 text-center text-slate-500">
      <Inbox size={28} strokeWidth={1.5} />
      <p className="text-sm">{children}</p>
    </div>
  )
}
