'use client'

import React from 'react'
import { cn } from '@/lib/utils'

// ─── Types ───────────────────────────────────────────────────────────────────

export interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string
  error?: string
  helperText?: string
  showCount?: boolean
  resize?: 'none' | 'vertical' | 'horizontal' | 'both'
}

// ─── Component ───────────────────────────────────────────────────────────────

export const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  (
    {
      label,
      error,
      helperText,
      showCount = false,
      resize = 'vertical',
      className,
      maxLength,
      value,
      ...props
    },
    ref
  ) => {
    const currentLength = typeof value === 'string' ? value.length : 0
    // Sin id propio se genera uno: si no, la etiqueta no queda ligada al campo (lectores de pantalla y getByLabel).
    const autoId = React.useId()
    const id = props.id ?? autoId

    const resizeClass = {
      none: 'resize-none',
      vertical: 'resize-y',
      horizontal: 'resize-x',
      both: 'resize',
    }[resize]

    return (
      <div className="w-full">
        {label && (
          <label
            htmlFor={id}
            className="block text-sm font-medium text-slate-900 dark:text-slate-100 mb-1.5"
          >
            {label}
            {props.required && (
              <span className="text-blue-500 dark:text-blue-400 ml-1" aria-label="required">
                *
              </span>
            )}
          </label>
        )}

        <textarea
          ref={ref}
          value={value}
          maxLength={maxLength}
          className={cn(
            'w-full px-3 py-2 rounded-lg border text-sm',
            'bg-white dark:bg-slate-800 border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500',
            'hover:border-slate-400 dark:hover:border-slate-500',
            'focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent',
            'disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:border-slate-300 dark:disabled:hover:border-slate-700',
            'transition-colors duration-150',
            error && 'border-red-400 hover:border-red-400 focus:ring-red-400',
            resizeClass,
            className
          )}
          aria-invalid={error ? 'true' : 'false'}
          aria-describedby={
            error
              ? `${id}-error`
              : helperText
              ? `${id}-helper`
              : undefined
          }
          {...props}
          id={id}
        />

        <div className="flex items-center justify-between mt-1.5 min-h-[1.25rem]">
          <div className="flex-1">
            {error && (
              <p
                id={`${id}-error`}
                className="text-sm text-red-500 dark:text-red-400 animate-fade-in"
                role="alert"
              >
                {error}
              </p>
            )}
            {!error && helperText && (
              <p
                id={`${id}-helper`}
                className="text-sm text-slate-500 dark:text-slate-400"
              >
                {helperText}
              </p>
            )}
          </div>

          {showCount && maxLength && (
            <span
              className={cn(
                'text-xs text-slate-500 dark:text-slate-400 ml-2',
                currentLength >= maxLength && 'text-red-400'
              )}
            >
              {currentLength}/{maxLength}
            </span>
          )}
        </div>
      </div>
    )
  }
)

Textarea.displayName = 'Textarea'
