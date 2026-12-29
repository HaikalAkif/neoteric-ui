'use client'

import { useEffect, useId, useRef, type KeyboardEvent } from 'react'

export type GlassStepperProps = { label: string; value: number; onChange: (value: number) => void; min?: number; max?: number; step?: number; /** The value as it is shown and read aloud. */ format?: (value: number) => string; disabled?: boolean; className?: string }

/** A small number with less and more, for use inside a pane. Holding a button keeps it going. */
export function GlassStepper({ label, value, onChange, min = 0, max = 99, step = 1, format = String, disabled, className = '' }: GlassStepperProps) {
  const id = useId()
  const latest = useRef(value)
  latest.current = value
  const timer = useRef(0)
  // Steps such as 0.1 would leave long tails.
  const places = (String(step).split('.')[1] ?? '').length
  const to = (next: number) => {
    const kept = Math.min(max, Math.max(min, Number(next.toFixed(places))))
    if (kept === latest.current) return
    latest.current = kept
    onChange(kept)
  }
  const stop = () => clearTimeout(timer.current)
  useEffect(() => stop, [])
  /** This press has changed the value already. */
  const done = useRef(false)
  const hold = (by: number, touch: boolean) => {
    // A finger may only be on its way to scroll the page, so it counts when it lifts or stays.
    done.current = !touch
    if (!touch) to(latest.current + by)
    let wait = 400
    const again = () => {
      done.current = true
      const was = latest.current
      to(was + by)
      // At its end the button is off, and may never hear that it was let go.
      if (latest.current === was) return
      wait = Math.max(50, wait * 0.7)
      timer.current = window.setTimeout(again, wait)
    }
    stop()
    timer.current = window.setTimeout(again, wait)
  }
  const onKeyDown = (e: KeyboardEvent) => {
    const next = { ArrowUp: value + step, ArrowRight: value + step, ArrowDown: value - step, ArrowLeft: value - step, PageUp: value + step * 10, PageDown: value - step * 10, Home: min, End: max }[e.key]
    if (next === undefined || disabled) return
    e.preventDefault()
    to(next)
  }
  const button = (name: string, by: number, path: string) => (
    <button
      type="button"
      tabIndex={-1}
      aria-label={name}
      disabled={disabled || (by < 0 ? value <= min : value >= max)}
      onPointerDown={(e) => e.button === 0 && hold(by, e.pointerType === 'touch')}
      onPointerUp={stop}
      onPointerLeave={stop}
      onPointerCancel={stop}
      // A screen reader presses without a pointer.
      onClick={(e) => (e.detail === 0 || !done.current) && to(latest.current + by)}
    >
      <svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
        <path d={path} />
      </svg>
    </button>
  )
  return (
    <div className={`glass-stepper ${className}`} role="group" aria-labelledby={`${id}-label`}>
      <span id={`${id}-label`}>{label}</span>
      {button('Less', -step, 'M3 8h10')}
      <span role="spinbutton" tabIndex={disabled ? undefined : 0} aria-labelledby={`${id}-label`} aria-valuenow={value} aria-valuemin={min} aria-valuemax={max} aria-valuetext={format(value)} aria-disabled={disabled || undefined} onKeyDown={onKeyDown}>
        {format(value)}
      </span>
      {button('More', step, 'M3 8h10M8 3v10')}
    </div>
  )
}
