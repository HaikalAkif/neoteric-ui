'use client'

import { useContext, useLayoutEffect, useState, type RefObject } from 'react'

import type { Appearance, Optics } from './engine/look'
import { GlassDefaults } from './glass-scene'

/** Quiet glass, so that the colours of a chart look the same over any picture. */
const QUIET: Record<Appearance, Partial<Optics>> = { dark: { tintAlpha: 0.66, saturate: 1 }, light: { tintAlpha: 0.84, saturate: 1 } }

export function useQuiet(own?: Appearance) {
  const { appearance } = useContext(GlassDefaults)
  return QUIET[own ?? appearance ?? 'dark']
}

/** How wide an element is, CSS px. 0 until it is known. */
export function useWidth(ref: RefObject<HTMLElement | null>) {
  const [width, setWidth] = useState(0)
  useLayoutEffect(() => {
    const el = ref.current!
    const read = () => setWidth(el.clientWidth)
    read()
    const size = new ResizeObserver(read)
    size.observe(el)
    return () => size.disconnect()
  }, [ref])
  return width
}

/** The colours in their order. There are six, and the rest is grey. */
export const colorOf = (i: number, own?: string) => own ?? (i < 6 ? `var(--glass-c${i + 1})` : 'var(--glass-ink-soft)')
