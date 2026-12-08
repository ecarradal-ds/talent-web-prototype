'use client'

import React, { useState, useCallback } from 'react'
import { createPortal } from 'react-dom'
import { cn } from '@/lib/utils'
import { useAnchoredMenu } from '@/lib/useAnchoredMenu'
import { ChevronDown, Check, Minus, Plus } from 'lucide-react'

// ─── Types ───────────────────────────────────────────────────────────────────

export interface DropdownOption {
  value:     string
  label:     string
  disabled?: boolean
  icon?:     React.ReactNode
  group?:    string
}

export interface DropdownCreateNewConfig {
  /** Label for the action row — defaults to "Create new +" */
  label?: string
  /** If a string, navigates to that URL (opens in same tab). If a React component/node, renders it in a portal/modal when clicked. */
  action: string | (() => void)
  /** Optional icon for the action row */
  icon?: React.ReactNode
}

export type DropdownSize = 'sm' | 'md' | 'lg'

export interface DropdownProps {
  options:      DropdownOption[]
  value?:       string | null
  onChange:     (value: string) => void
  placeholder?: string
  disabled?:    boolean
  size?:        DropdownSize
  label?:       string
  error?:       string
  id?:          string
  className?:   string
  /** Renders as multi-select. value becomes a comma-joined string. */
  multiple?:    boolean
  /** Show a "Select all" row (multi-select only). Defaults to true. */
  selectAll?:   boolean
  required?:    boolean
  /** Renders a "Create new +" action as the first item. Ideal for quick-access to create the entity being selected (e.g. a new warehouse, carrier, client). */
  createNew?:   DropdownCreateNewConfig
}

// ─── Sizes ───────────────────────────────────────────────────────────────────

const triggerSize: Record<DropdownSize, string> = {
  sm: 'h-8  px-3 text-xs  rounded-md',
  md: 'h-10 px-3 text-sm  rounded-lg',
  lg: 'h-12 px-4 text-base rounded-xl',
}

// ─── Component ───────────────────────────────────────────────────────────────

