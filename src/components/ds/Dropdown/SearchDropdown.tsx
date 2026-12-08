'use client'

import React, { useState, useCallback, useRef, useEffect, useMemo } from 'react'
import { createPortal } from 'react-dom'
import { cn } from '@/lib/utils'
import { useAnchoredMenu } from '@/lib/useAnchoredMenu'
import { ChevronDown, Check, Search, Loader2, Plus } from 'lucide-react'
import type { DropdownOption, DropdownSize, DropdownCreateNewConfig } from './Dropdown'

// ─── Types ───────────────────────────────────────────────────────────────────

export type SearchMode = 'local' | 'remote'

export interface SearchDropdownRemoteConfig {
  /** Async function that fetches options. Receives the search query and pagination params. */
  fetchOptions: (params: SearchFetchParams) => Promise<SearchFetchResult>
  /** Debounce delay in ms before sending a query. Defaults to 300. */
  debounce?: number
  /** Minimum characters before triggering a search. Defaults to 0 (search on open). */
  minChars?: number
}

export interface SearchFetchParams {
  /** The current search query string */
  query: string
  /** Current page (0-indexed). For infinite scroll or "load more" patterns. */
  page: number
  /** Items per page. Defaults to 20. */
  pageSize: number
}

export interface SearchFetchResult {
  /** The options returned from the endpoint */
  options: DropdownOption[]
  /** Total count of results available (for pagination). If omitted, "load more" is hidden. */
  totalCount?: number
  /** Whether there are more pages to load. Can be derived from totalCount or explicitly set. */
  hasMore?: boolean
}

export interface SearchDropdownProps {
  /** Pre-loaded options (used for local mode, or as initial options for remote mode). */
  options?:      DropdownOption[]
  value?:        string | null
  onChange:      (value: string, option?: DropdownOption) => void
  placeholder?:  string
  /** Placeholder inside the search input. Defaults to "Search..." */
  searchPlaceholder?: string
  disabled?:     boolean
  size?:         DropdownSize
  label?:        string
  error?:        string
  id?:           string
  className?:    string
  required?:     boolean
  /** Search mode: 'local' filters the provided options client-side; 'remote' calls fetchOptions. Defaults to 'local'. */
  mode?:         SearchMode
  /** Remote search configuration. Required when mode='remote'. */
  remote?:       SearchDropdownRemoteConfig
  /** Number of items per page for remote mode. Defaults to 20. */
  pageSize?:     number
  /** "Create new +" action at the top of the menu */
  createNew?:    DropdownCreateNewConfig
  /** Show the total count of results. Defaults to true in remote mode. */
  showCount?:    boolean
  /** Message shown when no results match. Defaults to "No results found". */
  emptyMessage?: string
  /** Message shown while loading. Defaults to "Loading..." */
  loadingMessage?: string
}

// ─── Sizes ───────────────────────────────────────────────────────────────────

const triggerSize: Record<DropdownSize, string> = {
  sm: 'h-8  px-3 text-xs  rounded-md',
  md: 'h-10 px-3 text-sm  rounded-lg',
  lg: 'h-12 px-4 text-base rounded-xl',
}

// ─── Component ───────────────────────────────────────────────────────────────

