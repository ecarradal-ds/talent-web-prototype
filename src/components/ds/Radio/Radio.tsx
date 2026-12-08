'use client'

import React from 'react'
import { cn } from '@/lib/utils'

// ─── Types ───────────────────────────────────────────────────────────────────

export type RadioSize = 'sm' | 'md' | 'lg'

export interface RadioOption {
  value: string
  label: string
  description?: string
  disabled?: boolean
}

export interface RadioProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'size'> {
  size?: RadioSize
  label?: string
  description?: string
  error?: string
}

export interface RadioGroupProps {
  name: string
  value?: string
  defaultValue?: string
  onChange?: (value: string) => void
  options: RadioOption[]
  size?: RadioSize
  error?: string
  orientation?: 'vertical' | 'horizontal'
  className?: string
}

// ─── Styles ──────────────────────────────────────────────────────────────────

const sizeStyles: Record<RadioSize, { box: string; dot: string }> = {
  sm: { box: 'w-4 h-4', dot: 'w-1.5 h-1.5' },
  md: { box: 'w-5 h-5', dot: 'w-2 h-2' },
  lg: { box: 'w-6 h-6', dot: 'w-2.5 h-2.5' },
}

// ─── Radio Component ─────────────────────────────────────────────────────────

export const Radio = React.forwardRef<HTMLInputElement, RadioProps>(
  (
    {
      size = 'md',
      label,
      description,
      error,
      className,
      disabled,
      ...props
    },
    ref
  ) => {
    const hasLabel = label || description

    const radio = (
      <div className="relative inline-flex items-center justify-center">
        <input
          ref={ref}
          type="radio"
          disabled={disabled}
          className={cn(
            'peer appearance-none aspect-square rounded-full border transition-colors cursor-pointer',
            'border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 shadow-sm',
            'checked:border-blue-500 dark:checked:border-blue-500 checked:bg-white dark:checked:bg-slate-800',
            'hover:border-blue-400 dark:hover:border-blue-500/70 checked:hover:border-blue-600',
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
        <span
          aria-hidden="true"
          className={cn(
            'pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2',
            'rounded-full bg-blue-500 dark:bg-blue-400',
            'scale-0 peer-checked:scale-100 transition-transform duration-150 ease-out',
            sizeStyles[size].dot
          )}
        />
      </div>
    )

    if (!hasLabel) {
      return radio
    }

    return (
      <div className="flex items-start gap-2">
        <div className="flex items-center h-5">
          {radio}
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

Radio.displayName = 'Radio'

// ─── RadioGroup Component ────────────────────────────────────────────────────

export const RadioGroup: React.FC<RadioGroupProps> = ({
  name,
  value,
  defaultValue,
  onChange,
  options,
  size = 'md',
  error,
  orientation = 'vertical',
  className,
}) => {
  const [selectedValue, setSelectedValue] = React.useState(value || defaultValue || '')

  React.useEffect(() => {
    if (value !== undefined) {
      setSelectedValue(value)
    }
  }, [value])

  const handleChange = (optionValue: string) => {
    setSelectedValue(optionValue)
    onChange?.(optionValue)
  }

  return (
    <div
      className={cn(
        'flex gap-3',
        orientation === 'vertical' ? 'flex-col' : 'flex-row flex-wrap',
        className
      )}
      role="radiogroup"
      aria-invalid={error ? 'true' : 'false'}
    >
      {options.map((option, index) => (
        <Radio
          key={option.value}
          id={`${name}-${option.value}`}
          name={name}
          value={option.value}
          checked={selectedValue === option.value}
          onChange={() => handleChange(option.value)}
          disabled={option.disabled}
          label={option.label}
          description={option.description}
          size={size}
          error={index === 0 ? error : undefined}
        />
      ))}
    </div>
  )
}

RadioGroup.displayName = 'RadioGroup'
