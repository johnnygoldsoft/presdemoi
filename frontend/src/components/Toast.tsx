import { useEffect } from 'react'
import { AlertCircle, CheckCircle2 } from 'lucide-react'

export interface ToastData {
  id: number
  message: string
  tone: 'success' | 'error'
}

interface ToastProps {
  toast: ToastData
  onClose: () => void
}

export const TOAST_DURATION_MS = 3200

export function Toast({ toast, onClose }: ToastProps) {
  useEffect(() => {
    const timer = setTimeout(onClose, TOAST_DURATION_MS)
    return () => clearTimeout(timer)
  }, [toast.id, onClose])

  return (
    <div
      role="status"
      aria-live="polite"
      className="motion-toast pointer-events-none fixed bottom-24 left-1/2 z-[1200] w-max max-w-[calc(100vw-2rem)] -translate-x-1/2 lg:bottom-6"
    >
      <div
        className={[
          'flex items-center gap-2.5 rounded-lg border px-4 py-3 text-sm font-semibold text-paper-50 shadow-[0_10px_28px_rgb(22_37_29/0.22)]',
          toast.tone === 'error'
            ? 'border-clay-700 bg-clay-700'
            : 'border-ink bg-ink',
        ].join(' ')}
      >
        {toast.tone === 'success' ? (
          <CheckCircle2
            className="h-4 w-4 shrink-0 text-clay-300"
            strokeWidth={1.9}
            aria-hidden="true"
          />
        ) : (
          <AlertCircle
            className="h-4 w-4 shrink-0 text-clay-200"
            strokeWidth={1.9}
            aria-hidden="true"
          />
        )}
        <span>{toast.message}</span>
      </div>
    </div>
  )
}
