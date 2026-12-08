'use client'

import { useState, type ReactNode } from 'react'
import { GripVertical } from 'lucide-react'
import { cn } from '@/lib/utils'

// ─── Types ───────────────────────────────────────────────────────────────────

export interface ReorderItem {
  id: string
}

export interface ReorderListProps<T extends ReorderItem> {
  items: T[]
  onReorder: (items: T[]) => void
  renderItem: (item: T, index: number) => ReactNode
  className?: string
}

// ─── Component ───────────────────────────────────────────────────────────────

/**
 * Accessible drag-and-drop reorderable list using native HTML5 drag events.
 * No external dependencies. Supports mouse drag and keyboard reordering
 * (focus a handle, use Arrow Up / Arrow Down).
 */
export function ReorderList<T extends ReorderItem>({
  items,
  onReorder,
  renderItem,
  className,
}: ReorderListProps<T>) {
  const [dragIndex, setDragIndex] = useState<number | null>(null)
  const [overIndex, setOverIndex] = useState<number | null>(null)

  const move = (from: number, to: number) => {
    if (to < 0 || to >= items.length || from === to) return
    const next = [...items]
    const [moved] = next.splice(from, 1)
    next.splice(to, 0, moved)
    onReorder(next)
  }

  const handleDrop = (target: number) => {
    if (dragIndex === null) return
    move(dragIndex, target)
    setDragIndex(null)
    setOverIndex(null)
  }

  return (
    <ul className={cn('flex flex-col gap-2', className)} role="list">
      {items.map((item, index) => {
        const isDragging = dragIndex === index
        const isOver = overIndex === index && dragIndex !== index

        return (
          <li
            key={item.id}
            draggable
            onDragStart={() => setDragIndex(index)}
            onDragEnter={() => setOverIndex(index)}
            onDragOver={(e) => e.preventDefault()}
            onDrop={() => handleDrop(index)}
            onDragEnd={() => {
              setDragIndex(null)
              setOverIndex(null)
            }}
            className={cn(
              'group flex items-center gap-3 rounded-lg border p-3 transition-all duration-150',
              'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700',
              isDragging && 'opacity-40 scale-[0.98]',
              isOver && 'border-blue-500 ring-2 ring-blue-500/30 -translate-y-0.5',
              !isDragging && !isOver && 'hover:border-slate-300 dark:hover:border-slate-600',
            )}
          >
            <button
              type="button"
              aria-label={`Reorder item ${index + 1}. Use arrow up and down keys to move.`}
              onKeyDown={(e) => {
                if (e.key === 'ArrowUp') {
                  e.preventDefault()
                  move(index, index - 1)
                } else if (e.key === 'ArrowDown') {
                  e.preventDefault()
                  move(index, index + 1)
                }
              }}
              className="shrink-0 cursor-grab active:cursor-grabbing text-slate-400 dark:text-slate-500
                         hover:text-slate-600 dark:hover:text-slate-300 rounded p-0.5
                         focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
            >
              <GripVertical className="w-4 h-4" aria-hidden="true" />
            </button>

            <div className="flex-1 min-w-0">{renderItem(item, index)}</div>
          </li>
        )
      })}
    </ul>
  )
}
