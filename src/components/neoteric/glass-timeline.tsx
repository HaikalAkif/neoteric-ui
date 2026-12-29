'use client'

import { useId, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type KeyboardEvent } from 'react'

import { schedule } from './engine/renderer'
import { GlassPane, type GlassPaneProps } from './glass-pane'
import { useLift } from './use-lift'

/** `start` and `end` are minutes from midnight, so 9:30 is 570. */
export type GlassTimelineEvent = { id: string; title: string; start: number; end: number; /** Any CSS colour, for the line at its side. */ color?: string }
export type GlassTimelineProps<Event extends GlassTimelineEvent> = Pick<GlassPaneProps, 'look' | 'appearance' | 'plain' | 'className' | 'style'> & {
  label: string
  events: Event[]
  onChange: (events: Event[], changed: Event) => void
  /** Runs when an event is pressed, for example to open a form with its times. */
  onOpen?: (event: Event) => void
  /** The first and the last hour shown. */
  from?: number
  to?: number
  /** Minutes that a drag snaps to. */
  step?: number
  /** Height of an hour, CSS px. */
  hour?: number
  locale?: string
}

/** Puts events that overlap side by side: for each its column, and how many columns there are. */
function lanes(events: GlassTimelineEvent[]) {
  const out = new Map<string, { column: number; columns: number }>()
  let group: GlassTimelineEvent[] = []
  let ends: number[] = []
  let until = -1
  const close = () => {
    for (const e of group) out.get(e.id)!.columns = ends.length
    group = []
    ends = []
  }
  for (const e of [...events].sort((a, b) => a.start - b.start || b.end - a.end)) {
    if (e.start >= until) close()
    const free = ends.findIndex((end) => end <= e.start)
    const column = free < 0 ? ends.length : free
    ends[column] = e.end
    until = Math.max(group.length ? until : -1, e.end)
    group.push(e)
    out.set(e.id, { column, columns: 1 })
  }
  close()
  return out
}

