'use client'

import React from 'react'
import { User } from 'lucide-react'
import { cn } from '@/lib/utils'

// ─── Types ───────────────────────────────────────────────────────────────────

export type AvatarSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl'

export interface AvatarProps extends React.HTMLAttributes<HTMLDivElement> {
  src?: string
  alt?: string
  size?: AvatarSize
  fallback?: string
  status?: 'online' | 'offline' | 'away' | 'busy'
}

// ─── Styles ──────────────────────────────────────────────────────────────────

const sizeStyles: Record<AvatarSize, string> = {
  xs: 'w-6 h-6 text-xs',
  sm: 'w-8 h-8 text-sm',
  md: 'w-10 h-10 text-base',
  lg: 'w-12 h-12 text-lg',
  xl: 'w-16 h-16 text-xl',
}

const statusColors = {
  online: 'bg-emerald-400',
  offline: 'bg-slate-500',
  away: 'bg-amber-400',
  busy: 'bg-red-400',
}

const statusSizes: Record<AvatarSize, string> = {
  xs: 'w-1.5 h-1.5',
  sm: 'w-2 h-2',
  md: 'w-2.5 h-2.5',
  lg: 'w-3 h-3',
  xl: 'w-4 h-4',
}

// ─── Component ───────────────────────────────────────────────────────────────

export const Avatar = React.forwardRef<HTMLDivElement, AvatarProps>(
  (
    {
      src,
      alt = 'Avatar',
      size = 'md',
      fallback,
      status,
      className,
      ...props
    },
    ref
  ) => {
    const [imageError, setImageError] = React.useState(false)
    const [imageLoaded, setImageLoaded] = React.useState(false)

    const showImage = src && !imageError
    const initials = fallback
      ? fallback
          .split(' ')
          .map((word) => word[0])
          .join('')
          .toUpperCase()
          .slice(0, 2)
      : null

    return (
      <div
        ref={ref}
        className={cn('relative inline-flex shrink-0', className)}
        {...props}
      >
        <div
          className={cn(
            'relative flex items-center justify-center rounded-full overflow-hidden',
            'bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300 font-medium',
            'ring-2 ring-white dark:ring-slate-800',
            sizeStyles[size]
          )}
        >
          {showImage ? (
            <>
              {!imageLoaded && (
                <div className="absolute inset-0 bg-slate-200 dark:bg-slate-700 animate-pulse" />
              )}
              <img
                src={src}
                alt={alt}
                onError={() => setImageError(true)}
                onLoad={() => setImageLoaded(true)}
                className={cn(
                  'w-full h-full object-cover',
                  !imageLoaded && 'opacity-0'
                )}
              />
            </>
          ) : initials ? (
            <span>{initials}</span>
          ) : (
            <User className="w-[60%] h-[60%]" />
          )}
        </div>

        {status && (
          <span
            className={cn(
              'absolute bottom-0 right-0 rounded-full ring-2 ring-white dark:ring-slate-900',
              statusColors[status],
              statusSizes[size]
            )}
            aria-label={`Status: ${status}`}
          />
        )}
      </div>
    )
  }
)

Avatar.displayName = 'Avatar'

// ─── Avatar Group ────────────────────────────────────────────────────────────

export interface AvatarGroupProps extends React.HTMLAttributes<HTMLDivElement> {
  max?: number
  size?: AvatarSize
}

export const AvatarGroup: React.FC<AvatarGroupProps> = ({
  max = 3,
  size = 'md',
  className,
  children,
  ...props
}) => {
  const childArray = React.Children.toArray(children)
  const visibleChildren = childArray.slice(0, max)
  const hiddenCount = childArray.length - max

  return (
    <div
      className={cn('flex items-center -space-x-2', className)}
      {...props}
    >
      {visibleChildren}
      {hiddenCount > 0 && (
        <div
          className={cn(
            'relative flex items-center justify-center rounded-full',
            'bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300 font-medium ring-2 ring-white dark:ring-slate-900',
            sizeStyles[size]
          )}
        >
          <span className="text-xs">+{hiddenCount}</span>
        </div>
      )}
    </div>
  )
}

AvatarGroup.displayName = 'AvatarGroup'
