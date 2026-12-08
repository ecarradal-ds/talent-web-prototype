'use client'

import React from 'react'
import { cn } from '@/lib/utils'
import { TrendingUp, TrendingDown, Minus } from 'lucide-react'

// ─── Types ───────────────────────────────────────────────────────────────────

export interface StatProps {
  label:       string
  value:       string | number
  trend?:      number    // % change, positive or negative
  icon?:       React.ReactNode
  suffix?:     string
  className?:  string
}

// ─── Component ───────────────────────────────────────────────────────────────

export const Stat: React.FC<StatProps> = ({
  label,
  value,
  trend,
  icon,
  suffix,
  className,
}) => {
  const trendPositive = trend !== undefined && trend > 0
  const trendNegative = trend !== undefined && trend < 0
  const trendNeutral  = trend !== undefined && trend === 0

  return (
    <div className={cn('ds-card flex flex-col gap-3', className)}>
      {/* Header */}
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">{label}</span>
        {icon && (
          <span className="w-8 h-8 flex items-center justify-center rounded-lg bg-blue-500/15 text-blue-500 dark:text-blue-400">
            {icon}
          </span>
        )}
      </div>

      {/* Value */}
      <div className="flex flex-wrap items-end justify-between gap-x-2 gap-y-1.5">
        <p className="min-w-0 text-2xl sm:text-3xl font-bold text-slate-900 dark:text-slate-100 tabular-nums truncate">
          {value}
          {suffix && <span className="text-sm font-medium text-slate-500 dark:text-slate-400 ml-1">{suffix}</span>}
        </p>

        {trend !== undefined && (
          <span
            className={cn(
              'inline-flex shrink-0 items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-md whitespace-nowrap',
              trendPositive && 'bg-emerald-50 dark:bg-emerald-500/15 text-emerald-600 dark:text-emerald-400',
              trendNegative && 'bg-red-50 dark:bg-red-500/15 text-red-600 dark:text-red-400',
              trendNeutral  && 'bg-slate-100 dark:bg-slate-700 text-slate-500 dark:text-slate-400',
            )}
          >
            {trendPositive && <TrendingUp  className="w-3 h-3" aria-hidden="true" />}
            {trendNegative && <TrendingDown className="w-3 h-3" aria-hidden="true" />}
            {trendNeutral  && <Minus className="w-3 h-3" aria-hidden="true" />}
            {Math.abs(trend)}%
          </span>
        )}
      </div>
    </div>
  )
}
