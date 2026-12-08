'use client'

import React from 'react'
import { cn } from '@/lib/utils'

// ─── Types ───────────────────────────────────────────────────────────────────

export interface SliderProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'size' | 'type'> {
  label?: string
  showValue?: boolean
  size?: 'sm' | 'md' | 'lg'
}

// ─── Styles ──────────────────────────────────────────────────────────────────

const sizeClass: Record<'sm' | 'md' | 'lg', string> = {
  sm: 'ds-slider-sm',
  md: 'ds-slider-md',
  lg: 'ds-slider-lg',
}

// ─── Component ───────────────────────────────────────────────────────────────

export const Slider = React.forwardRef<HTMLInputElement, SliderProps>(
  (
    {
      label,
      showValue = false,
      size = 'md',
      min = 0,
      max = 100,
      value,
      defaultValue,
      className,
      ...props
    },
    ref
  ) => {
    const [internalValue, setInternalValue] = React.useState(
      Number(value || defaultValue || min)
    )

    const currentValue = value !== undefined ? Number(value) : internalValue

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const newValue = Number(e.target.value)
      setInternalValue(newValue)
      props.onChange?.(e)
    }

    const percentage = ((currentValue - Number(min)) / (Number(max) - Number(min))) * 100

    return (
      <div className="w-full">
        {(label || showValue) && (
          <div className="flex items-center justify-between mb-2">
            {label && (
              <label
                htmlFor={props.id}
                className="text-sm font-medium text-slate-900 dark:text-slate-100"
              >
                {label}
                {props.required && (
                  <span className="text-blue-500 dark:text-blue-400 ml-1" aria-label="required">
                    *
                  </span>
                )}
              </label>
            )}
            {showValue && (
              <span className="text-sm text-slate-500 dark:text-slate-400">{currentValue}</span>
            )}
          </div>
        )}

        <div className="relative w-full">
          <input
            ref={ref}
            type="range"
            min={min}
            max={max}
            value={currentValue}
            onChange={handleChange}
            className={cn('ds-slider', sizeClass[size], className)}
            style={{ '--slider-pct': `${percentage}%` } as React.CSSProperties}
            {...props}
          />
        </div>
      </div>
    )
  }
)

Slider.displayName = 'Slider'
