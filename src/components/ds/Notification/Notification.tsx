'use client'

import React, { useEffect, useRef, useState } from 'react'
import {
  Bell, X, Info, CheckCircle2, AlertTriangle, AlertCircle,
  MessageSquare, CheckCheck, Inbox,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { Button } from '../Button/Button'
import { Avatar } from '../Avatar/Avatar'

// ─── Types ───────────────────────────────────────────────────────────────────

export type NotificationType = 'info' | 'success' | 'warning' | 'error' | 'message'

export interface NotificationAction {
  label:    string
  onClick:  () => void
  variant?: 'primary' | 'secondary' | 'ghost' | 'outline'
}

export interface NotificationData {
  id:              string
  type?:           NotificationType
  title:           string
  description?:    string
  timestamp?:      string            // pre-formatted, e.g. "2m ago"
  unread?:         boolean
  avatarSrc?:      string
  avatarFallback?: string
  actions?:        NotificationAction[]
}

export interface NotificationProps {
  notification: NotificationData
  onRead?:      (id: string) => void
  onDismiss?:   (id: string) => void
  className?:   string
}

// ─── Type → icon + accent ─────────────────────────────────────────────────────

const typeConfig: Record<NotificationType, { icon: React.ReactNode; chip: string; rail: string }> = {
  info:    { icon: <Info className="w-4 h-4" />,          chip: 'bg-blue-50 dark:bg-blue-500/15 text-blue-600 dark:text-blue-400',        rail: 'bg-blue-500' },
  success: { icon: <CheckCircle2 className="w-4 h-4" />,  chip: 'bg-emerald-50 dark:bg-emerald-500/15 text-emerald-600 dark:text-emerald-400', rail: 'bg-emerald-500' },
  warning: { icon: <AlertTriangle className="w-4 h-4" />, chip: 'bg-amber-50 dark:bg-amber-500/15 text-amber-600 dark:text-amber-400',    rail: 'bg-amber-500' },
  error:   { icon: <AlertCircle className="w-4 h-4" />,   chip: 'bg-red-50 dark:bg-red-500/15 text-red-600 dark:text-red-400',            rail: 'bg-red-500' },
  message: { icon: <MessageSquare className="w-4 h-4" />, chip: 'bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300',      rail: 'bg-slate-400 dark:bg-slate-500' },
}

// ─── Single notification item ──────────────────────────────────────────────────

export const Notification: React.FC<NotificationProps> = ({
  notification,
  onRead,
  onDismiss,
  className,
}) => {
  const { id, type = 'info', title, description, timestamp, unread, avatarSrc, avatarFallback, actions } = notification
  const cfg = typeConfig[type]

  return (
    <div
      className={cn(
        'group relative flex gap-3 p-3 pl-4 transition-colors duration-150',
        'hover:bg-slate-50 dark:hover:bg-slate-800/60',
        unread && 'bg-blue-50/40 dark:bg-blue-500/5',
        className,
      )}
      onClick={() => unread && onRead?.(id)}
      role="listitem"
    >
      {/* Unread accent rail */}
      {unread && (
        <span className={cn('absolute left-0 top-0 bottom-0 w-0.5', cfg.rail)} aria-hidden="true" />
      )}

      {/* Leading: avatar if provided, else type chip */}
      {avatarSrc || avatarFallback ? (
        <Avatar size="sm" src={avatarSrc} fallback={avatarFallback} className="mt-0.5 shrink-0" />
      ) : (
        <span className={cn('mt-0.5 shrink-0 w-8 h-8 rounded-full flex items-center justify-center', cfg.chip)} aria-hidden="true">
          {cfg.icon}
        </span>
      )}

      {/* Body */}
      <div className="flex-1 min-w-0">
        <div className="flex items-start gap-2">
          <p className={cn(
            'text-sm leading-snug flex-1',
            unread ? 'font-semibold text-slate-900 dark:text-slate-100' : 'font-medium text-slate-700 dark:text-slate-300',
          )}>
            {title}
          </p>
          {unread && (
            <span className="mt-1 shrink-0 w-2 h-2 rounded-full bg-blue-500" aria-label="Unread" />
          )}
        </div>

        {description && (
          <p className="mt-0.5 text-sm text-slate-500 dark:text-slate-400 leading-snug">{description}</p>
        )}

        {timestamp && (
          <p className="mt-1 text-2xs font-medium uppercase tracking-wide text-slate-400 dark:text-slate-500">
            {timestamp}
          </p>
        )}

        {actions && actions.length > 0 && (
          <div className="flex flex-wrap gap-2 mt-2.5">
            {actions.map((action, i) => (
              <Button
                key={i}
                size="xs"
                variant={action.variant ?? (i === 0 ? 'primary' : 'ghost')}
                onClick={(e) => { e.stopPropagation(); action.onClick() }}
              >
                {action.label}
              </Button>
            ))}
          </div>
        )}
      </div>

      {/* Dismiss — reveals on hover / focus */}
      {onDismiss && (
        <button
          type="button"
          onClick={(e) => { e.stopPropagation(); onDismiss(id) }}
          aria-label="Dismiss notification"
          className={cn(
            'shrink-0 h-6 w-6 -mr-1 rounded-md flex items-center justify-center',
            'text-slate-400 hover:text-slate-700 dark:hover:text-slate-200',
            'hover:bg-slate-200/70 dark:hover:bg-slate-700 transition-all',
            'opacity-0 group-hover:opacity-100 focus-visible:opacity-100',
            'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500',
          )}
        >
          <X className="w-3.5 h-3.5" />
        </button>
      )}
    </div>
  )
}

Notification.displayName = 'Notification'

// ─── Notification Center (bell + dropdown panel) ────────────────────────────────

export interface NotificationCenterProps {
  notifications: NotificationData[]
  onRead?:       (id: string) => void
  onReadAll?:    () => void
  onDismiss?:    (id: string) => void
  align?:        'left' | 'right'
  className?:    string
}

export const NotificationCenter: React.FC<NotificationCenterProps> = ({
  notifications,
  onRead,
  onReadAll,
  onDismiss,
  align = 'right',
  className,
}) => {
  const [open, setOpen] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)
  const unreadCount = notifications.filter(n => n.unread).length

  // Close on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  // Close on Escape
  useEffect(() => {
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false) }
    document.addEventListener('keydown', handler)
    return () => document.removeEventListener('keydown', handler)
  }, [])

  return (
    <div ref={containerRef} className={cn('relative inline-flex', className)}>
      {/* Bell trigger */}
      <button
        type="button"
        onClick={() => setOpen(o => !o)}
        aria-label={`Notifications${unreadCount ? `, ${unreadCount} unread` : ''}`}
        aria-haspopup="true"
        aria-expanded={open}
        className={cn(
          'relative p-2 rounded-lg transition-colors',
          'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200',
          'hover:bg-slate-100 dark:hover:bg-slate-800',
          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500',
          open && 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200',
        )}
      >
        <Bell className="w-5 h-5" />
        {unreadCount > 0 && (
          <span className="absolute top-1 right-1 flex items-center justify-center">
            <span className="absolute inline-flex h-4 w-4 rounded-full bg-red-500/40 animate-ping" />
            <span className="relative inline-flex items-center justify-center min-w-4 h-4 px-1 rounded-full bg-red-500 text-white text-2xs font-bold leading-none">
              {unreadCount > 9 ? '9+' : unreadCount}
            </span>
          </span>
        )}
      </button>

      {/* Panel */}
      {open && (
        <div
          role="list"
          aria-label="Notifications"
          className={cn(
            'absolute z-50 mt-2 w-80 sm:w-96 max-h-[26rem] flex flex-col overflow-hidden',
            'rounded-xl border border-slate-200 dark:border-slate-700',
            'bg-white dark:bg-slate-800 shadow-xl',
            'animate-slide-down origin-top',
            align === 'right' ? 'right-0' : 'left-0',
          )}
        >
          {/* Header */}
          <div className="flex items-center justify-between gap-2 px-4 py-3 border-b border-slate-200 dark:border-slate-700 shrink-0">
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">Notifications</h3>
              {unreadCount > 0 && (
                <span className="inline-flex items-center justify-center min-w-5 h-5 px-1.5 rounded-full bg-blue-500/15 text-blue-600 dark:text-blue-400 text-2xs font-bold">
                  {unreadCount}
                </span>
              )}
            </div>
            {unreadCount > 0 && onReadAll && (
              <button
                type="button"
                onClick={onReadAll}
                className={cn(
                  'inline-flex items-center gap-1.5 text-xs font-medium rounded-md px-2 py-1',
                  'text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-500/10 transition-colors',
                  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500',
                )}
              >
                <CheckCheck className="w-3.5 h-3.5" />
                Mark all read
              </button>
            )}
          </div>

          {/* List / empty state */}
          {notifications.length === 0 ? (
            <div className="flex flex-col items-center justify-center gap-2 py-12 px-4 text-center">
              <span className="w-12 h-12 rounded-full bg-slate-100 dark:bg-slate-700/50 flex items-center justify-center text-slate-400 dark:text-slate-500">
                <Inbox className="w-6 h-6" />
              </span>
              <p className="text-sm font-medium text-slate-700 dark:text-slate-300">You're all caught up</p>
              <p className="text-xs text-slate-500 dark:text-slate-400">New notifications will appear here.</p>
            </div>
          ) : (
            <div className="flex-1 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-700/60">
              {notifications.map(n => (
                <Notification
                  key={n.id}
                  notification={n}
                  onRead={onRead}
                  onDismiss={onDismiss}
                />
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  )
}

NotificationCenter.displayName = 'NotificationCenter'
