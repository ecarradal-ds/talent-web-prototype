'use client'

import React from 'react'
import { ChevronDown } from 'lucide-react'
import { cn } from '@/lib/utils'

// ─── Types ───────────────────────────────────────────────────────────────────

export interface AccordionProps {
  type?: 'single' | 'multiple'
  defaultValue?: string | string[]
  value?: string | string[]
  onValueChange?: (value: string | string[]) => void
  children: React.ReactNode
  className?: string
}

export interface AccordionItemProps extends React.HTMLAttributes<HTMLDivElement> {
  value: string
}

export interface AccordionTriggerProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {}

export interface AccordionContentProps extends React.HTMLAttributes<HTMLDivElement> {}

// ─── Context ─────────────────────────────────────────────────────────────────

interface AccordionContextValue {
  type: 'single' | 'multiple'
  value: string[]
  onItemClick: (itemValue: string) => void
}

const AccordionContext = React.createContext<AccordionContextValue | null>(null)

const useAccordion = () => {
  const context = React.useContext(AccordionContext)
  if (!context) {
    throw new Error('Accordion components must be used within Accordion')
  }
  return context
}

interface AccordionItemContextValue {
  value: string
  isOpen: boolean
}

const AccordionItemContext = React.createContext<AccordionItemContextValue | null>(null)

const useAccordionItem = () => {
  const context = React.useContext(AccordionItemContext)
  if (!context) {
    throw new Error('AccordionTrigger and AccordionContent must be used within AccordionItem')
  }
  return context
}

// ─── Accordion Root ──────────────────────────────────────────────────────────

export const Accordion: React.FC<AccordionProps> = ({
  type = 'single',
  defaultValue,
  value: controlledValue,
  onValueChange,
  children,
  className,
}) => {
  const [internalValue, setInternalValue] = React.useState<string[]>(() => {
    if (defaultValue) {
      return Array.isArray(defaultValue) ? defaultValue : [defaultValue]
    }
    return []
  })

  const value = React.useMemo(() => {
    if (controlledValue !== undefined) {
      return Array.isArray(controlledValue) ? controlledValue : [controlledValue]
    }
    return internalValue
  }, [controlledValue, internalValue])

  const onItemClick = React.useCallback(
    (itemValue: string) => {
      let newValue: string[]

      if (type === 'single') {
        newValue = value.includes(itemValue) ? [] : [itemValue]
      } else {
        newValue = value.includes(itemValue)
          ? value.filter((v) => v !== itemValue)
          : [...value, itemValue]
      }

      setInternalValue(newValue)
      onValueChange?.(type === 'single' ? newValue[0] || '' : newValue)
    },
    [type, value, onValueChange]
  )

  return (
    <AccordionContext.Provider value={{ type, value, onItemClick }}>
      <div className={cn('space-y-2', className)}>{children}</div>
    </AccordionContext.Provider>
  )
}

Accordion.displayName = 'Accordion'

// ─── Accordion Item ──────────────────────────────────────────────────────────

export const AccordionItem = React.forwardRef<HTMLDivElement, AccordionItemProps>(
  ({ value, className, ...props }, ref) => {
    const { value: openValues } = useAccordion()
    const isOpen = openValues.includes(value)

    return (
      <AccordionItemContext.Provider value={{ value, isOpen }}>
        <div
          ref={ref}
          className={cn(
            'border border-slate-200 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 overflow-hidden',
            className
          )}
          {...props}
        />
      </AccordionItemContext.Provider>
    )
  }
)

AccordionItem.displayName = 'AccordionItem'

// ─── Accordion Trigger ───────────────────────────────────────────────────────

export const AccordionTrigger = React.forwardRef<HTMLButtonElement, AccordionTriggerProps>(
  ({ className, children, ...props }, ref) => {
    const { onItemClick } = useAccordion()
    const { value, isOpen } = useAccordionItem()

    return (
      <button
        ref={ref}
        type="button"
        onClick={() => onItemClick(value)}
        aria-expanded={isOpen}
        className={cn(
          'flex w-full items-center justify-between px-4 py-3 text-left',
          'text-sm font-medium text-slate-900 dark:text-slate-100',
          'hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors',
          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500',
          className
        )}
        {...props}
      >
        {children}
        <ChevronDown
          className={cn(
            'w-4 h-4 shrink-0 text-slate-400 transition-transform duration-200',
            isOpen && 'rotate-180'
          )}
          aria-hidden="true"
        />
      </button>
    )
  }
)

AccordionTrigger.displayName = 'AccordionTrigger'

// ─── Accordion Content ───────────────────────────────────────────────────────

export const AccordionContent = React.forwardRef<HTMLDivElement, AccordionContentProps>(
  ({ className, ...props }, ref) => {
    const { isOpen } = useAccordionItem()

    if (!isOpen) return null

    return (
      <div
        ref={ref}
        role="region"
        className={cn(
          'px-4 pb-3 pt-0 text-sm text-slate-600 dark:text-slate-300',
          'animate-in slide-in-from-top-1 duration-200',
          className
        )}
        {...props}
      />
    )
  }
)

AccordionContent.displayName = 'AccordionContent'
