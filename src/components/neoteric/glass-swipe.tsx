'use client'

import { useRef, useState, type CSSProperties, type PointerEvent, type ReactNode } from 'react'

export type GlassSwipeAction = { id: string; label: string; icon: ReactNode; tone?: 'danger'; onPress: () => void }
export type GlassSwipeProps = {
  children: ReactNode
  /** Behind the start and the end of the row. The outermost one also runs when the row is pulled all the way. */
  start?: GlassSwipeAction[]
  end?: GlassSwipeAction[]
  className?: string
}

const ROOM = 76

/** A row to pull aside for what can be done with it. Pull it all the way, and the outermost action runs. For use inside a pane. */
export function GlassSwipe({ children, start = [], end = [], className = '' }: GlassSwipeProps) {
  const root = useRef<HTMLDivElement>(null)
  const [at, setAt] = useState(0)
  const [held, setHeld] = useState(false)
  const hand = useRef<{ id: number; x: number; y: number; from: number; moved: boolean; last: number; t: number; v: number } | null>(null)
  const blocked = useRef(false)
  const wide = () => root.current?.offsetWidth ?? 320
  const full = (x: number) => Math.abs(x) > wide() * 0.62 && (x > 0 ? start : end).length > 0

  const onPointerMove = (e: PointerEvent<HTMLElement>) => {
    const h = hand.current
    if (h?.id !== e.pointerId) return
    // It was let go outside, before it was held.
    if (!e.buttons) return finish(e, false)
    const [dx, dy] = [e.clientX - h.x, e.clientY - h.y]
    if (!h.moved) {
      if (Math.hypot(dx, dy) < 6) return
      // Up and down belongs to the page.
      if (Math.abs(dy) > Math.abs(dx)) return void (hand.current = null)
      h.moved = true
      h.x = e.clientX
      blocked.current = true
      e.currentTarget.setPointerCapture(e.pointerId)
      setHeld(true)
    }
    const asked = h.from + e.clientX - h.x
    const list = asked > 0 ? start : end
    const dt = Math.max(1, e.timeStamp - h.t)
    h.v = h.v * 0.5 + ((e.clientX - h.last) / dt) * 0.5
    h.last = e.clientX
    h.t = e.timeStamp
    const was = full(at)
    const next = list.length ? Math.max(-wide(), Math.min(wide(), asked)) : Math.sign(asked) * 26 * (1 - Math.exp(-Math.abs(asked) / 60))
    if (full(next) !== was) navigator.vibrate?.(8)
    setAt(next)
  }
  const finish = (e: PointerEvent, done: boolean) => {
    const h = hand.current
    if (h?.id !== e.pointerId) return
    hand.current = null
    if (!h.moved) return void (blocked.current = false)
    setHeld(false)
    if (done && full(at)) {
      setAt(0)
      return (at > 0 ? start[0] : end.at(-1)!).onPress()
    }
    const list = at > 0 ? start : end
    const thrown = at + h.v * 160
    setAt(done && list.length && Math.abs(thrown) > ROOM * 0.55 && Math.sign(thrown) === Math.sign(at) ? Math.sign(at) * list.length * ROOM : 0)
  }
  const side = (name: 'start' | 'end', list: GlassSwipeAction[]) => {
    const pulled = name === 'start' ? Math.max(0, at) : Math.max(0, -at)
    if (!list.length) return
    return (
      <div className="glass-swipe-side" data-side={name} data-open={pulled ? '' : undefined} data-full={full(at) && pulled ? '' : undefined} style={{ width: pulled }} onFocus={(e) => e.target.matches(':focus-visible') && setAt((name === 'start' ? 1 : -1) * list.length * ROOM)}>
        {list.map((a) => (
          <button
            key={a.id}
            type="button"
            data-tone={a.tone}
            onClick={() => {
              setAt(0)
              a.onPress()
            }}
          >
            {a.icon}
            <span>{a.label}</span>
          </button>
        ))}
      </div>
    )
  }
  return (
    <div
      ref={root}
      className={`glass-swipe ${className}`}
      data-held={held ? '' : undefined}
      style={{ '--at': `${at}px` } as CSSProperties}
      onBlur={(e) => !root.current!.contains(e.relatedTarget) && !hand.current && setAt(0)}
      onKeyDown={(e) => e.key === 'Escape' && at && setAt(0)}
      onPointerDown={(e) => {
        blocked.current = false
        if (e.button === 0 && !(e.target as Element).closest('.glass-swipe-side')) hand.current = { id: e.pointerId, x: e.clientX, y: e.clientY, from: at, moved: false, last: e.clientX, t: e.timeStamp, v: 0 }
      }}
      onPointerMove={onPointerMove}
      onPointerUp={(e) => finish(e, true)}
      onPointerCancel={(e) => finish(e, false)}
      onClickCapture={(e) => {
        if ((e.target as Element).closest('.glass-swipe-side')) return
        // A pull is not a press, and a press on an open row closes it.
        if (!blocked.current && !at) return
        e.preventDefault()
        e.stopPropagation()
        if (!blocked.current) setAt(0)
        blocked.current = false
      }}
    >
      {side('start', start)}
      <div className="glass-swipe-row">{children}</div>
      {side('end', end)}
    </div>
  )
}
