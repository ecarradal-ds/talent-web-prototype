'use client'

import React from 'react'
import { X, CheckCircle2, AlertCircle, Info, AlertTriangle } from 'lucide-react'
import { cn } from '@/lib/utils'

// ─── Types ───────────────────────────────────────────────────────────────────

export type ToastVariant = 'default' | 'success' | 'error' | 'warning' | 'info'

export interface Toast {
  id: string
  title: string
  description?: string
  variant?: ToastVariant
  duration?: number
  /** Acción dentro del aviso, p. ej. { label: 'Deshacer', onClick: revertir }. */
  action?: { label: string; onClick: () => void }
}

export interface ToastProps extends React.HTMLAttributes<HTMLDivElement> {
  toast: Toast
  onClose: (id: string) => void
}

// ─── Styles ──────────────────────────────────────────────────────────────────

const variantStyles: Record<ToastVariant, string> = {
  default: 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700',
  success: 'bg-emerald-50 dark:bg-slate-800 border-emerald-200 dark:border-emerald-500/40',
  error: 'bg-red-50 dark:bg-slate-800 border-red-200 dark:border-red-500/40',
  warning: 'bg-amber-50 dark:bg-slate-800 border-amber-200 dark:border-amber-500/40',
  info: 'bg-blue-50 dark:bg-slate-800 border-blue-200 dark:border-blue-500/40',
}

const iconVariants: Record<ToastVariant, React.ReactNode> = {
  default: <Info className="w-5 h-5 text-slate-500 dark:text-slate-400" />,
  success: <CheckCircle2 className="w-5 h-5 text-emerald-500 dark:text-emerald-400" />,
  error: <AlertCircle className="w-5 h-5 text-red-500 dark:text-red-400" />,
  warning: <AlertTriangle className="w-5 h-5 text-amber-500 dark:text-amber-400" />,
  info: <Info className="w-5 h-5 text-blue-500 dark:text-blue-400" />,
}

// ─── Toast Component ─────────────────────────────────────────────────────────

export const ToastItem = React.forwardRef<HTMLDivElement, ToastProps>(
  ({ toast, onClose, className, ...props }, ref) => {
    const { id, title, description, variant = 'default', action } = toast
    // Con "Deshacer" se da más tiempo para reaccionar, y el aviso no se va mientras el puntero está encima.
    const duration = toast.duration ?? (action ? 8000 : 5000)
    const [pausado, setPausado] = React.useState(false)

    React.useEffect(() => {
      if (duration && duration > 0 && !pausado) {
        const timer = setTimeout(() => {
          onClose(id)
        }, duration)

        return () => clearTimeout(timer)
      }
    }, [id, duration, onClose, pausado])

    return (
      <div
        ref={ref}
        role="alert"
        onMouseEnter={() => setPausado(true)}
        onMouseLeave={() => setPausado(false)}
        className={cn(
          'pointer-events-auto w-full max-w-sm rounded-lg border shadow-lg p-4',
          'animate-in slide-in-from-right duration-300',
          variantStyles[variant],
          className
        )}
        {...props}
      >
        <div className="flex gap-3">
          <div className="shrink-0 mt-0.5">{iconVariants[variant]}</div>
          <div className="flex-1 space-y-1">
            <h5 className="font-semibold text-sm text-slate-900 dark:text-slate-100">{title}</h5>
            {description && (
              <p className="text-sm text-slate-500 dark:text-slate-400">{description}</p>
            )}
          </div>
          {action && (
            <button
              type="button"
              onClick={() => { action.onClick(); onClose(id) }}
              className={cn(
                'shrink-0 self-center cursor-pointer rounded-md px-2 py-1 text-sm font-semibold text-blue-600 dark:text-blue-400',
                'hover:bg-blue-100 hover:text-blue-700 hover:underline dark:hover:bg-blue-500/20 dark:hover:text-blue-300 transition-colors',
                'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500'
              )}
            >
              {action.label}
            </button>
          )}
          <button
            type="button"
            onClick={() => onClose(id)}
            aria-label="Cerrar notificación"
            className={cn(
              'shrink-0 cursor-pointer rounded-md p-1 text-slate-400 hover:text-slate-700 dark:hover:text-slate-100',
              'hover:bg-slate-100 dark:hover:bg-slate-700/50 transition-colors',
              'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500'
            )}
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>
    )
  }
)

ToastItem.displayName = 'ToastItem'

// ─── Toast Container ─────────────────────────────────────────────────────────

export interface ToasterProps {
  toasts: Toast[]
  onClose: (id: string) => void
  position?: 'top-right' | 'top-left' | 'bottom-right' | 'bottom-left' | 'top-center' | 'bottom-center'
}

const positionStyles = {
  'top-right': 'top-4 right-4',
  'top-left': 'top-4 left-4',
  'bottom-right': 'bottom-4 right-4',
  'bottom-left': 'bottom-4 left-4',
  'top-center': 'top-4 left-1/2 -translate-x-1/2',
  'bottom-center': 'bottom-4 left-1/2 -translate-x-1/2',
}

export const Toaster: React.FC<ToasterProps> = ({
  toasts,
  onClose,
  position = 'top-right',
}) => {
  if (toasts.length === 0) return null

  return (
    <div
      className={cn(
        // Sin ancho propio el contenedor se encoge al texto y el aviso queda en una columna
        // de dos palabras en el celular; el `w-full max-w-sm` del aviso necesita este ancho.
        'fixed z-50 flex w-[min(24rem,calc(100vw-2rem))] flex-col gap-2 pointer-events-none',
        positionStyles[position]
      )}
    >
      {toasts.map((toast) => (
        <ToastItem key={toast.id} toast={toast} onClose={onClose} />
      ))}
    </div>
  )
}

Toaster.displayName = 'Toaster'

// ─── Toast Hook ──────────────────────────────────────────────────────────────

export const useToast = () => {
  const [toasts, setToasts] = React.useState<Toast[]>([])

  const addToast = React.useCallback(
    (toast: Omit<Toast, 'id'>) => {
      const id = Math.random().toString(36).substr(2, 9)
      setToasts((prev) => [...prev, { ...toast, id }])
      return id
    },
    []
  )

  const removeToast = React.useCallback((id: string) => {
    setToasts((prev) => prev.filter((toast) => toast.id !== id))
  }, [])

  const toast = React.useCallback(
    (options: Omit<Toast, 'id'>) => addToast(options),
    [addToast]
  )

  return {
    toasts,
    toast,
    removeToast,
  }
}
