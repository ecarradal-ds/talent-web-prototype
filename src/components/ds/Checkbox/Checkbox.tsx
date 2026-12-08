'use client'

import React from 'react'
import { Check, Minus } from 'lucide-react'
import { cn } from '@/lib/utils'

// ─── Types ───────────────────────────────────────────────────────────────────

export type CheckboxSize = 'sm' | 'md' | 'lg'

export interface CheckboxProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'size'> {
  size?: CheckboxSize
  indeterminate?: boolean
  label?: string
  description?: string
  error?: string
}

// ─── Styles ──────────────────────────────────────────────────────────────────

const sizeStyles: Record<CheckboxSize, { box: string; icon: string }> = {
  sm: { box: 'w-4 h-4', icon: 'w-3 h-3' },
  md: { box: 'w-5 h-5', icon: 'w-3.5 h-3.5' },
  lg: { box: 'w-6 h-6', icon: 'w-4 h-4' },
}

// ─── Component ───────────────────────────────────────────────────────────────

export const Checkbox = React.forwardRef<HTMLInputElement, CheckboxProps>(
  (
    {
      size = 'md',
      indeterminate = false,
      label,
      description,
      error,
      className,
      disabled,
      checked,
      ...props
    },
    ref
  ) => {
    const internalRef = React.useRef<HTMLInputElement>(null)
    const combinedRef = (ref as any) || internalRef

    React.useEffect(() => {
      if (combinedRef.current) {
        combinedRef.current.indeterminate = indeterminate
      }
    }, [indeterminate, combinedRef])

    const hasLabel = label || description

    const checkbox = (
      <div className="relative inline-flex items-center">
        <input
          ref={combinedRef}
          type="checkbox"
          checked={checked}
          disabled={disabled}
          className={cn(
            'peer appearance-none rounded border-2 transition-all cursor-pointer',
            'border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800',
            'checked:bg-blue-500 checked:border-blue-500 dark:checked:bg-blue-500 dark:checked:border-blue-500',
            'hover:border-slate-400 dark:hover:border-slate-500',
            'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:focus-visible:ring-offset-slate-900',
            'disabled:opacity-40 disabled:cursor-not-allowed',
            sizeStyles[size].box,
            error && 'border-red-400',
            className
          )}
          aria-invalid={error ? 'true' : 'false'}
          aria-describedby={error ? `${props.id}-error` : description ? `${props.id}-description` : undefined}
          {...props}
        />
        <div
          className={cn(
            'absolute inset-0 flex items-center justify-center pointer-events-none',
            'text-white opacity-0 peer-checked:opacity-100 transition-opacity'
          )}
          aria-hidden="true"
        >
          {indeterminate ? (
            <Minus className={sizeStyles[size].icon} strokeWidth={3} />
          ) : (
            <Check className={sizeStyles[size].icon} strokeWidth={3} />
          )}
        </div>
      </div>
    )

    if (!hasLabel) {
      return checkbox
    }

    return (
      <div className="flex items-start gap-2">
        <div className="flex items-center h-5">
          {checkbox}
        </div>
        <div className="flex-1">
          {label && (
            <label
              htmlFor={props.id}
              className={cn(
                'block text-sm font-medium text-slate-900 dark:text-slate-100 cursor-pointer',
                disabled && 'opacity-40 cursor-not-allowed'
              )}
            >
              {label}
              {props.required && (
                <span className="text-blue-500 dark:text-blue-400 ml-1" aria-label="required">
                  *
                </span>
              )}
            </label>
          )}
          {description && (
            <p
              id={`${props.id}-description`}
              className="text-sm text-slate-500 dark:text-slate-400 mt-0.5"
            >
              {description}
            </p>
          )}
          {error && (
            <p
              id={`${props.id}-error`}
              className="text-sm text-red-500 dark:text-red-400 mt-1 animate-fade-in"
              role="alert"
            >
              {error}
            </p>
          )}
        </div>
      </div>
    )
  }
)

Checkbox.displayName = 'Checkbox'
