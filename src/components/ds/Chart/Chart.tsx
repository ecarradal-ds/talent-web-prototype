'use client'

import { useId, useMemo } from 'react'
import { cn } from '@/lib/utils'

/**
 * DayStore Chart family — dependency-free, animated SVG charts.
 *
 * All charts are theme-aware and use brand tokens:
 *   - blue-500  (#3b82f6) primary series
 *   - amber-400 (#fbbf24) accent series
 *   - emerald / red / violet / sky for multi-series
 *
 * Charts animate on mount via CSS (stroke draw, bar grow, arc sweep).
 */

// ─── Shared types & palette ──────────────────────────────────────────────────

export type ChartSeriesColor =
  | 'blue' | 'amber' | 'emerald' | 'red' | 'violet' | 'sky' | 'slate'

export const CHART_COLORS: Record<ChartSeriesColor, string> = {
  blue:    '#3b82f6',
  amber:   '#fbbf24',
  emerald: '#34d399',
  red:     '#f87171',
  violet:  '#a78bfa',
  sky:     '#38bdf8',
  slate:   '#94a3b8',
}

export interface ChartDataPoint {
  label: string
  value: number
}

// ─── AreaChart ────────────────────────────────────────────────────────────────

export interface AreaChartProps {
  data: ChartDataPoint[]
  color?: ChartSeriesColor
  height?: number
  showGrid?: boolean
  showDots?: boolean
  valuePrefix?: string
  valueSuffix?: string
  className?: string
}

