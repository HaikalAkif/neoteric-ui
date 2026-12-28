'use client'

import { useMemo, type PointerEvent } from 'react'

/** The most a line stretches, CSS px. */
const MOST = 26

/** Lets a line with a native range input in it stretch when the hand pulls past its end. CSS does the rest. */
export function useElastic() {
  return useMemo(() => {
    const line = (e: PointerEvent<HTMLElement>) => e.currentTarget.querySelector<HTMLElement>('div, input[type="range"]')!
    const end = (e: PointerEvent<HTMLElement>) => {
      delete e.currentTarget.dataset.pulled
      e.currentTarget.style.removeProperty('--stretch')
    }
    return {
      onPointerMove(e: PointerEvent<HTMLElement>) {
        const root = e.currentTarget
        const input = e.target as HTMLInputElement
        if (!e.buttons || input.type !== 'range' || input.disabled) return
        const el = line(e)
        // Its own box would grow with the stretch, so the width is the one it was laid out with.
        const box = root.getBoundingClientRect()
        const start = box.x + el.offsetLeft - ((el.offsetParent === root.offsetParent && root.offsetLeft) || 0)
        const over = e.clientX < start ? e.clientX - start : Math.max(0, e.clientX - start - el.offsetWidth)
        // It gives way less and less.
        const by = MOST * (1 - Math.exp(-Math.abs(over) / 110))
        root.dataset.pulled = over < 0 ? 'start' : 'end'
        root.style.setProperty('--stretch', String(by / el.offsetWidth))
      },
      onPointerUp: end,
      onPointerCancel: end,
      onLostPointerCapture: end,
    }
  }, [])
}
