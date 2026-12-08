'use client'

import React from 'react'
import { cn } from '@/lib/utils'

// ─── Types ───────────────────────────────────────────────────────────────────

export type SwitchSize = 'sm' | 'md' | 'lg'

export interface SwitchProps {
  checked:        boolean
  onChange:       (checked: boolean) => void
  disabled?:      boolean
  size?:          SwitchSize
  label?:         string
  description?:   string
  id?:            string
  className?:     string
}

// ─── Sizes ───────────────────────────────────────────────────────────────────

const trackSize: Record<SwitchSize, string> = {
  sm: 'w-8 h-4',
  md: 'w-11 h-6',
  lg: 'w-14 h-7',
}
const thumbSize: Record<SwitchSize, string> = {
  sm: 'w-3 h-3',
  md: 'w-4 h-4',
  lg: 'w-5 h-5',
}
const thumbTranslate: Record<SwitchSize, { on: string; off: string }> = {
  sm: { off: 'translate-x-0.5', on: 'translate-x-4' },
  md: { off: 'translate-x-1',   on: 'translate-x-6' },
  lg: { off: 'translate-x-1',   on: 'translate-x-8' },
}

// ─── Component ───────────────────────────────────────────────────────────────

export const Switch: React.FC<SwitchProps> = ({
  checked,
  onChange,
  disabled = false,
  size     = 'md',
  label,
  description,
  id,
  className,
}) => {
  // useId en lugar de Math.random: el id debe coincidir entre servidor y cliente en Next.
  const autoId = React.useId()
  const switchId = id || `switch-${autoId}`

  return (
    <div className={cn('flex items-start gap-3', className)}>
      {/* Track */}
      <button
        role="switch"
        id={switchId}
        type="button"
        aria-checked={checked}
        aria-disabled={disabled}
        disabled={disabled}
        onClick={() => onChange(!checked)}
        className={cn(
          'relative inline-flex shrink-0 cursor-pointer rounded-pill',
          'transition-colors duration-200 ease-in-out',
          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:focus-visible:ring-offset-slate-900',
          'disabled:opacity-40 disabled:cursor-not-allowed',
          trackSize[size],
          checked ? 'bg-blue-500' : 'bg-slate-300 dark:bg-slate-600'
        )}
      >
        {/* Thumb */}
        <span
          aria-hidden="true"
          className={cn(
            'inline-block rounded-full bg-white shadow-sm',
            'transition-transform duration-200 ease-in-out',
            'self-center',
            thumbSize[size],
            checked ? thumbTranslate[size].on : thumbTranslate[size].off
          )}
        />
      </button>

      {/* Label area */}
      {(label || description) && (
        <label htmlFor={switchId} className={cn('cursor-pointer', disabled && 'opacity-40 cursor-not-allowed')}>
          {label && (
            <span className="block text-sm font-medium text-slate-700 dark:text-slate-200">{label}</span>
          )}
          {description && (
            <span className="block text-xs text-slate-500 mt-0.5">{description}</span>
          )}
        </label>
      )}
    </div>
  )
}
