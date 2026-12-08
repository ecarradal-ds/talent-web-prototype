'use client'

import React from 'react'
import { cn } from '@/lib/utils'

// ─── Types ───────────────────────────────────────────────────────────────────

export interface TabsProps {
  defaultValue?: string
  value?: string
  onValueChange?: (value: string) => void
  children: React.ReactNode
  className?: string
}

export interface TabsListProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'default' | 'pills'
}

export interface TabsTriggerProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  value: string
}

export interface TabsContentProps extends React.HTMLAttributes<HTMLDivElement> {
  value: string
}

// ─── Context ─────────────────────────────────────────────────────────────────

interface TabsContextValue {
  value: string
  onValueChange: (value: string) => void
}

const TabsContext = React.createContext<TabsContextValue | null>(null)
// La variante vive en TabsList; los triggers la leen para pintarse como pestaña o como píldora.
const TabsVariantContext = React.createContext<'default' | 'pills'>('default')

const useTabs = () => {
  const context = React.useContext(TabsContext)
  if (!context) {
    throw new Error('Tabs components must be used within Tabs')
  }
  return context
}

// ─── Tabs Root ───────────────────────────────────────────────────────────────

export const Tabs: React.FC<TabsProps> = ({
  defaultValue,
  value: controlledValue,
  onValueChange,
  children,
  className,
}) => {
  const [internalValue, setInternalValue] = React.useState(defaultValue || '')

  const value = controlledValue !== undefined ? controlledValue : internalValue
  const handleValueChange = (newValue: string) => {
    setInternalValue(newValue)
    onValueChange?.(newValue)
  }

  return (
    <TabsContext.Provider value={{ value, onValueChange: handleValueChange }}>
      <div className={className}>{children}</div>
    </TabsContext.Provider>
  )
}

Tabs.displayName = 'Tabs'

// ─── Tabs List ───────────────────────────────────────────────────────────────

export const TabsList = React.forwardRef<HTMLDivElement, TabsListProps>(
  ({ variant = 'default', className, ...props }, ref) => {
    return (
      <TabsVariantContext.Provider value={variant}>
        <div
          ref={ref}
          role="tablist"
          className={cn(
            'inline-flex items-center gap-1',
            variant === 'default' && 'border-b border-slate-200 dark:border-slate-700',
            variant === 'pills' && 'bg-slate-100 dark:bg-slate-800 p-1 rounded-lg',
            className
          )}
          {...props}
        />
      </TabsVariantContext.Provider>
    )
  }
)

TabsList.displayName = 'TabsList'

// ─── Tabs Trigger ────────────────────────────────────────────────────────────

export const TabsTrigger = React.forwardRef<HTMLButtonElement, TabsTriggerProps>(
  ({ value, className, ...props }, ref) => {
    const { value: selectedValue, onValueChange } = useTabs()
    const isSelected = selectedValue === value
    const pills = React.useContext(TabsVariantContext) === 'pills'

    return (
      <button
        ref={ref}
        role="tab"
        type="button"
        aria-selected={isSelected}
        onClick={() => onValueChange(value)}
        className={cn(
          'inline-flex items-center justify-center px-4 py-2 text-sm font-medium',
          'transition-all duration-150',
          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-900',
          'disabled:opacity-40 disabled:pointer-events-none',
          pills
            ? cn(
                'rounded-md px-3 py-1.5',
                isSelected
                  ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100 shadow-sm'
                  : 'text-slate-500 dark:text-slate-400 hover:bg-white/70 hover:text-slate-800 dark:hover:bg-slate-700/60 dark:hover:text-slate-100',
              )
            : cn(
                !className?.includes('rounded') && 'rounded-t-lg',
                isSelected
                  ? 'text-blue-500 dark:text-blue-400 border-b-2 border-blue-500'
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-100 border-b-2 border-transparent hover:border-slate-300 dark:hover:border-slate-600',
              ),
          className
        )}
        {...props}
      />
    )
  }
)

TabsTrigger.displayName = 'TabsTrigger'

// ─── Tabs Content ────────────────────────────────────────────────────────────

export const TabsContent = React.forwardRef<HTMLDivElement, TabsContentProps>(
  ({ value, className, ...props }, ref) => {
    const { value: selectedValue } = useTabs()
    const isSelected = selectedValue === value

    if (!isSelected) return null

    return (
      <div
        ref={ref}
        role="tabpanel"
        className={cn('mt-4 focus-visible:outline-none', className)}
        {...props}
      />
    )
  }
)

TabsContent.displayName = 'TabsContent'
