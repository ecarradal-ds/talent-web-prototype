'use client'

import { useState } from 'react'
import {
  useReactTable,
  getCoreRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  getFilteredRowModel,
  flexRender,
  type ColumnDef,
  type SortingState,
  type ColumnFiltersState,
} from '@tanstack/react-table'
import { ChevronUp, ChevronDown, ChevronsUpDown, ChevronLeft, ChevronRight } from 'lucide-react'
import { cn } from '@/lib/utils'

// ─── Types ───────────────────────────────────────────────────────────────────

export interface TableProps<TData> {
  data:           TData[]
  columns:        ColumnDef<TData, unknown>[]
  pageSize?:      number
  searchable?:    boolean
  className?:     string
  emptyMessage?:  string
  loading?:       boolean
  /** Sticky first column on mobile */
  stickyFirstCol?: boolean
  /** Hace clicable todo el renglón (abre su detalle). Los botones y ligas internos siguen con su propia acción. */
  onRowClick?:    (row: TData) => void
  /** Texto para lectores de pantalla del renglón clicable, p. ej. "Abrir a Juan Pérez". */
  rowLabel?:      (row: TData) => string
}

// Clics sobre controles internos (botones, ligas, campos) no abren el renglón.
const INTERACTIVO = 'button, a, input, select, textarea, label, [role="button"], [role="checkbox"], [role="switch"], [role="menuitem"], [data-no-row-click]'

// ─── Component ───────────────────────────────────────────────────────────────

