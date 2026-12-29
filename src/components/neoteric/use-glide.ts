'use client'

import { useEffect, useLayoutEffect, useRef, type KeyboardEvent, type PointerEvent } from 'react'

import { schedule } from './engine/renderer'

type Glide = {
  /** The last step; the first is 0. */
  last: number
  at: number
  /** CSS px from one step to the next. */
  size: number
  onStep: (step: number) => void
  /** Puts everything where it belongs for this place, which may lie between two steps or past an end. */
  draw: (at: number) => void
  disabled?: boolean
}

const STIFF = 170
const CALM = 24

/** Something long that is pulled along under a fixed mark. It can be thrown, gives way past its ends, and lands on a step. */
export function useGlide(options: Glide) {
  const latest = useRef(options)
  latest.current = options
  const run = useRef({ x: options.at, v: 0, to: options.at, step: options.at, frame: 0, last: 0, hand: null as null | { id: number; from: number; x: number; t: number; px: number; moved: boolean } }).current
  const keep = (step: number) => Math.min(latest.current.last, Math.max(0, step))

  const show = () => {
    latest.current.draw(run.x)
    schedule()
    const step = keep(Math.round(run.x))
    if (step === run.step || latest.current.disabled) return
    run.step = step
    latest.current.onStep(step)
  }
  const tick = (now: number) => {
    const dt = Math.min(0.032, run.last ? (now - run.last) / 1000 : 1 / 60)
    run.last = now
    for (let i = 0; i < 4; i++) {
      run.v += (STIFF * (run.to - run.x) - CALM * run.v) * (dt / 4)
      run.x += run.v * (dt / 4)
    }
    const rests = Math.abs(run.to - run.x) < 0.002 && Math.abs(run.v) < 0.02
    if (rests) {
      run.x = run.to
      run.v = 0
    }
    show()
    run.frame = rests ? 0 : requestAnimationFrame(tick)
    if (rests) run.last = 0
  }
  const go = (to: number) => {
    run.to = keep(to)
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
      run.x = run.to
      run.v = 0
      return show()
    }
    if (!run.frame) run.frame = requestAnimationFrame(tick)
  }
  const stop = () => {
    cancelAnimationFrame(run.frame)
    run.frame = 0
    run.last = 0
  }
  useLayoutEffect(() => latest.current.draw(run.x))
  useEffect(() => {
    // Set from outside. While it is on its way there itself, there is nothing to do.
    if (!run.hand && options.at !== run.step) {
      run.step = options.at
      go(options.at)
    }
  }, [options.at, options.last])
  useLayoutEffect(() => stop, [])

  const end = (e: PointerEvent<HTMLElement>) => {
    const { hand } = run
    if (hand?.id !== e.pointerId) return
    run.hand = null
    if (!hand.moved) return
    if (e.timeStamp - hand.t > 90) run.v = 0
    go(Math.round(run.x + run.v * 0.22))
  }
  return {
    go,
    /** Whether the press that just ended has pulled it along, so it is not also a click. */
    pulled: useRef(false),
    handlers: {
      onPointerDown(e: PointerEvent<HTMLElement>) {
        if (e.button !== 0 || latest.current.disabled || run.hand) return
        stop()
        run.v = 0
        run.hand = { id: e.pointerId, from: run.x, x: e.clientX, t: e.timeStamp, px: e.clientX, moved: false }
        if (run.x !== run.to) run.hand.moved = true
      },
      onPointerMove(e: PointerEvent<HTMLElement>) {
        const { hand } = run
        if (hand?.id !== e.pointerId) return
        const { last, size } = latest.current
        if (!hand.moved) {
          if (Math.abs(e.clientX - hand.x) < 4) return
          hand.moved = true
          e.currentTarget.setPointerCapture(e.pointerId)
        }
        const asked = hand.from - (e.clientX - hand.x) / size
        const over = asked < 0 ? asked : asked > last ? asked - last : 0
        const room = 56 / size
        run.x = keep(asked) + (asked >= 0 && asked <= last ? asked - keep(asked) : Math.sign(over) * room * (1 - Math.exp(-Math.abs(over) / (room * 2))))
        const dt = Math.max(1, e.timeStamp - hand.t) / 1000
        run.v = run.v * 0.4 + (-(e.clientX - hand.px) / size / dt) * 0.6
        hand.px = e.clientX
        hand.t = e.timeStamp
        show()
      },
      onPointerUp: end,
      onPointerCancel: end,
      onLostPointerCapture: end,
    },
    onKeyDown(e: KeyboardEvent, page = 10) {
      if (latest.current.disabled) return
      const { last } = latest.current
      const to = { ArrowLeft: run.to - 1, ArrowRight: run.to + 1, ArrowDown: run.to - 1, ArrowUp: run.to + 1, PageDown: run.to - page, PageUp: run.to + page, Home: 0, End: last }[e.key]
      if (to === undefined) return
      e.preventDefault()
      go(to)
    },
  }
}
