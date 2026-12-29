'use client'

import { useContext, useId, useLayoutEffect, useRef, useState, type ComponentProps, type FocusEvent, type KeyboardEvent, type MouseEvent, type PointerEvent, type ReactNode } from 'react'

import { GlassPane, InPane, type GlassPaneProps } from './glass-pane'

export type GlassHoldProps = Omit<ComponentProps<'button'>, 'onClick' | 'type'> &
  Pick<GlassPaneProps, 'look' | 'appearance' | 'radius' | 'plain'> & {
    /** Runs once the button was held to the end. */
    onHold: () => void
    seconds?: number
    /** Fills with red, for what cannot be undone. */
    danger?: boolean
    /** Shown for a moment afterwards, such as `Deleted`. */
    done?: ReactNode
    /** Shown after a press that was too short. */
    hint?: ReactNode
    /** Shown to someone whose device can only press: the second press does it. */
    again?: ReactNode
  }

type Saying = 'label' | 'hint' | 'again' | 'done'

/** A press made by a screen reader or by voice, which cannot be held. */
const pressedForThem = (e: PointerEvent) => e.nativeEvent.width === 0 && e.nativeEvent.height === 0

/** A button that has to be held down. The colour fills it on the way, and drains when it is let go. */
export function GlassHold({ onHold, seconds = 1.2, danger, done, hint = 'Keep holding', again = 'Press again', look, appearance, radius = 24, plain, className = '', style, children, disabled, ...rest }: GlassHoldProps) {
  const inside = useContext(InPane)
  const help = useId()
  const fill = useRef<HTMLSpanElement>(null)
  const [face, setFace] = useState<HTMLElement | null>(null)
  const [hot, setHot] = useState(false)
  const [saying, setSaying] = useState<Saying>('label')
  const run = useRef({ at: 0, held: false, spent: false, frame: 0, timer: 0 })
  const byHand = useRef(false)
  const finish = useRef(onHold)
  finish.current = onHold

  useLayoutEffect(() => {
    const r = run.current
    return () => {
      cancelAnimationFrame(r.frame)
      clearTimeout(r.timer)
      r.frame = 0
    }
  }, [])
  const say = (what: Saying, ms: number) => {
    clearTimeout(run.current.timer)
    setSaying(what)
    run.current.timer = window.setTimeout(() => setSaying('label'), ms)
  }
  const complete = () => {
    run.current.spent = true
    if (done) say('done', 1600)
    else setSaying('label')
    navigator.vibrate?.(12)
    finish.current()
  }
  const move = () => {
    const r = run.current
    if (r.frame) return
    let last = performance.now()
    const step = (now: number) => {
      const dt = Math.max(0, now - last) / 1000
      last = now
      r.at = r.held && !r.spent ? Math.min(1, r.at + dt / seconds) : Math.max(0, r.at - dt / 0.28)
      fill.current?.style.setProperty('--at', String(r.at))
      r.frame = r.at > 0 || r.held ? requestAnimationFrame(step) : 0
      if (r.at === 1 && !r.spent) complete()
    }
    r.frame = requestAnimationFrame(step)
  }
  const press = () => {
    if (disabled || run.current.held) return
    Object.assign(run.current, { held: true, spent: false })
    clearTimeout(run.current.timer)
    setSaying('label')
    move()
  }
  /** `short` is a press that ended too soon, and was not taken back. */
  const letGo = (short: boolean) => {
    const r = run.current
    if (!r.held) return
    r.held = false
    if (short && !r.spent) say('hint', 1600)
  }
  const own = {
    ...rest,
    disabled,
    'aria-describedby': [rest['aria-describedby'], help].filter(Boolean).join(' '),
    onPointerDown(e: PointerEvent<HTMLButtonElement>) {
      rest.onPointerDown?.(e)
      byHand.current = !pressedForThem(e)
      if (e.button === 0 && byHand.current) press()
    },
    onPointerUp(e: PointerEvent<HTMLButtonElement>) {
      rest.onPointerUp?.(e)
      letGo(true)
    },
    onPointerCancel(e: PointerEvent<HTMLButtonElement>) {
      rest.onPointerCancel?.(e)
      letGo(false)
    },
    onPointerEnter(e: PointerEvent<HTMLButtonElement>) {
      rest.onPointerEnter?.(e)
      setHot(true)
    },
    onPointerLeave(e: PointerEvent<HTMLButtonElement>) {
      rest.onPointerLeave?.(e)
      setHot(false)
      byHand.current = false
      letGo(false)
    },
    onFocus(e: FocusEvent<HTMLButtonElement>) {
      rest.onFocus?.(e)
      setHot(true)
    },
    onBlur(e: FocusEvent<HTMLButtonElement>) {
      rest.onBlur?.(e)
      setHot(false)
      letGo(false)
    },
    onKeyDown(e: KeyboardEvent<HTMLButtonElement>) {
      rest.onKeyDown?.(e)
      if (e.key === 'Escape') letGo(false)
      if (e.key !== ' ' && e.key !== 'Enter') return
      // Held keys must not press the button.
      e.preventDefault()
      if (!e.repeat) press()
    },
    onKeyUp(e: KeyboardEvent<HTMLButtonElement>) {
      rest.onKeyUp?.(e)
      if (e.key !== ' ' && e.key !== 'Enter') return
      e.preventDefault()
      letGo(true)
    },
    onClick(e: MouseEvent<HTMLButtonElement>) {
      // After a press by hand the click says nothing new. One with no press before it was made by a device.
      if (byHand.current) return void (byHand.current = false)
      if (e.defaultPrevented) return
      if (saying === 'again') complete()
      else if (saying === 'label') say('again', 5000)
    },
    onContextMenu(e: MouseEvent<HTMLButtonElement>) {
      rest.onContextMenu?.(e)
      if (run.current.held) e.preventDefault()
    },
  }
  const words: [Saying, ReactNode][] = [
    ['label', children],
    ['hint', hint],
    ['again', again],
    ['done', done],
  ]
  // All of them take their room, so that the button keeps its width.
  const text = words.map(([name, what]) => (
    <span key={name} data-off={name === saying ? undefined : ''} aria-hidden={name === saying ? undefined : true}>
      {what}
    </span>
  ))
  const body = (
    <>
      <span className="glass-hold-text">{text}</span>
      <span ref={fill} className="glass-hold-text glass-hold-fill" aria-hidden="true">
        {text}
      </span>
    </>
  )
  const mark = { 'data-danger': danger ? '' : undefined }
  return (
    <>
      {inside ? (
        <button type="button" {...own} {...mark} className={`glass-button glass-hold ${className}`} style={style}>
          {body}
        </button>
      ) : (
        <GlassPane {...({ type: 'button', ...own, ...mark } as object)} as="button" {...{ look, appearance, radius, plain }} style={style} className={`glass-press glass-hold ${className}`} lensOn={hot && !disabled ? face : null} lensRadius={radius - 4}>
          <span ref={setFace} className="glass-press-face" data-lens-on={hot ? '' : undefined} />
          {body}
        </GlassPane>
      )}
      <span id={help} hidden>
        Hold it down for {seconds} seconds.
      </span>
      <span role="status" className="glass-unseen">
        {saying === 'label' ? null : words.find(([name]) => name === saying)![1]}
      </span>
    </>
  )
}