export function AreaChart({
  data,
  color = 'blue',
  height = 200,
  showGrid = true,
  showDots = true,
  valuePrefix = '',
  valueSuffix = '',
  className,
}: AreaChartProps) {
  const uid = useId().replace(/:/g, '')
  const width = 500
  const pad = { top: 16, right: 12, bottom: 28, left: 12 }
  const stroke = CHART_COLORS[color]

  const { linePath, areaPath, points, max, min } = useMemo(() => {
    const values = data.map((d) => d.value)
    const max = Math.max(...values, 0)
    const min = Math.min(...values, 0)
    const range = max - min || 1
    const iw = width - pad.left - pad.right
    const ih = height - pad.top - pad.bottom
    const step = data.length > 1 ? iw / (data.length - 1) : 0

    const points = data.map((d, i) => ({
      x: pad.left + i * step,
      y: pad.top + ih - ((d.value - min) / range) * ih,
      ...d,
    }))

    const linePath = points
      .map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
      .join(' ')
    const areaPath =
      `${linePath} L ${points[points.length - 1]?.x.toFixed(1)} ${(height - pad.bottom).toFixed(1)}` +
      ` L ${points[0]?.x.toFixed(1)} ${(height - pad.bottom).toFixed(1)} Z`

    return { linePath, areaPath, points, max, min }
  }, [data, height])

  return (
    <div className={cn('w-full', className)}>
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full h-auto overflow-visible"
        role="img"
        aria-label="Area chart"
      >
        <defs>
          <linearGradient id={`area-${uid}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={stroke} stopOpacity="0.35" />
            <stop offset="100%" stopColor={stroke} stopOpacity="0" />
          </linearGradient>
        </defs>

        {showGrid &&
          [0, 0.25, 0.5, 0.75, 1].map((t) => {
            const y = pad.top + (height - pad.top - pad.bottom) * t
            return (
              <line
                key={t}
                x1={pad.left}
                x2={width - pad.right}
                y1={y}
                y2={y}
                className="stroke-slate-200 dark:stroke-slate-700"
                strokeWidth="1"
                strokeDasharray="3 3"
              />
            )
          })}

        <path d={areaPath} fill={`url(#area-${uid})`} className="ds-chart-area" />
        <path
          d={linePath}
          fill="none"
          stroke={stroke}
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="ds-chart-line"
        />

        {showDots &&
          points.map((p, i) => (
            <circle
              key={i}
              cx={p.x}
              cy={p.y}
              r="3.5"
              fill="var(--ds-surface)"
              stroke={stroke}
              strokeWidth="2"
              className="ds-chart-dot"
              style={{ animationDelay: `${0.6 + i * 0.05}s` }}
            >
              <title>{`${p.label}: ${valuePrefix}${p.value}${valueSuffix}`}</title>
            </circle>
          ))}

        {points.map((p, i) => (
          <text
            key={i}
            x={p.x}
            y={height - 8}
            textAnchor="middle"
            className="fill-slate-400 dark:fill-slate-500 text-[9px] font-medium"
          >
            {p.label}
          </text>
        ))}
      </svg>
      <div className="flex justify-between text-2xs text-slate-400 dark:text-slate-500 font-mono px-1">
        <span>min {valuePrefix}{min}{valueSuffix}</span>
        <span>max {valuePrefix}{max}{valueSuffix}</span>
      </div>
    </div>
  )
}

// ─── BarChart ─────────────────────────────────────────────────────────────────

export interface BarChartProps {
  data: ChartDataPoint[]
  color?: ChartSeriesColor
  height?: number
  horizontal?: boolean
  valuePrefix?: string
  valueSuffix?: string
  className?: string
}

export function BarChart({
  data,
  color = 'blue',
  height = 200,
  horizontal = false,
  valuePrefix = '',
  valueSuffix = '',
  className,
}: BarChartProps) {
  const fill = CHART_COLORS[color]
  const max = Math.max(...data.map((d) => d.value), 0) || 1

  if (horizontal) {
    return (
      <div className={cn('w-full flex flex-col gap-2.5', className)}>
        {data.map((d, i) => (
          <div key={d.label} className="flex items-center gap-3">
            <span className="w-24 shrink-0 text-xs text-slate-500 dark:text-slate-400 text-right truncate">
              {d.label}
            </span>
            <div className="flex-1 h-6 rounded-md bg-slate-100 dark:bg-slate-800 overflow-hidden">
              <div
                className="h-full rounded-md ds-chart-bar-h flex items-center justify-end pr-2"
                style={{
                  width: `${(d.value / max) * 100}%`,
                  backgroundColor: fill,
                  animationDelay: `${i * 0.08}s`,
                }}
              >
                <span className="text-2xs font-semibold text-white tabular-nums">
                  {valuePrefix}{d.value}{valueSuffix}
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>
    )
  }

  return (
    <div
      className={cn('w-full flex items-end justify-between gap-2', className)}
      style={{ height }}
    >
      {data.map((d, i) => (
        <div key={d.label} className="flex-1 h-full flex flex-col items-center justify-end gap-1.5">
          <span className="text-2xs font-semibold text-slate-600 dark:text-slate-300 tabular-nums">
            {valuePrefix}{d.value}{valueSuffix}
          </span>
          <div
            className="w-full max-w-[40px] rounded-t-md ds-chart-bar-v"
            style={{
              height: `${(d.value / max) * 100}%`,
              backgroundColor: fill,
              animationDelay: `${i * 0.08}s`,
            }}
          />
          <span className="text-2xs text-slate-400 dark:text-slate-500 truncate w-full text-center">
            {d.label}
          </span>
        </div>
      ))}
    </div>
  )
}

// ─── DonutChart ───────────────────────────────────────────────────────────────

export interface DonutSlice {
  label: string
  value: number
  color: ChartSeriesColor
}

export interface DonutChartProps {
  data: DonutSlice[]
  size?: number
  thickness?: number
  centerLabel?: string
  centerValue?: string | number
  className?: string
}

export function DonutChart({
  data,
  size = 180,
  thickness = 22,
  centerLabel,
  centerValue,
  className,
}: DonutChartProps) {
  const total = data.reduce((s, d) => s + d.value, 0) || 1
  const radius = (size - thickness) / 2
  const circumference = 2 * Math.PI * radius
  const center = size / 2

  let offset = 0
  const arcs = data.map((d) => {
    const fraction = d.value / total
    const dash = fraction * circumference
    const arc = {
      ...d,
      dash,
      gap: circumference - dash,
      offset: -offset,
      pct: Math.round(fraction * 100),
    }
    offset += dash
    return arc
  })

  return (
    <div className={cn('flex items-center gap-6 flex-wrap', className)}>
      <div className="relative shrink-0" style={{ width: size, height: size }}>
        <svg viewBox={`0 0 ${size} ${size}`} className="w-full h-full -rotate-90" role="img" aria-label="Donut chart">
          <circle
            cx={center}
            cy={center}
            r={radius}
            fill="none"
            strokeWidth={thickness}
            className="stroke-slate-100 dark:stroke-slate-800"
          />
          {arcs.map((a, i) => (
            <circle
              key={a.label}
              cx={center}
              cy={center}
              r={radius}
              fill="none"
              stroke={CHART_COLORS[a.color]}
              strokeWidth={thickness}
              strokeLinecap="round"
              strokeDasharray={`${a.dash} ${a.gap}`}
              strokeDashoffset={a.offset}
              className="ds-chart-arc"
              style={{ animationDelay: `${i * 0.12}s` }}
            >
              <title>{`${a.label}: ${a.pct}%`}</title>
            </circle>
          ))}
        </svg>
        {(centerLabel || centerValue) && (
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            {centerValue && (
              <span className="text-2xl font-bold text-slate-900 dark:text-slate-100 tabular-nums">
                {centerValue}
              </span>
            )}
            {centerLabel && (
              <span className="text-2xs text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                {centerLabel}
              </span>
            )}
          </div>
        )}
      </div>

      <ul className="flex flex-col gap-2">
        {arcs.map((a) => (
          <li key={a.label} className="flex items-center gap-2 text-sm">
            <span className="w-3 h-3 rounded-sm shrink-0" style={{ backgroundColor: CHART_COLORS[a.color] }} />
            <span className="text-slate-600 dark:text-slate-300">{a.label}</span>
            <span className="ml-auto font-semibold text-slate-900 dark:text-slate-100 tabular-nums">{a.pct}%</span>
          </li>
        ))}
      </ul>
    </div>
  )
}

// ─── Sparkline ──────────────────────────────────────────────────────────────

export interface SparklineProps {
  data: number[]
  color?: ChartSeriesColor
  width?: number
  height?: number
  className?: string
}

export function Sparkline({
  data,
  color = 'blue',
  width = 100,
  height = 32,
  className,
}: SparklineProps) {
  const stroke = CHART_COLORS[color]
  const max = Math.max(...data)
  const min = Math.min(...data)
  const range = max - min || 1
  const step = data.length > 1 ? width / (data.length - 1) : 0

  const path = data
    .map((v, i) => {
      const x = i * step
      const y = height - ((v - min) / range) * height
      return `${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`
    })
    .join(' ')

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      className={cn('overflow-visible', className)}
      width={width}
      height={height}
      role="img"
      aria-label="Sparkline"
    >
      <path
        d={path}
        fill="none"
        stroke={stroke}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="ds-chart-line"
      />
    </svg>
  )
}
