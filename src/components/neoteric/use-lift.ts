'use client'

import { useLayoutEffect, useRef, type PointerEvent, type RefObject } from 'react'

const REST = 260
const EDGE = 44

/** Where the pointer is, counted from the top left of what the box holds, scrolled or not. */
export type Spot = { x: number; y: number }
type Lift = {
  /** What a press at `target` would lift; null for nothing. */
  pick: (target: Element) => HTMLElement | null
  onLift: (element: HTMLElement, at: Spot) => void
  onMove: (at: Spot) => void
  onDrop: () => void
  onCancel: () => void
}

/**
 * Lifts things inside a box by hand. A mouse lifts by dragging, and a finger by resting first, so that the
 * page still scrolls. Near an edge the box or the page scrolls on, and Escape cancels.
 */
export function useLift(box: RefObject<HTMLElement | null>, lift: Lift) {
  const latest = useRef(lift)
  latest.current = lift
  const press = useRef<{ element: HTMLElement; pointer: number; touch: boolean; from: Spot; x: number; y: number; timer: number; frame: number; lifted: boolean } | null>(null)
  /** Whether the press that just ended has moved something, so it is not also a click. */
  const dragged = useRef(false)

  const spot = (x: number, y: number): Spot => {
    const el = box.current!
    const at = el.getBoundingClientRect()
    return { x: x - at.x + el.scrollLeft, y: y - at.y + el.scrollTop }
  }
  const end = (how: 'onDrop' | 'onCancel') => {
    const p = press.current
    if (!p) return
    press.current = null
    clearTimeout(p.timer)
    cancelAnimationFrame(p.frame)
    if (p.lifted) latest.current[how]()
  }
  const start = () => {
    const p = press.current!
    clearTimeout(p.timer)
    p.lifted = true
    dragged.current = true
    box.current!.setPointerCapture(p.pointer)
    if (p.touch) navigator.vibrate?.(8)
    latest.current.onLift(p.element, p.from)
    const scrollOn = () => {
      if (press.current !== p) return
      const el = box.current!
      const at = el.getBoundingClientRect()
      const speed = (low: number, high: number) => (p.y < low + EDGE ? Math.max(-1, (p.y - low - EDGE) / EDGE) : p.y > high - EDGE ? Math.min(1, (p.y - high + EDGE) / EDGE) : 0) * 12
      const was = el.scrollTop + scrollY
      const before = el.scrollTop
      if (el.scrollHeight > el.clientHeight + 1) el.scrollTop += speed(Math.max(0, at.top), Math.min(innerHeight, at.bottom))
      if (el.scrollTop === before) scrollBy({ top: speed(0, innerHeight), behavior: 'instant' })
      if (el.scrollTop + scrollY !== was) latest.current.onMove(spot(p.x, p.y))
      p.frame = requestAnimationFrame(scrollOn)
    }
    p.frame = requestAnimationFrame(scrollOn)
  }

  useLayoutEffect(() => {
    const el = box.current!
    const hold = (e: Event) => press.current?.lifted && e.cancelable && e.preventDefault()
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape' || !press.current?.lifted) return
      e.preventDefault()
      end('onCancel')
    }
    el.addEventListener('touchmove', hold, { passive: false })
    document.addEventListener('selectstart', hold)
    addEventListener('keydown', onKey)
    return () => {
      el.removeEventListener('touchmove', hold)
      document.removeEventListener('selectstart', hold)
      removeEventListener('keydown', onKey)
      clearTimeout(press.current?.timer)
      cancelAnimationFrame(press.current?.frame ?? 0)
    }
  }, [])

  const handlers = {
    onPointerDown(e: PointerEvent<HTMLElement>) {
      dragged.current = false
      if (e.button !== 0 || press.current) return
      const element = latest.current.pick(e.target as Element)
      if (!element) return
      const touch = e.pointerType === 'touch'
      press.current = { element, pointer: e.pointerId, touch, from: spot(e.clientX, e.clientY), x: e.clientX, y: e.clientY, timer: touch ? window.setTimeout(start, REST) : 0, frame: 0, lifted: false }
    },
    onPointerMove(e: PointerEvent<HTMLElement>) {
      const p = press.current
      if (p?.pointer !== e.pointerId) return
      const far = Math.hypot(e.clientX - p.x, e.clientY - p.y)
      if (!p.lifted && far < (p.touch ? 10 : 4)) return
      if (!p.lifted && p.touch) return end('onCancel')
      p.x = e.clientX
      p.y = e.clientY
      if (!p.lifted) start()
      latest.current.onMove(spot(p.x, p.y))
    },
    onPointerUp: (e: PointerEvent<HTMLElement>) => void (press.current?.pointer === e.pointerId && end('onDrop')),
    onPointerCancel: (e: PointerEvent<HTMLElement>) => void (press.current?.pointer === e.pointerId && end('onCancel')),
    onLostPointerCapture: (e: PointerEvent<HTMLElement>) => void (press.current?.pointer === e.pointerId && end('onCancel')),
    onContextMenu: (e: { preventDefault: () => void }) => void (press.current?.touch && e.preventDefault()),
  }
  return { handlers, dragged }
}
