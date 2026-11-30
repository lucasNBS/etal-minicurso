import { useCallback, useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { CircleAlert, CircleCheck, TriangleAlert } from 'lucide-react'
import { cn } from '@/lib/utils'
import {
  ToastContext,
  type ToastInput,
} from '@/shared/contexts/toast/toast-context'

const visibleLimit = 5
const defaultDuration = 5000
const exitDuration = 200

type ToastData = ToastInput & { id: number }

type ToastProviderProps = {
  children: ReactNode
}

type ToastProps = {
  toast: ToastData
  onRemove: (id: number) => void
}

const variants = {
  success: {
    icon: CircleCheck,
    style: 'border-green-200 bg-green-50 text-green-900',
  },
  warning: {
    icon: TriangleAlert,
    style: 'border-amber-200 bg-amber-50 text-amber-900',
  },
  error: { icon: CircleAlert, style: 'border-red-200 bg-red-50 text-red-900' },
}

export function ToastProvider({ children }: ToastProviderProps) {
  const [queue, setQueue] = useState<ToastData[]>([])
  const nextId = useRef(0)

  const showToast = useCallback((toast: ToastInput) => {
    const id = nextId.current++
    setQueue((current) => [...current, { ...toast, id }])
  }, [])

  const removeToast = useCallback((id: number) => {
    setQueue((current) => current.filter((toast) => toast.id !== id))
  }, [])

  return (
    <ToastContext value={showToast}>
      {children}
      <aside
        aria-label="Notificações"
        className="pointer-events-none fixed end-4 bottom-4 z-50 flex max-h-[calc(100dvh-2rem)] w-[min(24rem,calc(100%-2rem))] flex-col justify-end gap-2"
      >
        {queue.slice(0, visibleLimit).map((toast) => (
          <Toast key={toast.id} toast={toast} onRemove={removeToast} />
        ))}
      </aside>
    </ToastContext>
  )
}

function Toast({
  toast: { id, message, variant, duration = defaultDuration },
  onRemove,
}: ToastProps) {
  const [exiting, setExiting] = useState(false)
  const { icon: Icon, style } = variants[variant]

  useEffect(() => {
    const timeout = window.setTimeout(
      () => {
        if (exiting) onRemove(id)
        else setExiting(true)
      },
      exiting ? exitDuration : duration,
    )
    return () => window.clearTimeout(timeout)
  }, [duration, exiting, id, onRemove])

  return (
    <div
      role={variant === 'error' ? 'alert' : 'status'}
      className={cn(
        'pointer-events-auto flex min-h-0 h-14 items-center gap-2 overflow-auto rounded-xl border px-4 py-3 text-sm shadow-lg wrap-anywhere',
        style,
        exiting
          ? 'motion-safe:animate-[toast-out_200ms_ease-in_both]'
          : 'motion-safe:animate-[toast-in_200ms_ease-out_both]',
      )}
    >
      <Icon className="size-5 shrink-0" aria-hidden="true" />
      <p>{message}</p>
    </div>
  )
}
