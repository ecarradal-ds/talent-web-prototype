'use client'

import React from 'react'
import { cn } from '@/lib/utils'

// ─── Types ───────────────────────────────────────────────────────────────────

export interface SkeletonProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'text' | 'circular' | 'rectangular'
  width?: string | number
  height?: string | number
  animation?: 'pulse' | 'wave' | 'none'
}

// ─── Component ───────────────────────────────────────────────────────────────

export const Skeleton = React.forwardRef<HTMLDivElement, SkeletonProps>(
  (
    {
      variant = 'rectangular',
      width,
      height,
      animation = 'pulse',
      className,
      style,
      ...props
    },
    ref
  ) => {
    const variantClass = {
      text: 'rounded',
      circular: 'rounded-full',
      rectangular: 'rounded-lg',
    }[variant]

    const animationClass = {
      pulse: 'animate-pulse',
      wave: 'animate-shimmer bg-gradient-to-r from-slate-200 via-slate-100 to-slate-200 dark:from-slate-800 dark:via-slate-700 dark:to-slate-800 bg-[length:200%_100%]',
      none: '',
    }[animation]

    return (
      <div
        ref={ref}
        className={cn(
          'bg-slate-200 dark:bg-slate-800',
          variantClass,
          animationClass,
          className
        )}
        style={{
          width: typeof width === 'number' ? `${width}px` : width,
          height: typeof height === 'number' ? `${height}px` : height,
          ...style,
        }}
        aria-live="polite"
        aria-busy="true"
        {...props}
      />
    )
  }
)

Skeleton.displayName = 'Skeleton'
