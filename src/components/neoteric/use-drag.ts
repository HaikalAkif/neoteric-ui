'use client'

import { useCallback, useEffect, useRef, type KeyboardEvent, type PointerEvent } from 'react'

const MARGIN = 12

/** Moves an element by dragging any part of it that is not a control, or with the arrow keys from its handle. */
export function useDrag(onMove: () => void) {
  const element = useRef<HTMLDivElement>(null)
  const offset = useRef({ x: 0, y: 0 })
  const moved = useRef(onMove)
  moved.current = onMove
  const grip = useRef<{ id: number; x: number; y: number } | null>(null)

  const moveTo = useCallback((x: number, y: number) => {
    const el = element.current
    if (!el) return
    const box = el.getBoundingClientRect()
    const homeX = box.left - offset.current.x
    const homeY = box.top - offset.current.y
    const keep = (at: number, home: number, size: number, room: number) =>
      Math.min(Math.max(at, MARGIN - home), Math.max(MARGIN, room - MARGIN - size) - home)
    // Whole device pixels, so the glass is never resampled.
    const snap = (v: number) => Math.round(v * devicePixelRatio) / devicePixelRatio
    offset.current = { x: snap(keep(x, homeX, box.width, innerWidth)), y: snap(keep(y, homeY, box.height, innerHeight)) }
    el.style.translate = `${offset.current.x}px ${offset.current.y}px`
    moved.current()
  }, [])

  useEffect(() => {
    const stay = () => moveTo(offset.current.x, offset.current.y)
    addEventListener('resize', stay)
    return () => removeEventListener('resize', stay)
  }, [moveTo])

  const pane = {
    onPointerDown(e: PointerEvent<HTMLElement>) {
      if (e.button !== 0 || (e.target as Element).closest('label, input, a, button:not([data-grip])')) return
      e.currentTarget.setPointerCapture(e.pointerId)
      grip.current = { id: e.pointerId, x: e.clientX - offset.current.x, y: e.clientY - offset.current.y }
    },
    onPointerMove(e: PointerEvent<HTMLElement>) {
      if (grip.current?.id !== e.pointerId) return
      // The button was let go where the browser did not tell us.
      if (!e.buttons) {
        e.currentTarget.releasePointerCapture(e.pointerId)
        grip.current = null
      } else moveTo(e.clientX - grip.current.x, e.clientY - grip.current.y)
    },
    onLostPointerCapture() {
      grip.current = null
    },
  }
  const handle = {
    onKeyDown(e: KeyboardEvent) {
      const by = ({ ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] } as Record<string, number[]>)[e.key]
      if (!by) return
      e.preventDefault()
      const step = e.shiftKey ? 48 : 12
      moveTo(offset.current.x + by[0] * step, offset.current.y + by[1] * step)
    },
  }
  return { element, pane, handle }
}