export const SearchDropdown: React.FC<SearchDropdownProps> = ({
  options: propOptions = [],
  value,
  onChange,
  placeholder       = 'Select an option',
  searchPlaceholder = 'Search...',
  disabled          = false,
  size              = 'md',
  label,
  error,
  id,
  className,
  required          = false,
  mode              = 'local',
  remote,
  pageSize          = 20,
  createNew,
  showCount,
  emptyMessage      = 'No results found',
  loadingMessage    = 'Loading...',
}) => {
  const [open, setOpen]             = useState(false)
  const [query, setQuery]           = useState('')
  const [loading, setLoading]       = useState(false)
  const [remoteOptions, setRemoteOptions] = useState<DropdownOption[]>([])
  const [page, setPage]             = useState(0)
  const [totalCount, setTotalCount] = useState<number | undefined>(undefined)
  const [hasMore, setHasMore]       = useState(false)

  const close = useCallback(() => { setOpen(false); setQuery('') }, [])
  const { anchorRef, menuRef, pos } = useAnchoredMenu(open, close)
  const triggerId = id || `sdd-${React.useId()}`
  const inputRef  = useRef<HTMLInputElement>(null)
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  // Determine effective show count
  const effectiveShowCount = showCount ?? (mode === 'remote')

  // ─── Local filtering ────────────────────────────────────────────────────────

  const filteredLocal = useMemo(() => {
    if (mode !== 'local' || !query.trim()) return propOptions
    const q = query.toLowerCase().trim()
    return propOptions.filter(o =>
      o.label.toLowerCase().includes(q) ||
      o.value.toLowerCase().includes(q)
    )
  }, [mode, propOptions, query])

  // ─── Remote fetching ────────────────────────────────────────────────────────

  const fetchRemote = useCallback(async (searchQuery: string, pageNum: number, append: boolean) => {
    if (mode !== 'remote' || !remote) return
    const minChars = remote.minChars ?? 0
    if (searchQuery.length < minChars) {
      setRemoteOptions([])
      setTotalCount(undefined)
      setHasMore(false)
      return
    }

    setLoading(true)
    try {
      const result = await remote.fetchOptions({
        query: searchQuery,
        page: pageNum,
        pageSize,
      })
      if (append) {
        setRemoteOptions(prev => [...prev, ...result.options])
      } else {
        setRemoteOptions(result.options)
      }
      setTotalCount(result.totalCount)
      setHasMore(result.hasMore ?? (result.totalCount != null
        ? (pageNum + 1) * pageSize < result.totalCount
        : false))
    } catch {
      // Silently handle errors — options stay as they were
    } finally {
      setLoading(false)
    }
  }, [mode, remote, pageSize])

  // Debounced search trigger
  useEffect(() => {
    if (!open || mode !== 'remote') return
    if (debounceRef.current) clearTimeout(debounceRef.current)

    const delay = remote?.debounce ?? 300
    debounceRef.current = setTimeout(() => {
      setPage(0)
      fetchRemote(query, 0, false)
    }, delay)

    return () => { if (debounceRef.current) clearTimeout(debounceRef.current) }
  }, [query, open, mode, fetchRemote, remote?.debounce])

  // Initial fetch on open (remote mode)
  useEffect(() => {
    if (open && mode === 'remote' && remoteOptions.length === 0 && !loading) {
      fetchRemote('', 0, false)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open])

  // Focus the search input when menu opens
  useEffect(() => {
    if (open) {
      setTimeout(() => inputRef.current?.focus(), 50)
    }
  }, [open])

  // ─── Derived state ──────────────────────────────────────────────────────────

  const displayOptions = mode === 'local' ? filteredLocal : remoteOptions
  const selectedOption = [...propOptions, ...remoteOptions].find(o => o.value === value)
  const displayLabel = selectedOption?.label || placeholder

  // ─── Handlers ───────────────────────────────────────────────────────────────

  const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
    if (e.key === 'Escape') close()
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setOpen(o => !o) }
  }, [close])

  const handleSelect = (opt: DropdownOption) => {
    onChange(opt.value, opt)
    close()
  }

  const handleLoadMore = () => {
    const nextPage = page + 1
    setPage(nextPage)
    fetchRemote(query, nextPage, true)
  }

  const handleCreateNew = () => {
    close()
    if (!createNew) return
    if (typeof createNew.action === 'string') {
      window.location.href = createNew.action
    } else {
      createNew.action()
    }
  }

  // ─── Menu ───────────────────────────────────────────────────────────────────

  const menu = pos && (
    <div
      ref={menuRef as React.RefObject<HTMLDivElement>}
      style={{
        position: 'fixed',
        top: pos.top,
        left: pos.left,
        width: pos.width,
        maxHeight: pos.maxHeight,
        transform: pos.placement === 'top' ? 'translateY(-100%)' : undefined,
      }}
      className={cn(
        'z-[9999] flex flex-col',
        'bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl shadow-xl',
        pos.placement === 'bottom' && 'animate-slide-down',
      )}
    >
      {/* Search input */}
      <div className="px-2 pt-2 pb-1 border-b border-slate-100 dark:border-slate-700/60">
        <div className="relative">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder={searchPlaceholder}
            className={cn(
              'w-full pl-8 pr-3 py-1.5 text-sm rounded-lg',
              'bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700',
              'text-slate-900 dark:text-slate-100 placeholder:text-slate-400',
              'focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500',
              'transition-colors duration-150',
            )}
            aria-label="Buscar opciones"
          />
          {loading && (
            <Loader2 className="absolute right-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400 animate-spin" aria-hidden="true" />
          )}
        </div>
      </div>

      {/* Options list */}
      <ul role="listbox" className="overflow-auto flex-1 py-1" style={{ maxHeight: (pos.maxHeight ?? 260) - 52 }}>
        {/* Create new action */}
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

        {/* Loading state */}
        {loading && displayOptions.length === 0 && (
          <li className="flex items-center justify-center gap-2 px-3 py-4 text-sm text-slate-400">
            <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
            {loadingMessage}
          </li>
        )}

        {/* Empty state */}
        {!loading && displayOptions.length === 0 && (
          <li className="px-3 py-4 text-sm text-center text-slate-400">
            {emptyMessage}
          </li>
        )}

        {/* Options */}
        {displayOptions.map(opt => {
          const isSelected = opt.value === value
          return (
            <li
              key={opt.value}
              role="option"
              aria-selected={isSelected}
              aria-disabled={opt.disabled}
              onClick={() => !opt.disabled && handleSelect(opt)}
              className={cn(
                'flex items-center gap-2 px-3 py-2 text-sm cursor-pointer transition-colors duration-100',
                opt.disabled
                  ? 'opacity-40 cursor-not-allowed'
                  : isSelected
                    ? 'bg-blue-50 dark:bg-blue-500/20 text-blue-600 dark:text-blue-300'
                    : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700',
              )}
            >
              {opt.icon && <span className="shrink-0 text-slate-400">{opt.icon}</span>}
              <span className="flex-1">{opt.label}</span>
              {isSelected && (
                <Check className="w-3.5 h-3.5 text-blue-400 shrink-0" aria-hidden="true" />
              )}
            </li>
          )
        })}

        {/* Load more */}
        {hasMore && !loading && (
          <li
            role="option"
            aria-selected={false}
            onClick={handleLoadMore}
            className="flex items-center justify-center gap-1 px-3 py-2 text-xs cursor-pointer text-blue-500 hover:bg-slate-50 dark:hover:bg-slate-700/50 font-medium transition-colors duration-100"
          >
            Load more…
          </li>
        )}

        {/* Loading more indicator */}
        {hasMore && loading && displayOptions.length > 0 && (
          <li className="flex items-center justify-center gap-2 px-3 py-2 text-xs text-slate-400">
            <Loader2 className="w-3 h-3 animate-spin" />
            Loading more…
          </li>
        )}
      </ul>

      {/* Footer: count */}
      {effectiveShowCount && totalCount != null && (
        <div className="px-3 py-1.5 border-t border-slate-100 dark:border-slate-700/60 text-2xs text-slate-400 tabular-nums">
          {displayOptions.length} of {totalCount} results
        </div>
      )}
    </div>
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
        <span className={cn('truncate', value ? 'text-slate-900 dark:text-slate-100' : 'text-slate-400 dark:text-slate-500')}>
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
