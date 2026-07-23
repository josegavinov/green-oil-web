import { createContext } from 'react'

export type ToastKind = 'success' | 'info' | 'warning' | 'danger'

export interface Toast {
  id: string
  kind: ToastKind
  message: string
}

export interface ToastContextValue {
  toasts: Toast[]
  notify: (message: string, kind?: ToastKind) => void
  dismiss: (id: string) => void
}

export const ToastContext = createContext<ToastContextValue | null>(null)
