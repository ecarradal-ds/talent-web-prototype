'use client'

import React from 'react'
import { cn } from '@/lib/utils'

// ─── Types ───────────────────────────────────────────────────────────────────

export type CardVariant = 'default' | 'elevated' | 'glass' | 'outlined' | 'accent'

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?:   CardVariant
  padding?:   'none' | 'sm' | 'md' | 'lg'
  hoverable?: boolean
}

// ─── Styles ──────────────────────────────────────────────────────────────────

const variantStyles: Record<CardVariant, string> = {
  default:  'bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700',
  elevated: 'bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-lg',
  glass:    'glass',
  outlined: 'bg-transparent border border-slate-300 dark:border-slate-600',
  accent:   'bg-white dark:bg-slate-800 border border-blue-500/40 shadow-sm shadow-blue-500/10',
}

const paddingStyles = {
  none: '',
  sm:   'p-3',
  md:   'p-5',
  lg:   'p-6 sm:p-8',
}

// ─── Component ───────────────────────────────────────────────────────────────

export const Card: React.FC<CardProps> = ({
  variant   = 'default',
  padding   = 'md',
  hoverable = false,
  className,
  children,
  ...props
}) => (
  <div
    className={cn(
      'rounded-xl',
      variantStyles[variant],
      paddingStyles[padding],
      hoverable && 'transition-all duration-200 hover:border-slate-300 dark:hover:border-slate-500 hover:shadow-md hover:-translate-y-px cursor-pointer',
      className
    )}
    {...props}
  >
    {children}
  </div>
)

// ─── Sub-components ───────────────────────────────────────────────────────────

export const CardHeader: React.FC<React.HTMLAttributes<HTMLDivElement>> = ({ className, children, ...props }) => (
  <div className={cn('flex items-start justify-between gap-4 mb-4', className)} {...props}>
    {children}
  </div>
)

export const CardTitle: React.FC<React.HTMLAttributes<HTMLHeadingElement>> = ({ className, children, ...props }) => (
  <h3 className={cn('text-base font-semibold text-slate-900 dark:text-slate-100', className)} {...props}>
    {children}
  </h3>
)

export const CardDescription: React.FC<React.HTMLAttributes<HTMLParagraphElement>> = ({ className, children, ...props }) => (
  <p className={cn('text-sm text-slate-500 dark:text-slate-400', className)} {...props}>
    {children}
  </p>
)

export const CardFooter: React.FC<React.HTMLAttributes<HTMLDivElement>> = ({ className, children, ...props }) => (
  <div className={cn('flex items-center gap-3 mt-5 pt-4 border-t border-slate-200 dark:border-slate-700', className)} {...props}>
    {children}
  </div>
)
