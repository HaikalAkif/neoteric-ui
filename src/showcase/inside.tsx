import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'

export const titleOf = (name: string) => name.replace(/(^|-)([a-z])/g, (_, dash, letter) => (dash ? ' ' : '') + letter.toUpperCase())

type Seen = { name: string; x: number; y: number; width: number; height: number }

/** Names the component under the pointer or the keyboard. A press opens its page in the docs. */
export function Inside({ onEnd }: { onEnd: () => void }) {
  const [seen, setSeen] = useState<Seen | null>(null)
  const part = useRef<HTMLElement | null>(null)
  useEffect(() => {
    const root = document.documentElement
    root.dataset.inside = ''
    const range = document.createRange()
    const show = () => {
      if (!part.current?.isConnected) return setSeen(null)
      range.selectNodeContents(part.current)
      const { x, y, width, height } = range.getBoundingClientRect()
      setSeen({ name: part.current.dataset.part!, x, y, width, height })
    }
    const partOf = (target: EventTarget | null) => (target instanceof Element ? target.closest<HTMLElement>('[data-part]') : null)
    const point = (e: Event) => {
      const next = partOf(e.target)
      if (next === part.current) return
      part.current = next
      show()
    }
    // Pressing a component shows what it is instead of using it.
    const open = (e: Event) => {
      const found = partOf(e.target)
      if (!found) return
      e.preventDefault()
      e.stopPropagation()
      if (e.type !== 'click') return
      // A finger points first, and opens with the second press.
      if ((e as PointerEvent).pointerType === 'touch' && found !== touched.current) return void (touched.current = found)
      window.open(`/docs/${found.dataset.part}`, '_blank', 'noopener')
    }
    const touched: { current: HTMLElement | null } = { current: null }
    const escape = (e: KeyboardEvent) => e.key === 'Escape' && onEnd()
    addEventListener('pointerover', point)
    addEventListener('focusin', point)
    addEventListener('pointerdown', open, true)
    addEventListener('click', open, true)
    addEventListener('keydown', escape, true)
    addEventListener('scroll', show, { passive: true, capture: true })
    addEventListener('resize', show)
    return () => {
      delete root.dataset.inside
      removeEventListener('pointerover', point)
      removeEventListener('focusin', point)
      removeEventListener('pointerdown', open, true)
      removeEventListener('click', open, true)
      removeEventListener('keydown', escape, true)
      removeEventListener('scroll', show, { capture: true })
      removeEventListener('resize', show)
    }
  }, [])
  return createPortal(
    <div className="md-inside" role="status">
      {seen ? (
        <div className="md-frame" style={{ translate: `${seen.x - 6}px ${seen.y - 6}px`, width: seen.width + 12, height: seen.height + 12 }}>
          <span data-low={seen.y < 44 ? '' : undefined}>{titleOf(seen.name)}</span>
        </div>
      ) : (
        <p>Point at anything to see which component it is. Press to open its page, Escape to stop.</p>
      )}
    </div>,
    document.body,
  )
}
