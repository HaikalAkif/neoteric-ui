'use client'

import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from 'react'

import { follow } from './engine/follow'
import { schedule } from './engine/renderer'
import { GlassPane, type GlassPaneProps } from './glass-pane'

export type GlassSlideProps = Pick<GlassPaneProps, 'look' | 'appearance' | 'plain' | 'className' | 'style'> & {
  /** What it does, such as `Slide to pay`. */
  children: ReactNode
  /** Runs when the knob reaches the end. */
  onConfirm: () => void
  /** Shown for a moment afterwards. */
  done?: ReactNode
  /** Shown to someone who can only press: the second press does it. */
  again?: ReactNode
  disabled?: boolean
}

const KNOB = 48
const PAD = 5

/** A knob of glass to push to the end of its track. Let go before that, it glides back. */
export function GlassSlide({ children, onConfirm, done = 'Done', again = 'Press again', disabled, className = '', ...pane }: GlassSlideProps) {
  const track = useRef<HTMLDivElement>(null)
  const [on, setOn] = useState<HTMLElement | null>(null)
  const [saying, setSaying] = useState<'label' | 'again' | 'done'>('label')
  const grip = useRef<{ id: number; from: number } | null>(null)
  const m = useRef({ x: 0, timer: 0, moved: false }).current
  useEffect(() => () => clearTimeout(m.timer), [])

  const room = () => track.current!.clientWidth - KNOB - PAD * 2
  const place = (x: number, glides = false) => {
    m.x = Math.min(room(), Math.max(0, x))
    const { style, dataset } = track.current!
    style.setProperty('--x', `${m.x}px`)
    style.setProperty('--part', String(m.x / room()))
    if (glides) dataset.glides = ''
    else delete dataset.glides
    if (glides) follow(320)
    else schedule()
  }
  const say = (what: 'again' | 'done', ms: number) => {
    clearTimeout(m.timer)
    setSaying(what)
    m.timer = window.setTimeout(() => {
      setSaying('label')
      place(0, true)
    }, ms)
  }
  const confirm = () => {
    grip.current = null
    place(room(), true)
    say('done', 1600)
    navigator.vibrate?.(12)
    onConfirm()
  }
  const pointer = {
    onPointerDown(e: PointerEvent<HTMLElement>) {
      m.moved = false
      if (e.button !== 0 || saying === 'done') return
      e.currentTarget.setPointerCapture(e.pointerId)
      grip.current = { id: e.pointerId, from: e.clientX - m.x }
    },
    onPointerMove(e: PointerEvent<HTMLElement>) {
      if (grip.current?.id !== e.pointerId) return
      const x = e.clientX - grip.current.from
      if (Math.abs(x - m.x) > 3) m.moved = true
      if (!m.moved) return
      place(x)
      if (m.x >= room() - 1) confirm()
    },
    onLostPointerCapture() {
      if (!grip.current) return
      grip.current = null
      if (saying !== 'done') place(0, true)
    },
  }
  const onKeyDown = (e: KeyboardEvent) => {
    const by = { ArrowRight: 0.2, ArrowUp: 0.2, ArrowLeft: -0.2, ArrowDown: -0.2, Escape: -1 }[e.key]
    if (by === undefined || saying === 'done') return
    e.preventDefault()
    const x = m.x + by * room()
    if (x >= room() - 1) confirm()
    else place(x, true)
  }
  const words = { label: children, again, done }
  return (
    <GlassPane radius={29} lensRadius={24} {...pane} ref={track} role="group" className={`glass-slide ${className}`} lensOn={disabled ? null : on} data-off={disabled ? '' : undefined}>
      <span className="glass-slide-fill" aria-hidden="true" />
      {(['label', 'again', 'done'] as const).map((name) => (
        <span key={name} className="glass-slide-text" data-off={name === saying ? undefined : ''} data-label={name === 'label' ? '' : undefined} aria-hidden="true">
          {words[name]}
        </span>
      ))}
      <button
        ref={setOn}
        type="button"
        disabled={disabled}
        data-lens-on=""
        onKeyDown={onKeyDown}
        onBlur={() => saying !== 'done' && !grip.current && m.x && place(0, true)}
        onClick={(e) => {
          // A press alone asks for one more, for people who cannot slide.
          if ((e.detail !== 0 && m.moved) || saying === 'done') return
          if (saying === 'again') confirm()
          else say('again', 4000)
        }}
        {...pointer}
      >
        <span className="glass-unseen">{children}</span>
        <svg viewBox="0 0 20 20" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d={saying === 'done' ? 'm4.5 10.5 3.5 3.5 7.5-8' : 'm5 5 5 5-5 5m6-10 5 5-5 5'} />
        </svg>
      </button>
      <span role="status" className="glass-unseen">
        {saying === 'label' ? null : words[saying]}
      </span>
    </GlassPane>
  )
}
