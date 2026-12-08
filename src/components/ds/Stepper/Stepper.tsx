'use client'

import React from 'react'
import { Check } from 'lucide-react'
import { cn } from '@/lib/utils'

// ─── Types ───────────────────────────────────────────────────────────────────

export interface Step {
  label: string
  description?: string
}

export interface StepperProps {
  /** Step definitions. Labels/descriptions are optional per step. */
  steps: Step[]
  /** Zero-based index of the active step. */
  activeStep: number
  /** Layout direction. Default horizontal. */
  orientation?: 'horizontal' | 'vertical'
  /** Called when a completed (or current) step is clicked. Omit to disable navigation by click. */
  onStepClick?: (index: number) => void
  /** Overrides which steps can be clicked (default: completed and current). Use it to allow jumping to optional upcoming steps. */
  isStepClickable?: (index: number) => boolean
  className?: string
}

type StepState = 'complete' | 'current' | 'upcoming'

// ─── Component ───────────────────────────────────────────────────────────────

export const Stepper: React.FC<StepperProps> = ({
  steps,
  activeStep,
  orientation = 'horizontal',
  onStepClick,
  isStepClickable,
  className,
}) => {
  const isVertical = orientation === 'vertical'

  const stateFor = (i: number): StepState =>
    i < activeStep ? 'complete' : i === activeStep ? 'current' : 'upcoming'

  return (
    <ol
      className={cn(
        'flex w-full',
        isVertical ? 'flex-col gap-0' : 'items-start',
        className
      )}
      aria-label="Avance"
    >
      {steps.map((step, i) => {
        const state = stateFor(i)
        const isLast = i === steps.length - 1
        const clickable = Boolean(onStepClick) && (isStepClickable ? isStepClickable(i) : state !== 'upcoming')

        // ── Vertical layout ─────────────────────────────────
        if (isVertical) {
          return (
            <li
              key={i}
              aria-current={state === 'current' ? 'step' : undefined}
              className="flex flex-row gap-3"
            >
              <div className="flex flex-col items-center">
                <span className="relative z-10">
                  <StepMarker
                    index={i}
                    state={state}
                    label={step.label}
                    clickable={clickable}
                    onClick={clickable ? () => onStepClick?.(i) : undefined}
                  />
                </span>
                {!isLast && (
                  <span
                    aria-hidden="true"
                    className={cn(
                      'w-0.5 flex-1 my-1 min-h-6 transition-colors duration-300',
                      i < activeStep ? 'bg-blue-500' : 'bg-slate-200 dark:bg-slate-700',
                    )}
                  />
                )}
              </div>
              {(step.label || step.description) && (
                <div className="pb-6 pt-0.5">
                  <p
                    className={cn(
                      'text-sm font-medium transition-colors',
                      state === 'upcoming'
                        ? 'text-slate-400 dark:text-slate-500'
                        : 'text-slate-900 dark:text-slate-100',
                    )}
                  >
                    {step.label}
                  </p>
                  {step.description && (
                    <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                      {step.description}
                    </p>
                  )}
                </div>
              )}
            </li>
          )
        }

        // ── Horizontal layout ───────────────────────────────
        // Each step is an equal-width, centered column. The connector is an
        // absolutely-positioned line running from this circle's center to the
        // next circle's center, so labels always sit under their own circle.
        return (
          <li
            key={i}
            aria-current={state === 'current' ? 'step' : undefined}
            className="relative flex flex-1 flex-col items-center"
          >
            {!isLast && (
              <span
                aria-hidden="true"
                className={cn(
                  'absolute top-4 left-1/2 h-0.5 w-full -translate-y-1/2 transition-colors duration-300',
                  i < activeStep ? 'bg-blue-500' : 'bg-slate-200 dark:bg-slate-700',
                )}
              />
            )}

            <span className="relative z-10">
              <StepMarker
                index={i}
                state={state}
                label={step.label}
                clickable={clickable}
                onClick={clickable ? () => onStepClick?.(i) : undefined}
              />
            </span>

            {(step.label || step.description) && (
              <div
                className={cn(
                  'mt-2 px-1 text-center max-w-[8rem]',
                  clickable && 'cursor-pointer hover:opacity-80',
                )}
                onClick={clickable ? () => onStepClick?.(i) : undefined}
              >
                <p
                  className={cn(
                    'text-xs sm:text-sm font-medium leading-tight transition-colors',
                    state === 'upcoming'
                      ? 'text-slate-400 dark:text-slate-500'
                      : 'text-slate-900 dark:text-slate-100',
                  )}
                >
                  {step.label}
                </p>
                {step.description && (
                  <p className="mt-0.5 text-2xs sm:text-xs leading-tight text-slate-500 dark:text-slate-400">
                    {step.description}
                  </p>
                )}
              </div>
            )}
          </li>
        )
      })}
    </ol>
  )
}

Stepper.displayName = 'Stepper'

// ─── Step marker ───────────────────────────────────────────────────────────────

function StepMarker({
  index,
  state,
  label,
  clickable,
  onClick,
}: {
  index: number
  state: StepState
  label: string
  clickable: boolean
  onClick?: () => void
}) {
  const content =
    state === 'complete' ? (
      <Check className="w-4 h-4" aria-hidden="true" />
    ) : (
      <span className="text-sm font-semibold tabular-nums">{index + 1}</span>
    )

  const marker = (
    <span
      className={cn(
        'flex items-center justify-center w-8 h-8 shrink-0 rounded-full border-2 transition-all duration-200',
        state === 'complete' && 'bg-blue-500 border-blue-500 text-white',
        state === 'current' && 'bg-white dark:bg-slate-900 border-blue-500 text-blue-600 dark:text-blue-400 ring-4 ring-blue-500/15',
        state === 'upcoming' && 'bg-white dark:bg-slate-800 border-slate-300 dark:border-slate-600 text-slate-400 dark:text-slate-500',
      )}
    >
      {content}
    </span>
  )

  if (!clickable) {
    return (
      <span className="relative inline-flex">
        {marker}
        <span className="sr-only">
          {`Step ${index + 1}: ${label} — ${state}`}
        </span>
      </span>
    )
  }

  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={`Go to step ${index + 1}: ${label}`}
      className="rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:focus-visible:ring-offset-slate-900 cursor-pointer hover:scale-105 transition-transform"
    >
      {marker}
    </button>
  )
}
