'use client'

import React from 'react'
import { AlertCircle, AlertTriangle, CheckCircle2, Info, X } from 'lucide-react'
import { cn } from '@/lib/utils'

// ─── Types ───────────────────────────────────────────────────────────────────

export type AlertVariant = 'default' | 'info' | 'success' | 'warning' | 'danger'

export interface AlertProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: AlertVariant
  dismissible?: boolean
  onDismiss?: () => void
  icon?: React.ReactNode
  title?: string
  /** Auto-dismiss after `duration` seconds. Timer pauses while hovered. */
  autoClose?: boolean
  /** Seconds before auto-dismiss when `autoClose` is set. Default 10. */
  duration?: number
}

// ─── Styles ──────────────────────────────────────────────────────────────────

const variantStyles: Record<AlertVariant, string> = {
  default: 'bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100',
  info: 'bg-blue-50 dark:bg-blue-500/10 border-blue-200 dark:border-blue-500/40 text-blue-800 dark:text-blue-200',
  success: 'bg-emerald-50 dark:bg-emerald-500/10 border-emerald-200 dark:border-emerald-500/40 text-emerald-800 dark:text-emerald-200',
  warning: 'bg-amber-50 dark:bg-amber-500/10 border-amber-200 dark:border-amber-500/40 text-amber-800 dark:text-amber-200',
  danger: 'bg-red-50 dark:bg-red-500/10 border-red-200 dark:border-red-500/40 text-red-800 dark:text-red-200',
}

const progressStyles: Record<AlertVariant, string> = {
  default: 'bg-slate-400 dark:bg-slate-500',
  info: 'bg-blue-500 dark:bg-blue-400',
  success: 'bg-emerald-500 dark:bg-emerald-400',
  warning: 'bg-amber-500 dark:bg-amber-400',
  danger: 'bg-red-500 dark:bg-red-400',
}

const iconVariants: Record<AlertVariant, React.ReactNode> = {
  default: <Info className="w-5 h-5" />,
  info: <Info className="w-5 h-5" />,
  success: <CheckCircle2 className="w-5 h-5" />,
  warning: <AlertTriangle className="w-5 h-5" />,
  danger: <AlertCircle className="w-5 h-5" />,
}

// ─── Component ───────────────────────────────────────────────────────────────

export const Alert = React.forwardRef<HTMLDivElement, AlertProps>(
  (
    {
      variant = 'default',
      dismissible = false,
      onDismiss,
      icon,
      title,
      autoClose = false,
      duration = 10,
      className,
      children,
      ...props
    },
    ref
  ) => {
    const [dismissed, setDismissed] = React.useState(false)
    const [paused, setPaused] = React.useState(false)
    // Progress (1 → 0) lives in a ref and is written straight to the DOM each
    // animation frame, so the bar stays perfectly smooth without re-rendering
    // the whole Alert 60× per second. Pause/resume continues from where it left
    // off instead of restarting.
    const remainingRef = React.useRef(1)
    const barRef = React.useRef<HTMLDivElement>(null)
    const labelRef = React.useRef<HTMLSpanElement>(null)

    const handleDismiss = React.useCallback(() => {
      setDismissed(true)
      onDismiss?.()
    }, [onDismiss])

    // Countdown loop — pauses on hover, resumes on leave.
    React.useEffect(() => {
      if (!autoClose || dismissed || paused) return

      const totalMs = Math.max(1, duration * 1000)
      const startedAt = performance.now()
      const startFraction = remainingRef.current
      let frame = 0

      const tick = (now: number) => {
        const remaining = startFraction - (now - startedAt) / totalMs
        remainingRef.current = Math.max(0, remaining)

        if (barRef.current) {
          barRef.current.style.transform = `scaleX(${remainingRef.current})`
        }
        if (labelRef.current) {
          labelRef.current.textContent = `${Math.ceil(remainingRef.current * duration)}s`
        }

        if (remaining <= 0) {
          handleDismiss()
          return
        }
        frame = requestAnimationFrame(tick)
      }

      frame = requestAnimationFrame(tick)
      return () => cancelAnimationFrame(frame)
    }, [autoClose, dismissed, paused, duration, handleDismiss])

    if (dismissed) return null

    const displayIcon = icon !== undefined ? icon : iconVariants[variant]

    return (
      <div
        ref={ref}
        role="alert"
        onMouseEnter={autoClose ? () => setPaused(true) : undefined}
        onMouseLeave={autoClose ? () => setPaused(false) : undefined}
        className={cn(
          'relative flex gap-3 p-4 rounded-lg border',
          autoClose && 'overflow-hidden pb-5',
          variantStyles[variant],
          className
        )}
        {...props}
      >
        {displayIcon && (
          <div className="shrink-0 mt-0.5" aria-hidden="true">
            {displayIcon}
          </div>
        )}
        <div className="flex-1 space-y-1">
          {title && (
            <h5 className="font-semibold text-sm leading-none tracking-tight">
              {title}
            </h5>
          )}
          <div className="text-sm opacity-90 [&_p]:leading-relaxed">
            {children}
          </div>
        </div>
        {(dismissible || autoClose) && (
          <button
            type="button"
            onClick={handleDismiss}
            aria-label="Cerrar aviso"
            className={cn(
              'shrink-0 self-start rounded-md p-1 opacity-60 hover:opacity-100 transition-opacity',
              'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500'
            )}
          >
            <X className="w-4 h-4" />
          </button>
        )}

        {autoClose && (
          <>
            {/* Countdown bar — animated via transform (GPU, no layout, no re-render) */}
            <div className="absolute bottom-0 left-0 right-0 h-1 bg-black/5 dark:bg-white/5">
              <div
                ref={barRef}
                className={cn('h-full w-full origin-left will-change-transform', progressStyles[variant])}
              />
            </div>
            {/* Remaining seconds / paused state */}
            <span className="absolute bottom-1.5 right-2 text-2xs font-mono tabular-nums opacity-50">
              {paused
                ? 'paused'
                : <span ref={labelRef}>{Math.ceil(remainingRef.current * duration)}s</span>}
            </span>
          </>
        )}
      </div>
    )
  }
)

Alert.displayName = 'Alert'