export const Dropdown: React.FC<DropdownProps> = ({
  options,
  value,
  onChange,
  placeholder = 'Select an option',
  disabled    = false,
  size        = 'md',
  label,
  error,
  id,
  className,
  multiple    = false,
  selectAll   = true,
  required    = false,
  createNew,
}) => {
  const [open, setOpen] = useState(false)
  const close = useCallback(() => setOpen(false), [])
  const { anchorRef, menuRef, pos } = useAnchoredMenu(open, close)
  const triggerId = id || `dd-${React.useId()}`

  const selectedValues = multiple
    ? (value ? value.split(',').filter(Boolean) : [])
    : value ? [value] : []

  const selectableValues = options.filter(o => !o.disabled).map(o => o.value)
  const allSelected = multiple &&
    selectableValues.length > 0 &&
    selectableValues.every(v => selectedValues.includes(v))
  const someSelected = multiple && selectedValues.length > 0 && !allSelected

  const selectedLabels = options
    .filter(o => selectedValues.includes(o.value))
    .map(o => o.label)

  const displayLabel = (() => {
    if (!selectedLabels.length) return placeholder
    if (multiple) {
      if (allSelected) return 'All selected'
      if (selectedLabels.length > 2) return `${selectedLabels.length} selected`
    }
    return selectedLabels.join(', ')
  })()

  const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
    if (e.key === 'Escape') setOpen(false)
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setOpen(o => !o) }
  }, [])

  const handleSelect = (optValue: string) => {
    if (multiple) {
      const next = selectedValues.includes(optValue)
        ? selectedValues.filter(v => v !== optValue)
        : [...selectedValues, optValue]
      onChange(next.join(','))
    } else {
      onChange(optValue)
      setOpen(false)
    }
  }

  const handleSelectAll = () => {
    onChange(allSelected ? '' : selectableValues.join(','))
  }

  const handleCreateNew = () => {
    setOpen(false)
    if (!createNew) return
    if (typeof createNew.action === 'string') {
      window.location.href = createNew.action
    } else {
      createNew.action()
    }
  }

  const groups = Array.from(new Set(options.map(o => o.group || '__none__')))

  const menu = pos && (
    <ul
      ref={menuRef as React.RefObject<HTMLUListElement>}
      role="listbox"
      aria-multiselectable={multiple}
      style={{
        position: 'fixed',
        top: pos.top,
        left: pos.left,
        width: pos.width,
        maxHeight: pos.maxHeight,
        transform: pos.placement === 'top' ? 'translateY(-100%)' : undefined,
      }}
      className={cn(
        'z-[9999] overflow-auto py-1',
        'bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl shadow-xl',
        pos.placement === 'bottom' && 'animate-slide-down',
      )}
    >
      {/* Create new action row */}
      {createNew && (
        <>
          <li
            role="option"
            aria-selected={false}
            onClick={handleCreateNew}
            className={cn(
              'flex items-center gap-2 px-3 py-2 text-sm cursor-pointer font-medium',
              'text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-500/10',
              'transition-colors duration-100',
            )}
          >
            {createNew.icon || <Plus className="w-4 h-4 shrink-0" aria-hidden="true" />}
            <span className="flex-1">{createNew.label || 'Create new +'}</span>
          </li>
          <li role="separator" className="my-1 border-t border-slate-100 dark:border-slate-700/60" />
        </>
      )}

      {multiple && selectAll && selectableValues.length > 0 && (
        <>
          <li
            role="option"
            aria-selected={allSelected}
            onClick={handleSelectAll}
            className={cn(
              'flex items-center gap-2 px-3 py-2 text-sm cursor-pointer font-medium',
              'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700',
            )}
          >
            <Checkbox checked={allSelected} indeterminate={someSelected} />
            <span className="flex-1">Select all</span>
            <span className="text-2xs text-slate-400 tabular-nums">
              {selectedValues.length}/{selectableValues.length}
            </span>
          </li>
          <li role="separator" className="my-1 border-t border-slate-100 dark:border-slate-700/60" />
        </>
      )}

      {groups.map(group => {
        const groupOptions = options.filter(o => (o.group || '__none__') === group)
        return (
          <React.Fragment key={group}>
            {group !== '__none__' && (
              <li className="px-3 py-1.5 text-2xs font-semibold tracking-wider text-slate-500 uppercase">
                {group}
              </li>
            )}
            {groupOptions.map(opt => {
              const isSelected = selectedValues.includes(opt.value)
              return (
                <li
                  key={opt.value}
                  role="option"
                  aria-selected={isSelected}
                  aria-disabled={opt.disabled}
                  onClick={() => !opt.disabled && handleSelect(opt.value)}
                  className={cn(
                    'flex items-center gap-2 px-3 py-2 text-sm cursor-pointer transition-colors duration-100',
                    opt.disabled
                      ? 'opacity-40 cursor-not-allowed'
                      : isSelected
                        ? 'bg-blue-50 dark:bg-blue-500/20 text-blue-600 dark:text-blue-300'
                        : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700',
                  )}
                >
                  {multiple && <Checkbox checked={isSelected} />}
                  {opt.icon && <span className="shrink-0 text-slate-400">{opt.icon}</span>}
                  <span className="flex-1">{opt.label}</span>
                  {!multiple && isSelected && (
                    <Check className="w-3.5 h-3.5 text-blue-400 shrink-0" aria-hidden="true" />
                  )}
                </li>
              )
            })}
          </React.Fragment>
        )
      })}
    </ul>
  )

  return (
    <div className={cn('relative w-full', className)}>
      {label && (
        <label htmlFor={triggerId} className="ds-label">
          {label}
          {required && (
            <span className="text-blue-500 dark:text-blue-400 ml-1" aria-label="required">
              *
            </span>
          )}
        </label>
      )}

      {/* Trigger */}
      <button
        id={triggerId}
        ref={anchorRef as React.RefObject<HTMLButtonElement>}
        type="button"
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={open}
        onKeyDown={handleKeyDown}
        onClick={() => setOpen(o => !o)}
        className={cn(
          'w-full flex items-center justify-between gap-2',
          'bg-white dark:bg-slate-800 border text-left',
          'transition-colors duration-150',
          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500',
          'disabled:opacity-40 disabled:cursor-not-allowed',
          error ? 'border-red-500' : open ? 'border-blue-500' : 'border-slate-300 dark:border-slate-600 hover:border-slate-400 dark:hover:border-slate-500',
          triggerSize[size],
        )}
      >
        <span className={cn('truncate', selectedLabels.length ? 'text-slate-900 dark:text-slate-100' : 'text-slate-400 dark:text-slate-500')}>
          {displayLabel}
        </span>
        <ChevronDown
          aria-hidden="true"
          className={cn('w-4 h-4 text-slate-400 shrink-0 transition-transform duration-150', open && 'rotate-180')}
        />
      </button>

      {error && <p className="mt-1 text-xs text-red-500 dark:text-red-400 animate-fade-in">{error}</p>}

      {open && typeof document !== 'undefined' && createPortal(menu, document.body)}
    </div>
  )
}

// ─── Inline checkbox indicator (visual only) ──────────────────────────────────

function Checkbox({ checked, indeterminate }: { checked: boolean; indeterminate?: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        'shrink-0 flex items-center justify-center w-4 h-4 rounded border transition-colors',
        checked || indeterminate
          ? 'bg-blue-500 border-blue-500 text-white'
          : 'bg-white dark:bg-slate-800 border-slate-300 dark:border-slate-600',
      )}
    >
      {indeterminate
        ? <Minus className="w-3 h-3" strokeWidth={3} />
        : checked
          ? <Check className="w-3 h-3" strokeWidth={3} />
          : null}
    </span>
  )
}
