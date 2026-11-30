import { createContext } from 'react'

type ToastVariant = 'success' | 'warning' | 'error'

export type ToastInput = {
  message: string
  variant: ToastVariant
  duration?: number
}

export const ToastContext = createContext<((toast: ToastInput) => void) | null>(
  null,
)
