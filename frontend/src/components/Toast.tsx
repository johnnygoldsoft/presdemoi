import { useEffect } from 'react'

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
      className="pointer-events-none fixed bottom-24 left-1/2 z-[1200] w-max max-w-[calc(100vw-2rem)] -translate-x-1/2 lg:bottom-6"
    >
      <div
        className={[
          'flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium text-white shadow-lg',
          toast.tone === 'error' ? 'bg-red-700' : 'bg-ink',
        ].join(' ')}
      >
        {toast.tone === 'success' ? (
          <svg
            className="h-4 w-4 shrink-0"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M20 6 9 17l-5-5" />
          </svg>
        ) : (
          <svg
            className="h-4 w-4 shrink-0"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <circle cx="12" cy="12" r="9" />
            <path d="M12 8v5M12 16.5v.01" />
          </svg>
        )}
        <span>{toast.message}</span>
      </div>
    </div>
  )
}
