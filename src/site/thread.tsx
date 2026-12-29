import { useEffect, useLayoutEffect, useMemo, useRef, type RefObject } from 'react'

import type { Paint } from '@/components/neoteric/engine/renderer'
import { GlassPane } from '@/components/neoteric/glass-pane'
import { GlassScene, useScene } from '@/components/neoteric/glass-scene'

import { useTheme } from './theme'

/** The section being read, and what is on the screen, from and to: 2.5 is the middle of the third section. */
export type Place = { at: number; seen: [number, number]; moved?: () => void }

const BEAD = 32
const MIDDLE = 29
const SWING = 9
const TONES = {
  light: { paper: '#f3f6f6', rest: '#b3c4c8', from: '#12586a', mid: '#e0a050', to: '#e0562b', dot: '#f3f6f6' },
  dark: { paper: '#081015', rest: '#2f454f', from: '#3aa6b5', mid: '#f3cf9b', to: '#f08a5d', dot: '#081015' },
}
const OPTICS = { blur: 0, zoom: 1.35, saturate: 1.1, brightness: 1, contrast: 1, tintAlpha: 0.04, depth: 1.5, bezel: 0.42, dispersion: 0.12, gloss: 0.8 }

/** What moves: the bead's place, its pace, and the time, which carries the ripple along. */
type Motion = { place: number; pace: number; time: number; seen: [number, number] }

const middles = (list: HTMLElement | null) => [...(list?.children ?? [])].map((row) => (row as HTMLElement).offsetTop + (row as HTMLElement).offsetHeight / 2)
const heightAt = (rows: number[], place: number) => {
  const i = Math.min(rows.length - 1, Math.max(0, Math.floor(place)))
  return rows[i] + ((rows[i + 1] ?? rows[i] + 18) - rows[i]) * Math.min(1, place - i)
}
/** The height of a part of a section on its own row: the middle of a section is the middle of its row. */
const edgeAt = (list: HTMLElement | null, part: number) => {
  const rows = list?.children ?? []
  const i = Math.min(rows.length - 1, Math.max(0, Math.floor(part)))
  const row = rows[i] as HTMLElement
  return row.offsetTop + row.offsetHeight * Math.min(1, part - i)
}
const acrossAt = (place: number) => MIDDLE + SWING * Math.cos(Math.PI * place)

/** Moves the bead along the thread, and draws again while it does. */
function Bead({ list, place, motion }: { list: RefObject<HTMLElement | null>; place: Place; motion: Motion }) {
  const scene = useScene()
  const bead = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    if (!scene) return
    const still = matchMedia('(prefers-reduced-motion: reduce)')
    let frame = 0
    let last = 0
    const put = () => {
      const rows = middles(list.current)
      if (!rows.length) return
      bead.current!.style.translate = `${acrossAt(motion.place) - BEAD / 2}px ${heightAt(rows, motion.place) - BEAD / 2}px`
      scene.repaint()
    }
    const step = (now: number) => {
      const dt = Math.min(0.032, last ? (now - last) / 1000 : 0.016)
      last = now
      // A spring with a little give, so that the thread swings when the bead stops.
      motion.pace += ((place.at - motion.place) * 120 - motion.pace * 17) * dt
      motion.place += motion.pace * dt
      motion.time += dt
      const ease = 1 - Math.exp(-dt * 18)
      motion.seen = motion.seen.map((from, i) => from + (place.seen[i] - from) * ease) as [number, number]
      const follows = motion.seen.every((v, i) => Math.abs(v - place.seen[i]) < 0.004)
      if (follows && Math.abs(motion.pace) < 0.01 && Math.abs(place.at - motion.place) < 0.002) {
        motion.pace = 0
        motion.place = place.at
        frame = last = 0
      } else frame = requestAnimationFrame(step)
      put()
    }
    place.moved = () => {
      if (still.matches) {
        motion.place = place.at
        motion.seen = place.seen
        put()
      } else frame ||= requestAnimationFrame(step)
    }
    motion.place = place.at
    motion.seen = place.seen
    put()
    const size = new ResizeObserver(put)
    if (list.current) size.observe(list.current)
    return () => {
      cancelAnimationFrame(frame)
      size.disconnect()
      place.moved = undefined
    }
  }, [scene, list, place, motion])
  return <GlassPane ref={bead} radius={BEAD / 2} optics={OPTICS} readable={false} className="thread-bead" style={{ width: BEAD, height: BEAD }} />
}

/** A thread that winds past the sections, with a glass bead on it that magnifies it. */
export default function Thread({ list, place }: { list: RefObject<HTMLElement | null>; place: Place }) {
  const theme = useTheme()
  const motion = useRef<Motion>({ place: place.at, pace: 0, time: 0, seen: place.seen }).current
  const paint = useMemo<Paint>(() => {
    const tones = TONES[theme]
    return (ctx, w, h) => {
      ctx.fillStyle = tones.paper
      ctx.fillRect(0, 0, w, h)
      const rows = middles(list.current)
      if (!rows.length) return
      const bead = heightAt(rows, motion.place)
      const sway = Math.max(-5, Math.min(5, motion.pace * 1.6))
      const points: [number, number][] = []
      let row = 0
      for (let y = 0; y <= h; y += 3) {
        while (row < rows.length - 2 && y > rows[row + 1]) row++
        const gap = (rows[row + 1] ?? rows[row] + 36) - rows[row]
        const off = Math.abs(y - bead)
        const ripple = sway * Math.sin(off * 0.1 - motion.time * 22) * Math.exp(-off / 70) * Math.min(1, off / 16)
        points.push([acrossAt(row + (y - rows[row]) / gap) + ripple, y])
      }
      const trace = (from: number, to: number) => {
        ctx.beginPath()
        for (const [x, y] of points) if (y >= from && y <= to) ctx.lineTo(x, y)
        ctx.stroke()
      }
      ctx.lineCap = ctx.lineJoin = 'round'
      ctx.lineWidth = 1.5
      ctx.strokeStyle = tones.rest
      trace(0, h)
      // The bright part is what is on the screen. The bead is always on it.
      const from = Math.min(bead, edgeAt(list.current, motion.seen[0]))
      const to = Math.max(bead, edgeAt(list.current, motion.seen[1]))
      const lit = ctx.createLinearGradient(0, from, 0, Math.max(to, from + 1))
      lit.addColorStop(0, tones.from)
      lit.addColorStop(0.55, tones.mid)
      lit.addColorStop(1, tones.to)
      ctx.lineWidth = 3
      ctx.strokeStyle = lit
      trace(from, to)
      rows.forEach((y, i) => {
        // The bead stands in for the knot it is on.
        const near = Math.abs(y - bead)
        if (near < 5) return
        const passed = y >= from - 1 && y <= to + 1
        ctx.beginPath()
        ctx.arc(acrossAt(i), y, passed ? 4 : 3, 0, Math.PI * 2)
        ctx.fillStyle = passed ? lit : tones.dot
        ctx.fill()
        if (passed) return
        ctx.lineWidth = 1.5
        ctx.strokeStyle = tones.rest
        ctx.stroke()
      })
    }
  }, [theme, list, motion])
  useEffect(() => () => void (place.moved = undefined), [place])
  return (
    <GlassScene paint={paint} appearance={theme} className="thread" aria-hidden="true">
      <Bead list={list} place={place} motion={motion} />
    </GlassScene>
  )
}
