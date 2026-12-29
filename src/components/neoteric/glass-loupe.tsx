'use client'

import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState, type ComponentProps, type KeyboardEvent, type PointerEvent } from 'react'

import { schedule } from './engine/renderer'
import { GlassPane } from './glass-pane'
import { GlassScene } from './glass-scene'
import { usePicture } from './use-picture'

export type GlassLoupeProps = Omit<ComponentProps<'div'>, 'children'> & {
  src: string
  alt: string
  /** How many times larger it shows things, at first. */
  zoom?: number
  /** Across, in CSS px. */
  size?: number
  /** Where it lies at first, in shares of the picture. */
  start?: { x: number; y: number }
  /** Names the loupe for screen readers. */
  label?: string
}

const LEAST = 1.5
const MOST = 6
const clamp = (v: number, low: number, high: number) => Math.min(high, Math.max(low, v))

/** A round lens to drag over a picture. The glass itself magnifies it, from a finer copy than the page shows. */
export function GlassLoupe({ src, alt, zoom: first = 2.5, size = 148, start = { x: 0.5, y: 0.5 }, label = 'Loupe', className = '', ...rest }: GlassLoupeProps) {
  const root = useRef<HTMLDivElement>(null)
  const loupe = useRef<HTMLDivElement>(null)
  const help = useId()
  const picture = usePicture(src)
  const [zoom, setZoom] = useState(first)
  // In shares of the picture, so that it stays on its spot when the page changes size.
  const m = useRef({ x: start.x, y: start.y, toX: start.x, toY: start.y, frame: 0 }).current
  const latest = useRef(zoom)
  latest.current = zoom
  /** The fingers on it, and how far apart two of them were at first. */
  const fingers = useRef(new Map<number, [number, number]>()).current
  const pinch = useRef<{ apart: number; zoom: number } | null>(null)
  const apart = () => {
    const [a, b] = [...fingers.values()]
    return Math.max(1, Math.hypot(a[0] - b[0], a[1] - b[1]))
  }
  const zoomTo = (to: number) => setZoom(clamp(Math.round(to * 10) / 10, LEAST, MOST))
  const grip = useRef<{ id: number; x: number; y: number } | null>(null)

  const optics = useMemo(() => ({ zoom, blur: 0, saturate: 1, brightness: 1, contrast: 1, tintAlpha: 0, depth: 1.3, bezel: 0.2, maxBezel: 26, dispersion: 0, gloss: 0.3 }), [zoom])

  const place = () => {
    const el = loupe.current
    if (!el || !root.current) return
    const { clientWidth: w, clientHeight: h } = root.current
    const snap = (v: number) => Math.round(v * devicePixelRatio) / devicePixelRatio
    el.style.translate = `${snap(m.x * w - size / 2)}px ${snap(m.y * h - size / 2)}px`
    // The same view in plain CSS, for a browser that cannot draw the glass.
    el.style.setProperty('--size', `${w * zoom}px ${h * zoom}px`)
    el.style.setProperty('--at', `${size / 2 - m.x * w * zoom}px ${size / 2 - m.y * h * zoom}px`)
    schedule()
  }
  const glide = () => {
    if (m.frame) return
    let last = performance.now()
    const step = (now: number) => {
      const near = matchMedia('(prefers-reduced-motion: reduce)').matches ? 1 : 1 - Math.exp((-Math.max(0, now - last) / 1000) * 26)
      last = now
      m.x += (m.toX - m.x) * near
      m.y += (m.toY - m.y) * near
      const rests = Math.abs(m.toX - m.x) + Math.abs(m.toY - m.y) < 0.0004
      if (rests) {
        m.x = m.toX
        m.y = m.toY
      }
      m.frame = rests ? 0 : requestAnimationFrame(step)
      place()
    }
    m.frame = requestAnimationFrame(step)
  }
  /** Sends its middle to a point of the picture, in px. It hangs over the edge only so far that it shows nothing else. */
  const moveTo = (x: number, y: number) => {
    const { clientWidth: w, clientHeight: h } = root.current!
    const edge = size / 2 / zoom
    m.toX = clamp(x, Math.min(edge, w / 2), Math.max(w - edge, w / 2)) / w
    m.toY = clamp(y, Math.min(edge, h / 2), Math.max(h - edge, h / 2)) / h
    glide()
  }
  const moveBy = (x: number, y: number) => moveTo(m.toX * root.current!.clientWidth + x, m.toY * root.current!.clientHeight + y)

  useLayoutEffect(() => {
    place()
    if (root.current!.clientHeight) moveBy(0, 0)
  }, [zoom, size, picture])
  useLayoutEffect(() => {
    const watch = new ResizeObserver(place)
    watch.observe(root.current!)
    return () => watch.disconnect()
  }, [zoom, size])
  useLayoutEffect(
    () => () => {
      cancelAnimationFrame(m.frame)
      m.frame = 0
    },
    [],
  )

  // Two fingers on a trackpad come as a wheel with Ctrl. Only a listener that is not passive keeps the page from zooming.
  useEffect(() => {
    const el = root.current!
    const wheel = (e: WheelEvent) => {
      if (!e.ctrlKey) return
      e.preventDefault()
      setZoom((z) => clamp(z * Math.exp(-clamp(e.deltaY, -30, 30) * 0.01), LEAST, MOST))
    }
    el.addEventListener('wheel', wheel, { passive: false })
    return () => el.removeEventListener('wheel', wheel)
  }, [])

  const pointer = {
    onPointerDown(e: PointerEvent<HTMLElement>) {
      if (e.button !== 0) return
      fingers.set(e.pointerId, [e.clientX, e.clientY])
      if (fingers.size === 2) {
        e.currentTarget.setPointerCapture(e.pointerId)
        pinch.current = { apart: apart(), zoom: latest.current }
        grip.current = null
        return
      }
      const box = root.current!.getBoundingClientRect()
      const [x, y] = [e.clientX - box.x, e.clientY - box.y]
      const on = loupe.current?.contains(e.target as Node)
      grip.current = { id: e.pointerId, x: on ? x - m.x * box.width : 0, y: on ? y - m.y * box.height : 0 }
      e.currentTarget.setPointerCapture(e.pointerId)
      if (!on) moveTo(x, y)
    },
    onPointerMove(e: PointerEvent<HTMLElement>) {
      if (fingers.has(e.pointerId)) fingers.set(e.pointerId, [e.clientX, e.clientY])
      if (pinch.current && fingers.size === 2) return zoomTo((pinch.current.zoom * apart()) / pinch.current.apart)
      if (grip.current?.id !== e.pointerId) return
      const box = root.current!.getBoundingClientRect()
      moveTo(e.clientX - box.x - grip.current.x, e.clientY - box.y - grip.current.y)
    },
    onLostPointerCapture(e: PointerEvent<HTMLElement>) {
      fingers.delete(e.pointerId)
      pinch.current = null
      grip.current = null
    },
  }
  /** A double press shows it twice as large, and back again. */
  const onDoubleClick = () => zoomTo(zoom > first * 1.3 ? first : first * 2)
  const onKeyDown = (e: KeyboardEvent) => {
    const step = e.shiftKey ? 48 : 12
    const nearer = (by: number) => setZoom((z) => clamp(Math.round((z + by) * 2) / 2, LEAST, MOST))
    const keys: Record<string, () => void> = {
      ArrowLeft: () => moveBy(-step, 0),
      ArrowRight: () => moveBy(step, 0),
      ArrowUp: () => moveBy(0, -step),
      ArrowDown: () => moveBy(0, step),
      '+': () => nearer(0.5),
      '=': () => nearer(0.5),
      '-': () => nearer(-0.5),
    }
    if (!keys[e.key] || e.ctrlKey || e.metaKey) return
    e.preventDefault()
    keys[e.key]()
  }
  return (
    <div {...rest} ref={root} className={`glass-loupe ${className}`} {...pointer} onDoubleClick={onDoubleClick}>
      <img src={src} alt={alt} crossOrigin="anonymous" draggable={false} />
      {picture && (
        <GlassScene paint={picture} detail={Math.min(4, first * 1.2)} className="glass-loupe-scene">
          <GlassPane ref={loupe} radius={999} optics={optics} readable={false} role="slider" tabIndex={0} aria-label={label} aria-describedby={help} aria-valuemin={LEAST} aria-valuemax={MOST} aria-valuenow={Math.round(zoom * 10) / 10} aria-valuetext={`${Math.round(zoom * 10) / 10} times larger`} onKeyDown={onKeyDown} className="glass-loupe-lens" style={{ width: size, height: size }}>
            <i aria-hidden="true" style={{ backgroundImage: `url("${src}")` }} />
          </GlassPane>
        </GlassScene>
      )}
      <span id={help} hidden>
        Arrow keys move it. Plus and minus change how much larger it shows.
      </span>
    </div>
  )
}
