'use client'

import { useEffect, useRef, useState, type ReactNode } from 'react'

import { GlassPane, type GlassPaneProps } from './glass-pane'

export type GlassCountdownProps = Pick<GlassPaneProps, 'look' | 'appearance' | 'plain' | 'className' | 'style'> & {
  /** What it counts down to, in words. */
  label: string
  /** The moment itself: a date, or milliseconds as from `Date.now()`. */
  to: Date | number
  /** Runs when it gets to nothing while it is shown. */
  onEnd?: () => void
  /** Shown afterwards. */
  done?: ReactNode
  /** Under the numbers: days, hours, minutes and seconds. */
  names?: [string, string, string, string]
}

/** The time that is left until something. Only the numbers that change move. */
export function GlassCountdown({ label, to, onEnd, done = 'It is time', names = ['Days', 'Hours', 'Minutes', 'Seconds'], className = '', ...glass }: GlassCountdownProps) {
  const end = +to
  // Unknown until it runs in the browser, whose clock counts.
  const [left, setLeft] = useState<number | null>(null)
  const [last, setLast] = useState<HTMLElement | null>(null)
  const ended = useRef(onEnd)
  useEffect(() => {
    ended.current = onEnd
  })
  useEffect(() => {
    let timer = 0
    let ran = false
    const tick = () => {
      clearTimeout(timer)
      const ms = end - Date.now()
      setLeft(Math.max(0, Math.ceil(ms / 1000)))
      if (ms > 0) {
        ran = true
        // On the second, however late the last tick was. The longest a timer can wait is far more than this.
        timer = window.setTimeout(tick, (ms % 1000) + 5 || 1000)
      } else if (ran) {
        ran = false
        ended.current?.()
      }
    }
    tick()
    // A page in the background is slowed down, so it looks again when it comes back.
    document.addEventListener('visibilitychange', tick)
    return () => {
      clearTimeout(timer)
      document.removeEventListener('visibilitychange', tick)
    }
  }, [end])
  const s = left ?? 0
  const parts = [Math.floor(s / 86400), Math.floor(s / 3600) % 24, Math.floor(s / 60) % 60, s % 60]
  const from = left !== null && parts[0] === 0 ? 1 : 0
  return (
    <GlassPane radius={24} lensRadius={16} {...glass} role="timer" aria-label={label} className={`glass-countdown ${className}`} lensOn={left === 0 ? null : last}>
      <p>{label}</p>
      {left === 0 ? (
        <strong>{done}</strong>
      ) : (
        <div aria-hidden="true" data-unknown={left === null ? '' : undefined}>
          {parts.slice(from).map((n, i) => (
            <span key={names[from + i]} ref={from + i === 3 ? setLast : undefined} data-lens-on={from + i === 3 ? '' : undefined}>
              <b>
                {[...String(n).padStart(2, '0')].map((d, k, all) => (
                  <Digit key={all.length - k} now={d} />
                ))}
              </b>
              <small>{names[from + i]}</small>
            </span>
          ))}
        </div>
      )}
      <span className="glass-unseen">
        {left
          ? parts
              .map((n, i) => (n ? `${n} ${names[i].toLowerCase()}` : ''))
              .filter(Boolean)
              .join(', ')
          : ''}
      </span>
      <span role="status" className="glass-unseen">
        {left === 0 ? done : ''}
      </span>
    </GlassPane>
  )
}

function Digit({ now }: { now: string }) {
  const [pair, setPair] = useState<{ now: string; was: string | null }>({ now, was: null })
  if (pair.now !== now) setPair({ now, was: pair.now })
  return (
    <i>
      <i key={now} data-in={pair.was === null ? undefined : ''}>
        {now}
      </i>
      {pair.was !== null && (
        <i key={`${pair.was}-${now}`} data-out="">
          {pair.was}
        </i>
      )}
    </i>
  )
}
