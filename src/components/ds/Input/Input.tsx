'use client'

import React from 'react'
import { cn } from '@/lib/utils'

// ─── Types ───────────────────────────────────────────────────────────────────

export type InputSize = 'sm' | 'md' | 'lg'

export interface InputProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'size'> {
  label?:      string
  error?:      string
  hint?:       string
  size?:       InputSize
  leftIcon?:   React.ReactNode
  rightIcon?:  React.ReactNode
  fullWidth?:  boolean
}

// ─── Sizes ───────────────────────────────────────────────────────────────────

const inputSizeStyles: Record<InputSize, string> = {
  sm: 'h-8  text-xs  px-3 rounded-md',
  md: 'h-10 text-sm  px-3 rounded-lg',
  lg: 'h-12 text-base px-4 rounded-xl',
}

// ─── Component ───────────────────────────────────────────────────────────────

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  (
    {
      label,
      error,
      hint,
      size       = 'md',
      leftIcon,
      rightIcon,
      fullWidth  = false,
      className,
      id,
      ...props
    },
    ref
  ) => {
    const autoId = React.useId()
    const inputId = id || `input-${autoId}`
    const hasError = Boolean(error)

    return (
      <div className={cn('flex flex-col gap-1.5', fullWidth && 'w-full')}>
        {label && (
          <label htmlFor={inputId} className="ds-label mb-0">
            {label}
            {props.required && (
              <span className="text-blue-500 dark:text-blue-400 ml-1" aria-label="required">
                *
              </span>
            )}
          </label>
        )}

        <div className="relative flex items-center">
          {leftIcon && (
            <span className="absolute left-3 text-slate-400 pointer-events-none" aria-hidden="true">
              {leftIcon}
            </span>
          )}

          <input
            ref={ref}
            id={inputId}
            aria-describedby={error ? `${inputId}-error` : hint ? `${inputId}-hint` : undefined}
            aria-invalid={hasError}
            className={cn(
              'w-full bg-white dark:bg-slate-800 border text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500',
              'transition-colors duration-150',
              'focus:outline-none focus:ring-2 focus:ring-blue-500',
              'disabled:opacity-40 disabled:cursor-not-allowed',
              hasError
                ? 'border-red-500 focus:ring-red-500'
                : 'border-slate-300 dark:border-slate-600 hover:border-slate-400 dark:hover:border-slate-500 focus:border-blue-500',
              inputSizeStyles[size],
              leftIcon  && 'pl-9',
              rightIcon && 'pr-9',
              className
            )}
            {...props}
          />

          {rightIcon && (
            <span className="absolute right-3 text-slate-400 pointer-events-none" aria-hidden="true">
              {rightIcon}
            </span>
          )}
        </div>

        {error && (
          <p id={`${inputId}-error`} role="alert" className="text-xs text-red-500 dark:text-red-400 animate-fade-in">
            {error}
          </p>
        )}
        {!error && hint && (
          <p id={`${inputId}-hint`} className="text-xs text-slate-500">
            {hint}
          </p>
        )}
      </div>
    )
  }
)

Input.displayName = 'Input'
