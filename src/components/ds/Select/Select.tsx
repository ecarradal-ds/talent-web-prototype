'use client'

import React from 'react'
import { createPortal } from 'react-dom'
import { Check, ChevronDown } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useAnchoredMenu } from '@/lib/useAnchoredMenu'

// ─── Types ───────────────────────────────────────────────────────────────────

export interface SelectOption {
  value: string
  label: string
  disabled?: boolean
}

export interface SelectProps {
  options: SelectOption[]
  value?: string
  defaultValue?: string
  onChange?: (value: string) => void
  placeholder?: string
  label?: string
  error?: string
  disabled?: boolean
  required?: boolean
  className?: string
  id?: string
}

// ─── Component ───────────────────────────────────────────────────────────────

export const Select = React.forwardRef<HTMLDivElement, SelectProps>(
  (
    {
      options,
      value: controlledValue,
      defaultValue,
      onChange,
      placeholder = 'Select an option',
      label,
      error,
      disabled,
      required,
      className,
      id,
    },
    ref
  ) => {
    const [isOpen, setIsOpen] = React.useState(false)
    const [internalValue, setInternalValue] = React.useState(controlledValue || defaultValue || '')
    const close = React.useCallback(() => setIsOpen(false), [])
    const { anchorRef, menuRef, pos } = useAnchoredMenu(isOpen, close)

    const value = controlledValue !== undefined ? controlledValue : internalValue

    const selectedOption = options.find((opt) => opt.value === value)

    const handleSelect = (optionValue: string) => {
      setInternalValue(optionValue)
      onChange?.(optionValue)
      setIsOpen(false)
    }

    const menu = pos && (
      <ul
        ref={menuRef as React.RefObject<HTMLUListElement>}
        role="listbox"
        style={{
          position: 'fixed',
          top: pos.top,
          left: pos.left,
          width: pos.width,
          maxHeight: pos.maxHeight,
          transform: pos.placement === 'top' ? 'translateY(-100%)' : undefined,
        }}
        className={cn(
          'z-[9999] py-1 rounded-lg border shadow-lg overflow-auto',
          'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700',
          pos.placement === 'bottom' && 'animate-slide-down',
        )}
      >
        {options.map((option) => {
          const isSelected = option.value === value
          return (
            <li
              key={option.value}
              role="option"
              aria-selected={isSelected}
              onClick={() => !option.disabled && handleSelect(option.value)}
              className={cn(
                'flex items-center justify-between px-3 py-2 text-sm cursor-pointer',
                'transition-colors',
                option.disabled
                  ? 'opacity-40 cursor-not-allowed'
                  : 'hover:bg-slate-100 dark:hover:bg-slate-700',
                isSelected && 'text-blue-500 dark:text-blue-400',
              )}
            >
              <span>{option.label}</span>
              {isSelected && <Check className="w-4 h-4" aria-hidden="true" />}
            </li>
          )
        })}
      </ul>
    )

    return (
      <div ref={ref} className={cn('w-full', className)}>
        {label && (
          <label htmlFor={id} className="block text-sm font-medium text-slate-900 dark:text-slate-100 mb-1.5">
            {label}
            {required && (
              <span className="text-blue-500 dark:text-blue-400 ml-1" aria-label="required">
                *
              </span>
            )}
          </label>
        )}

        <div className="relative">
          <button
            id={id}
            ref={anchorRef as React.RefObject<HTMLButtonElement>}
            type="button"
            onClick={() => !disabled && setIsOpen(!isOpen)}
            disabled={disabled}
            aria-haspopup="listbox"
            aria-expanded={isOpen}
            className={cn(
              'w-full flex items-center justify-between px-3 py-2 rounded-lg border text-sm text-left',
              'bg-white dark:bg-slate-800 border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100',
              'hover:border-slate-400 dark:hover:border-slate-600 transition-colors',
              'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500',
              'disabled:opacity-40 disabled:cursor-not-allowed',
              error && 'border-red-400 focus-visible:ring-red-400',
              isOpen && 'ring-2 ring-blue-500 border-transparent'
            )}
          >
            <span className={cn(!selectedOption && 'text-slate-400 dark:text-slate-500')}>
              {selectedOption ? selectedOption.label : placeholder}
            </span>
            <ChevronDown
              className={cn(
                'w-4 h-4 text-slate-400 transition-transform',
                isOpen && 'rotate-180'
              )}
              aria-hidden="true"
            />
          </button>

          {isOpen && typeof document !== 'undefined' && createPortal(menu, document.body)}
        </div>

        {error && (
          <p className="text-sm text-red-500 dark:text-red-400 mt-1.5 animate-fade-in" role="alert">
            {error}
          </p>
        )}
      </div>
    )
  }
)

Select.displayName = 'Select'
