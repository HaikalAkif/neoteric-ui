import { createContext, useCallback, useContext, useEffect, useLayoutEffect, useRef, useState, type ComponentProps, type ReactNode } from 'react'

import type { Appearance } from '@/components/neoteric/engine/look'
import type { Paint } from '@/components/neoteric/engine/renderer'
import { GlassDefaults, GlassScene, useScene } from '@/components/neoteric/glass-scene'

import { pictureOf, type Work } from './art'
import { TALL } from './first'

/** The whole picture where the glass is painted, cut as `object-fit: cover` cuts it on the page. */
function drawCover(ctx: CanvasRenderingContext2D, img: HTMLImageElement, box: DOMRect) {
  const { naturalWidth: w, naturalHeight: h } = img
  const [x = 50, y = 50] = getComputedStyle(img).objectPosition.split(' ').map(parseFloat)
  const scale = Math.max(box.width / w, box.height / h)
  const [sw, sh] = [box.width / scale, box.height / scale]
  ctx.drawImage(img, ((w - sw) * x) / 100, ((h - sh) * y) / 100, sw, sh, box.x, box.y, box.width, box.height)
}

const onScreen = (box: DOMRect) => box.width > 0 && box.bottom > 0 && box.top < innerHeight && box.right > 0 && box.left < innerWidth

/**
 * One backdrop for the whole site. It shows nothing itself: it is a copy of the walls and the paintings where they are
 * on the screen in this moment, so that glass over them bends what is really behind it, also while the page moves.
 */
export function Daylight({ appearance, children }: { appearance: Appearance; children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null)
  const paint = useCallback<Paint>((ctx, w, h) => {
    const el = root.current
    if (!el) return
    ctx.fillStyle = getComputedStyle(el).backgroundColor
    ctx.fillRect(0, 0, w, h)
    for (const part of el.querySelectorAll<HTMLElement>('[data-live]')) {
      const box = part.getBoundingClientRect()
      if (!onScreen(box)) continue
      if (part instanceof HTMLImageElement) {
        if (part.complete && part.naturalWidth) drawCover(ctx, part, box)
        // The page lays a veil over some of them, so that words can be read.
        if (part.dataset.dim) {
          ctx.fillStyle = part.dataset.dim
          ctx.fillRect(box.x, box.y, box.width, box.height)
        }
      } else {
        ctx.fillStyle = getComputedStyle(part).backgroundColor
        ctx.fillRect(box.x, box.y, box.width, box.height)
      }
    }
  }, [])
  return (
    // It only shows through frosted glass, so half as fine as the screen is fine enough.
    <GlassScene paint={paint} appearance={appearance} detail={0.5} className="md">
      <div ref={root} className="md-root">
        <Follow root={root} />
        {children}
      </div>
    </GlassScene>
  )
}

function Follow({ root }: { root: { current: HTMLDivElement | null } }) {
  const scene = useScene()
  useEffect(() => {
    const el = root.current
    if (!scene || !el) return
    const again = () => scene.repaint()
    let some = true
    const moved = () => {
      // Over a bare wall nothing changes behind the glass.
      const now = [...el.querySelectorAll('[data-live]')].some((part) => onScreen(part.getBoundingClientRect()))
      if (now || some) again()
      some = now
    }
    const size = new ResizeObserver(again)
    size.observe(el)
    // Something new hangs on the wall, or a wall has another colour.
    const change = new MutationObserver((all) => all.some((m) => m.type === 'childList' || (m.target as HTMLElement).dataset?.live !== undefined) && again())
    change.observe(el, { childList: true, subtree: true, attributes: true, attributeFilter: ['style', 'src'] })
    addEventListener('scroll', moved, { capture: true, passive: true })
    el.addEventListener('load', again, true)
    return () => {
      size.disconnect()
      change.disconnect()
      removeEventListener('scroll', moved, { capture: true })
      el.removeEventListener('load', again, true)
    }
  }, [scene])
  return null
}

/** A painting that the glass can bend. */
export const Painting = ({ work, small, tall, alt, ...rest }: { work: Work; small?: boolean; /** Its middle alone, for a screen that shows no more. */ tall?: string; 'data-dim'?: string } & ComponentProps<'img'>) => {
  const img = <img data-live="" src={pictureOf(work.id, small)} alt={alt ?? `${work.title}, by ${work.artist}`} draggable={false} {...rest} />
  if (!tall) return img
  return (
    <picture>
      <source media={TALL} srcSet={tall} />
      {img}
    </picture>
  )
}

/** Whether words and glass are for a dark or a light place. */
const ToneContext = createContext<Appearance>('light')
export const useTone = () => useContext(ToneContext)
export function Tone({ is, children }: { is: Appearance; children: ReactNode }) {
  return (
    <ToneContext value={is}>
      <GlassDefaults value={{ appearance: is }}>{children}</GlassDefaults>
    </ToneContext>
  )
}

/** The tone of the place that lies at this height of the screen, for glass that stays while the page moves. */
export function useToneAt(y: number, otherwise: Appearance) {
  const [tone, setTone] = useState<Appearance | null>(null)
  useLayoutEffect(() => {
    let frame = 0
    const read = () => {
      frame = 0
      const at = y < 0 ? innerHeight + y : y
      // Later ones lie over earlier ones. A button has a tone too, but a different kind.
      const under = [...document.querySelectorAll<HTMLElement>('.md :is([data-tone=light], [data-tone=dark])')].filter((el) => {
        const box = el.getBoundingClientRect()
        return box.top <= at && box.bottom > at
      })
      setTone((under.at(-1)?.dataset.tone as Appearance | undefined) ?? null)
    }
    const later = () => (frame ||= requestAnimationFrame(read))
    read()
    const change = new MutationObserver(later)
    change.observe(document.querySelector('.md-main')!, { childList: true, subtree: true, attributes: true, attributeFilter: ['data-tone'] })
    addEventListener('scroll', later, { passive: true })
    addEventListener('resize', later)
    return () => {
      cancelAnimationFrame(frame)
      change.disconnect()
      removeEventListener('scroll', later)
      removeEventListener('resize', later)
    }
  }, [y])
  return tone ?? otherwise
}
