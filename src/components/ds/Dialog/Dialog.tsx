'use client'

import React from 'react'
import { X } from 'lucide-react'
import { cn } from '@/lib/utils'

// ─── Types ───────────────────────────────────────────────────────────────────

export interface DialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  children: React.ReactNode
}

export interface DialogContentProps extends React.HTMLAttributes<HTMLDivElement> {
  size?: 'sm' | 'md' | 'lg' | 'xl' | 'full'
  showClose?: boolean
  onEscapeKeyDown?: (event: KeyboardEvent) => void
  onInteractOutside?: (event: MouseEvent) => void
}

export interface DialogTitleProps extends React.HTMLAttributes<HTMLHeadingElement> {}

export interface DialogDescriptionProps extends React.HTMLAttributes<HTMLParagraphElement> {}

export interface DialogFooterProps extends React.HTMLAttributes<HTMLDivElement> {}

// ─── Context ─────────────────────────────────────────────────────────────────

interface DialogContextValue {
  open: boolean
  onOpenChange: (open: boolean) => void
}

const DialogContext = React.createContext<DialogContextValue | null>(null)

const useDialog = () => {
  const context = React.useContext(DialogContext)
  if (!context) {
    throw new Error('Dialog components must be used within a Dialog')
  }
  return context
}

// ─── Dialog Root ─────────────────────────────────────────────────────────────

export const Dialog: React.FC<DialogProps> = ({ open, onOpenChange, children }) => {
  return (
    <DialogContext.Provider value={{ open, onOpenChange }}>
      {children}
    </DialogContext.Provider>
  )
}

Dialog.displayName = 'Dialog'

// ─── Dialog Content ──────────────────────────────────────────────────────────

const sizeStyles = {
  sm: 'max-w-sm',
  md: 'max-w-md',
  lg: 'max-w-lg',
  xl: 'max-w-xl',
  full: 'max-w-[calc(100vw-2rem)] max-h-[calc(100vh-2rem)]',
}

export const DialogContent = React.forwardRef<HTMLDivElement, DialogContentProps>(
  (
    {
      size = 'md',
      showClose = true,
      onEscapeKeyDown,
      onInteractOutside,
      className,
      children,
      ...props
    },
    ref
  ) => {
    const { open, onOpenChange } = useDialog()

    React.useEffect(() => {
      if (!open) return

      const handleKeyDown = (event: KeyboardEvent) => {
        if (event.key === 'Escape') {
          event.preventDefault()
          onEscapeKeyDown?.(event)
          onOpenChange(false)
        }
      }

      document.addEventListener('keydown', handleKeyDown)
      document.body.style.overflow = 'hidden'

      return () => {
        document.removeEventListener('keydown', handleKeyDown)
        document.body.style.overflow = ''
      }
    }, [open, onOpenChange, onEscapeKeyDown])

    if (!open) return null

    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center">
        {/* Overlay */}
        <div
          className="fixed inset-0 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200"
          onClick={(e) => {
            onInteractOutside?.(e as any)
            onOpenChange(false)
          }}
          aria-hidden="true"
        />

        {/* Dialog */}
        <div
          ref={ref}
          role="dialog"
          aria-modal="true"
          className={cn(
            'relative z-50 w-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl shadow-2xl',
            'animate-in zoom-in-95 fade-in duration-200',
            'p-6',
            sizeStyles[size],
            className
          )}
          onClick={(e) => e.stopPropagation()}
          {...props}
        >
          {children}

          {showClose && (
            <button
              type="button"
              onClick={() => onOpenChange(false)}
              aria-label="Close dialog"
              className={cn(
                'absolute top-4 right-4 p-1 rounded-lg',
                'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-700',
                'transition-colors',
                'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500'
              )}
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>
      </div>
    )
  }
)

DialogContent.displayName = 'DialogContent'

// ─── Dialog Title ────────────────────────────────────────────────────────────

export const DialogTitle = React.forwardRef<HTMLHeadingElement, DialogTitleProps>(
  ({ className, ...props }, ref) => {
    return (
      <h2
        ref={ref}
        className={cn('text-lg font-semibold text-slate-900 dark:text-slate-100', className)}
        {...props}
      />
    )
  }
)

DialogTitle.displayName = 'DialogTitle'

// ─── Dialog Description ──────────────────────────────────────────────────────

export const DialogDescription = React.forwardRef<HTMLParagraphElement, DialogDescriptionProps>(
  ({ className, ...props }, ref) => {
    return (
      <p
        ref={ref}
        className={cn('text-sm text-slate-500 dark:text-slate-400 mt-1.5', className)}
        {...props}
      />
    )
  }
)

DialogDescription.displayName = 'DialogDescription'

// ─── Dialog Footer ───────────────────────────────────────────────────────────

export const DialogFooter = React.forwardRef<HTMLDivElement, DialogFooterProps>(
  ({ className, ...props }, ref) => {
    return (
      <div
        ref={ref}
        className={cn(
          'flex items-center justify-end gap-2 mt-6',
          className
        )}
        {...props}
      />
    )
  }
)

DialogFooter.displayName = 'DialogFooter'
