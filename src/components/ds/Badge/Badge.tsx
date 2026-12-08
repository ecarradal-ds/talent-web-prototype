'use client'

import React from 'react'
import { cn } from '@/lib/utils'

// ─── Types ───────────────────────────────────────────────────────────────────

export type BadgeVariant = 'default' | 'primary' | 'accent' | 'success' | 'danger' | 'warning' | 'info' | 'outline'
export type BadgeSize    = 'sm' | 'md'

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant
  size?:    BadgeSize
  dot?:     boolean        // Show status dot
  removable?: boolean
  onRemove?:  () => void
}

// ─── Styles ──────────────────────────────────────────────────────────────────

const variantStyles: Record<BadgeVariant, string> = {
  default: 'bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-600',
  primary: 'bg-blue-50 dark:bg-blue-500/20 text-blue-600 dark:text-blue-300 border border-blue-200 dark:border-blue-500/40',
  accent:  'bg-amber-50 dark:bg-amber-400/20 text-amber-600 dark:text-amber-300 border border-amber-200 dark:border-amber-400/40',
  success: 'bg-emerald-50 dark:bg-emerald-500/20 text-emerald-600 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-500/40',
  danger:  'bg-red-50 dark:bg-red-500/20 text-red-600 dark:text-red-300 border border-red-200 dark:border-red-500/40',
  warning: 'bg-amber-50 dark:bg-amber-500/20 text-amber-600 dark:text-amber-300 border border-amber-200 dark:border-amber-500/40',
  info:    'bg-blue-50 dark:bg-blue-500/15 text-blue-600 dark:text-blue-300 border border-blue-200 dark:border-blue-400/30',
  outline: 'bg-transparent text-slate-600 dark:text-slate-300 border border-slate-300 dark:border-slate-600',
}

const dotStyles: Record<BadgeVariant, string> = {
  default: 'bg-slate-400',
  primary: 'bg-blue-400',
  accent:  'bg-amber-400',
  success: 'bg-emerald-400',
  danger:  'bg-red-400',
  warning: 'bg-amber-400',
  info:    'bg-blue-400',
  outline: 'bg-slate-400',
}

const sizeStyles: Record<BadgeSize, string> = {
  sm: 'px-2 py-0.5 text-2xs gap-1 rounded-md',
  md: 'px-2.5 py-1 text-xs gap-1.5 rounded-lg',
}

// ─── Component ───────────────────────────────────────────────────────────────

export const Badge: React.FC<BadgeProps> = ({
  variant   = 'default',
  size      = 'md',
  dot       = false,
  removable = false,
  onRemove,
  className,
  children,
  ...props
}) => {
  return (
    <span
      className={cn(
        'inline-flex items-center font-medium tracking-wide',
        variantStyles[variant],
        sizeStyles[size],
        className
      )}
      {...props}
    >
      {dot && (
        <span
          className={cn('inline-block w-1.5 h-1.5 rounded-full shrink-0 animate-pulse-slow', dotStyles[variant])}
          aria-hidden="true"
        />
      )}
      {children}
      {removable && (
        <button
          type="button"
          onClick={onRemove}
          aria-label="Remove"
          className="ml-0.5 -mr-0.5 inline-flex items-center justify-center w-3.5 h-3.5 rounded-sm
                     opacity-60 hover:opacity-100 hover:bg-white/10 transition-opacity cursor-pointer"
        >
          <svg viewBox="0 0 10 10" className="w-2.5 h-2.5" fill="currentColor" aria-hidden="true">
            <path d="M6.41 5l2.29-2.29a1 1 0 00-1.41-1.41L5 3.59 2.71 1.3a1 1 0 00-1.41 1.41L3.59 5 1.3 7.29a1 1 0 101.41 1.41L5 6.41l2.29 2.29a1 1 0 001.41-1.41L6.41 5z" />
          </svg>
        </button>
      )}
    </span>
  )
}