export function Table<TData>({
  data,
  columns,
  pageSize      = 10,
  searchable    = false,
  className,
  emptyMessage  = 'Sin resultados.',
  loading       = false,
  stickyFirstCol = false,
  onRowClick,
  rowLabel,
}: TableProps<TData>) {
  const [sorting,       setSorting]       = useState<SortingState>([])
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([])
  const [globalFilter,  setGlobalFilter]  = useState('')

  const table = useReactTable({
    data,
    columns,
    state:    { sorting, columnFilters, globalFilter },
    onSortingChange:       setSorting,
    onColumnFiltersChange: setColumnFilters,
    onGlobalFilterChange:  setGlobalFilter,
    getCoreRowModel:       getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getSortedRowModel:     getSortedRowModel(),
    getFilteredRowModel:   getFilteredRowModel(),
    initialState:          { pagination: { pageSize } },
  })

  const { pageIndex, pageSize: currentPageSize } = table.getState().pagination
  const totalRows   = table.getFilteredRowModel().rows.length
  const firstRow    = pageIndex * currentPageSize + 1
  const lastRow     = Math.min(firstRow + currentPageSize - 1, totalRows)

  return (
    <div className={cn('flex flex-col gap-3', className)}>

      {/* Search */}
      {searchable && (
        <div className="flex justify-end">
          <input
            type="search"
            placeholder="Buscar…"
            value={globalFilter}
            onChange={e => setGlobalFilter(e.target.value)}
            className="ds-input max-w-xs"
            aria-label="Buscar en la tabla"
          />
        </div>
      )}

      {/* Table wrapper — horizontal scroll on mobile, fixed width cols won't break */}
      <div className="ds-table-wrapper">
        <table className="w-full min-w-full text-sm">
          {/* Head */}
          <thead>
            {table.getHeaderGroups().map(headerGroup => (
              <tr key={headerGroup.id} className="border-b border-slate-200 dark:border-slate-700">
                {headerGroup.headers.map((header, idx) => {
                  const canSort = header.column.getCanSort()
                  const sorted  = header.column.getIsSorted()
                  return (
                    <th
                      key={header.id}
                      scope="col"
                      className={cn(
                        'px-4 py-3 text-left text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider whitespace-nowrap bg-slate-50 dark:bg-slate-800/80',
                        canSort && 'cursor-pointer select-none hover:text-slate-700 dark:hover:text-slate-200',
                        stickyFirstCol && idx === 0 && 'sticky left-0 z-10 bg-slate-50 dark:bg-slate-800'
                      )}
                      onClick={canSort ? header.column.getToggleSortingHandler() : undefined}
                      aria-sort={sorted === 'asc' ? 'ascending' : sorted === 'desc' ? 'descending' : undefined}
                    >
                      <span className="inline-flex items-center gap-1">
                        {header.isPlaceholder
                          ? null
                          : flexRender(header.column.columnDef.header, header.getContext())}
                        {canSort && (
                          <span className="text-slate-600" aria-hidden="true">
                            {sorted === 'asc'  ? <ChevronUp  className="w-3 h-3 text-blue-400" /> :
                             sorted === 'desc' ? <ChevronDown className="w-3 h-3 text-blue-400" /> :
                             <ChevronsUpDown className="w-3 h-3" />}
                          </span>
                        )}
                      </span>
                    </th>
                  )
                })}
              </tr>
            ))}
          </thead>

          {/* Body */}
          <tbody>
            {loading ? (
              Array.from({ length: pageSize }).map((_, i) => (
                <tr key={i} className="border-b border-slate-200/50 dark:border-slate-700/50">
                  {columns.map((_, ci) => (
                    <td key={ci} className="px-4 py-3">
                      <div className="h-4 rounded bg-slate-200 dark:bg-slate-700 animate-pulse" />
                    </td>
                  ))}
                </tr>
              ))
            ) : table.getRowModel().rows.length === 0 ? (
              <tr>
                <td
                  colSpan={columns.length}
                  className="px-4 py-12 text-center text-slate-500"
                >
                  {emptyMessage}
                </td>
              </tr>
            ) : (
              table.getRowModel().rows.map(row => (
                <tr
                  key={row.id}
                  className={cn(
                    'border-b border-slate-200/50 dark:border-slate-700/50 hover:bg-slate-50 dark:hover:bg-slate-700/30 transition-colors duration-100',
                    onRowClick && 'cursor-pointer focus-visible:outline-none focus-visible:bg-blue-50 dark:focus-visible:bg-blue-500/10',
                  )}
                  {...(onRowClick && {
                    tabIndex: 0,
                    'aria-label': rowLabel?.(row.original),
                    onClick: (e: React.MouseEvent<HTMLTableRowElement>) => {
                      const destino = (e.target as HTMLElement).closest(INTERACTIVO)
                      if (destino && e.currentTarget.contains(destino)) return
                      if (window.getSelection()?.toString()) return // está seleccionando texto
                      onRowClick(row.original)
                    },
                    onKeyDown: (e: React.KeyboardEvent<HTMLTableRowElement>) => {
                      if (e.target !== e.currentTarget) return
                      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onRowClick(row.original) }
                    },
                  })}
                >
                  {row.getVisibleCells().map((cell, idx) => (
                    <td
                      key={cell.id}
                      className={cn(
                        'px-4 py-3 text-slate-700 dark:text-slate-200 whitespace-nowrap',
                        stickyFirstCol && idx === 0 && 'sticky left-0 z-10 bg-white dark:bg-slate-800'
                      )}
                    >
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 px-1">
        {/* Row count */}
        <p className="text-xs text-slate-500">
          {totalRows === 0 ? '0 resultados' : `${firstRow}–${lastRow} de ${totalRows}`}
        </p>

        {/* Controls */}
        <div className="flex items-center gap-2">
          {/* Page size */}
          <select
            value={currentPageSize}
            onChange={e => table.setPageSize(Number(e.target.value))}
            className="bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 text-slate-700 dark:text-slate-300 text-xs rounded-lg px-2 py-1.5
                       focus:outline-none focus:ring-2 focus:ring-blue-500"
            aria-label="Filas por página"
          >
            {[5, 10, 20, 50].map(n => (
              <option key={n} value={n}>{n} por página</option>
            ))}
          </select>

          {/* Prev */}
          <button
            type="button"
            onClick={() => table.previousPage()}
            disabled={!table.getCanPreviousPage()}
            aria-label="Página anterior"
            className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600
                       text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 disabled:opacity-40 disabled:cursor-not-allowed
                       transition-colors"
          >
            <ChevronLeft className="w-4 h-4" aria-hidden="true" />
          </button>

          {/* Page numbers */}
          <div className="flex items-center gap-1">
            {generatePageNumbers(table.getPageCount(), pageIndex).map((pg, i) =>
              pg === '...' ? (
                <span key={`ellipsis-${i}`} className="text-slate-600 text-xs px-1">…</span>
              ) : (
                <button
                  key={pg}
                  type="button"
                  onClick={() => table.setPageIndex(Number(pg) - 1)}
                  aria-label={`Page ${pg}`}
                  aria-current={pageIndex === Number(pg) - 1 ? 'page' : undefined}
                  className={cn(
                    'inline-flex items-center justify-center w-8 h-8 rounded-lg text-xs font-medium transition-colors',
                    pageIndex === Number(pg) - 1
                      ? 'bg-blue-500 text-white'
                      : 'bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700'
                  )}
                >
                  {pg}
                </button>
              )
            )}
          </div>

          {/* Next */}
          <button
            type="button"
            onClick={() => table.nextPage()}
            disabled={!table.getCanNextPage()}
            aria-label="Página siguiente"
            className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600
                       text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 disabled:opacity-40 disabled:cursor-not-allowed
                       transition-colors"
          >
            <ChevronRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  )
}

// ─── Helpers ─────────────────────────────────────────────────────────────────

function generatePageNumbers(total: number, current: number): (number | '...')[] {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1)
  const pages: (number | '...')[] = []
  const left  = Math.max(2, current)
  const right = Math.min(total - 1, current + 2)

  pages.push(1)
  if (left > 2) pages.push('...')
  for (let i = left; i <= right; i++) pages.push(i)
  if (right < total - 1) pages.push('...')
  pages.push(total)
  return pages
}