/** A day of events to drag to another time, or to stretch from the lower edge. */
export function GlassTimeline<Event extends GlassTimelineEvent>({ label, events, onChange, onOpen, from = 8, to = 18, step = 15, hour = 56, locale, className = '', ...glass }: GlassTimelineProps<Event>) {
  const box = useRef<HTMLDivElement>(null)
  const help = useId()
  const [draft, setDraft] = useState<Event | null>(null)
  const [near, setNear] = useState<HTMLElement | null>(null)
  const [news, setNews] = useState('')
  const live = useRef<Event | null>(null)
  const hold = useRef({ y: 0, stretch: false, event: null as Event | null })

  const time = useMemo(() => {
    const format = new Intl.DateTimeFormat(locale, { hour: 'numeric', minute: '2-digit' })
    const whole = new Intl.DateTimeFormat(locale, { hour: 'numeric' })
    const at = (minutes: number) => new Date(2024, 0, 1, 0, minutes)
    return { of: (minutes: number) => format.format(at(minutes)), hour: (h: number) => whole.format(at(h * 60)), span: (e: GlassTimelineEvent) => format.formatRange(at(e.start), at(e.end)) }
  }, [locale])
  const [first, last] = [from * 60, to * 60]
  const clamp = (v: number, low: number, high: number) => Math.min(high, Math.max(low, v))
  const shift = (e: Event, by: number): Event => {
    const start = clamp(e.start + by, first, last - (e.end - e.start))
    return { ...e, start, end: start + e.end - e.start }
  }
  const stretch = (e: Event, by: number): Event => ({ ...e, end: clamp(e.end + by, e.start + step, last) })
  const change = (next: Event | null) => {
    live.current = next
    setDraft(next)
  }
  const save = (next: Event) => {
    setNews(`${next.title}: ${time.span(next)}.`)
    onChange(
      events.map((e) => (e.id === next.id ? next : e)),
      next,
    )
  }

  const { handlers, dragged } = useLift(box, {
    pick: (target) => target.closest<HTMLElement>('[data-event]'),
    onLift(element, at) {
      const event = events.find((e) => e.id === element.dataset.event)!
      // The last few pixels stretch it. A finger gets more of them.
      const day = box.current!
      const lower = element.getBoundingClientRect().bottom - day.getBoundingClientRect().top + day.scrollTop - at.y
      hold.current = { y: at.y, stretch: lower < (matchMedia('(pointer: coarse)').matches ? 18 : 10), event }
      box.current!.dataset.lifted = hold.current.stretch ? 'edge' : 'whole'
      setNear(element)
      change(event)
    },
    onMove(at) {
      const { y, stretch: edge, event } = hold.current
      const snap = (minutes: number) => Math.round(minutes / step) * step
      const by = ((at.y - y) / hour) * 60
      const start = event!
      change(edge ? stretch(start, snap(start.end + by) - start.end) : shift(start, snap(start.start + by) - start.start))
    },
    onDrop() {
      const next = live.current!
      const was = hold.current.event!
      delete box.current!.dataset.lifted
      change(null)
      if (next.start !== was.start || next.end !== was.end) save(next)
    },
    onCancel() {
      delete box.current!.dataset.lifted
      change(null)
    },
  })
  const onKeyDown = (e: KeyboardEvent, event: Event) => {
    const by = { ArrowUp: -step, ArrowDown: step, PageUp: -60, PageDown: 60 }[e.key]
    if (by === undefined || live.current) return
    e.preventDefault()
    const next = e.shiftKey ? stretch(event, by) : shift(event, by)
    if (next.start !== event.start || next.end !== event.end) save(next)
  }
  const shown = useMemo(() => (draft ? events.map((e) => (e.id === draft.id ? draft : e)) : events), [draft, events])
  useLayoutEffect(schedule, [shown])
  const place = useMemo(() => lanes(shown), [shown])
  return (
    <GlassPane radius={22} lensRadius={10} {...glass} role="group" aria-label={label} className={`glass-timeline ${className}`} lensOn={near}>
      {/* The page scrolls it, or its own height does. */}
      <div ref={box} className="glass-timeline-box" {...handlers} onScroll={schedule}>
        <div className="glass-timeline-day" style={{ height: (to - from) * hour }} onPointerLeave={() => live.current || setNear(null)}>
          {Array.from({ length: to - from + 1 }, (_, i) => (
            <div key={i} className="glass-timeline-hour" style={{ top: i * hour }} aria-hidden="true">
              <span>{time.hour(from + i)}</span>
            </div>
          ))}
          <div className="glass-timeline-events">
            {[...shown]
              .sort((a, b) => a.start - b.start)
              .map((event) => {
                const { column, columns } = place.get(event.id)!
                // Beside others it is narrow: the times go on two lines, or only the start is shown.
                const tall = columns < 3 && ((event.end - event.start) / 60) * hour > 66
                return (
                  <button
                    key={event.id}
                    type="button"
                    data-event={event.id}
                    data-short={event.end - event.start < 45 ? '' : undefined}
                    data-held={draft?.id === event.id ? '' : undefined}
                    data-lens-on={near?.dataset.event === event.id ? '' : undefined}
                    aria-describedby={help}
                    style={{ top: ((event.start - first) / 60) * hour, height: ((event.end - event.start) / 60) * hour - 3, left: `${(column / columns) * 100}%`, width: `calc(${100 / columns}% - 4px)`, '--color': event.color } as CSSProperties}
                    onPointerEnter={(e) => e.pointerType === 'mouse' && !live.current && setNear(e.currentTarget)}
                    onFocus={(e) => setNear(e.currentTarget)}
                    onBlur={() => live.current || setNear(null)}
                    onKeyDown={(e) => onKeyDown(e, event)}
                    onClick={(e) => (e.detail === 0 || !dragged.current) && onOpen?.(event)}
                  >
                    <strong>{event.title}</strong>
                    <span data-tall={tall ? '' : undefined} aria-hidden={(columns > 1 && !tall) || undefined}>
                      {columns > 1 && !tall ? time.of(event.start) : time.span(event)}
                    </span>
                    {columns > 1 && !tall && <span className="glass-unseen">{time.span(event)}</span>}
                  </button>
                )
              })}
          </div>
        </div>
      </div>
      <span id={help} hidden>
        Arrow keys move it. With Shift they change its end.
      </span>
      <span role="status" className="glass-unseen">
        {news}
      </span>
    </GlassPane>
  )
}
