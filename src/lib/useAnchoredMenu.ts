'use client'

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'

export interface AnchoredMenuPosition {
  top: number
  left: number
  width: number
  maxHeight: number
  placement: 'bottom' | 'top'
}

/**
 * Positions a floating menu relative to an anchor element and renders it in a
 * portal (see consumers) so it is never clipped by an `overflow-hidden` or
 * stacking-context ancestor. Handles:
 *  - initial placement + flip-up when there isn't room below
 *  - reposition on scroll / resize
 *  - outside-click + Escape to close
 */
export function useAnchoredMenu(
  open: boolean,
  onClose: () => void,
) {
  const anchorRef = useRef<HTMLElement | null>(null)
  const menuRef = useRef<HTMLElement | null>(null)
  const [pos, setPos] = useState<AnchoredMenuPosition | null>(null)

  const compute = useCallback(() => {
    const anchor = anchorRef.current
    if (!anchor) return
    const rect = anchor.getBoundingClientRect()
    const gap = 4
    const viewportH = window.innerHeight
    const spaceBelow = viewportH - rect.bottom - gap
    const spaceAbove = rect.top - gap
    const desired = 240 // matches max-h-60
    const openUp = spaceBelow < Math.min(desired, 160) && spaceAbove > spaceBelow

    setPos({
      left: rect.left,
      width: rect.width,
      top: openUp ? rect.top - gap : rect.bottom + gap,
      maxHeight: Math.max(120, Math.min(desired, openUp ? spaceAbove : spaceBelow)),
      placement: openUp ? 'top' : 'bottom',
    })
  }, [])

  useLayoutEffect(() => {
    if (!open) {
      setPos(null)
      return
    }
    compute()
    const onScroll = () => compute()
    window.addEventListener('scroll', onScroll, true)
    window.addEventListener('resize', onScroll)
    return () => {
      window.removeEventListener('scroll', onScroll, true)
      window.removeEventListener('resize', onScroll)
    }
  }, [open, compute])

  useEffect(() => {
    if (!open) return
    const onDown = (e: MouseEvent) => {
      const t = e.target as Node
      if (anchorRef.current?.contains(t)) return
      if (menuRef.current?.contains(t)) return
      onClose()
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    document.addEventListener('mousedown', onDown)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [open, onClose])

  return { anchorRef, menuRef, pos }
}
