'use client'

import { useId, useRef, useState, type ReactNode } from 'react'

import { fromBackdrop } from './engine/backdrop'
import { follow } from './engine/follow'
import { GlassPane, type GlassPaneProps } from './glass-pane'

export type GlassExpandProps = Pick<GlassPaneProps, 'look' | 'appearance' | 'plain' | 'radius' | 'className' | 'style'> & {
  title: string
  /** Shown on the card, and at the top when it is open. */
  children?: ReactNode
  /** Shown only when it is open. */
  more: ReactNode
  onOpen?: () => void
  onClose?: () => void
}

const MS = 460
const EASE = 'cubic-bezier(0.25, 1, 0.3, 1)'

/** A card that grows into a window of its own, and goes back to its place. */
export function GlassExpand({ title, children, more, onOpen, onClose, radius = 26, className = '', style, ...glass }: GlassExpandProps) {
  const id = useId()
  const card = useRef<HTMLDivElement>(null)
  const dialog = useRef<HTMLDialogElement>(null)
  const run = useRef<Animation | null>(null)
  const [open, setOpen] = useState(false)
  const [leaving, setLeaving] = useState(false)

  /** Moves the window between the card's place and its own. */
  const move = (back: boolean) => {
    const el = dialog.current!
    // Turned around on its way, it goes back from where it is.
    const now = el.getBoundingClientRect()
    run.current?.cancel()
    delete el.dataset.moving
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return null
    const box = (r: DOMRect) => ({ left: `${r.x}px`, top: `${r.y}px`, width: `${r.width}px`, height: `${r.height}px` })
    const [small, large] = [box(card.current!.getBoundingClientRect()), box(back ? now : el.getBoundingClientRect())]
    el.dataset.moving = ''
    const go = el.animate(back ? [large, small] : [small, large], { duration: back ? MS * 0.75 : MS, easing: EASE, fill: 'forwards' })
    run.current = go
    follow(MS + 60)
    return go
  }
  const settle = () => {
    run.current?.cancel()
    run.current = null
    delete dialog.current!.dataset.moving
    follow(60)
  }
  const show = () => {
    if (dialog.current!.open) return
    setOpen(true)
    setLeaving(false)
    dialog.current!.showModal()
    const go = move(false)
    if (go) go.onfinish = settle
    onOpen?.()
  }
  const hide = () => {
    if (leaving) return
    setLeaving(true)
    const go = move(true)
    if (go) go.onfinish = () => dialog.current?.close()
    else dialog.current!.close()
  }
  const closed = () => {
    settle()
    setOpen(false)
    setLeaving(false)
    // Safari does not focus a button that is pressed, so it has nothing to go back to.
    card.current!.querySelector('button')!.focus({ preventScroll: true })
    onClose?.()
  }
  return (
    <>
      <GlassPane {...glass} ref={card} radius={radius} className={`glass-expand ${className}`} style={style} data-away={open ? '' : undefined}>
        <h3>
          <button type="button" aria-haspopup="dialog" onClick={show}>
            {title}
          </button>
          <svg viewBox="0 0 20 20" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M11.500 3.5h5v5M16 4l-5 5M8.500 16.5h-5v-5M4 16l5-5" />
          </svg>
        </h3>
        {children}
      </GlassPane>
      <dialog
        ref={dialog}
        className="glass-expand-window"
        data-leaving={leaving ? '' : undefined}
        aria-labelledby={id}
        onClose={closed}
        onCancel={(e) => {
          if (e.target !== dialog.current) return
          e.preventDefault()
          hide()
        }}
        {...fromBackdrop(hide)}
      >
        <GlassPane {...glass} radius={radius} present={open}>
          <div className="glass-expand-body">
            <h2 id={id}>{title}</h2>
            {open && (
              <>
                {children}
                <div className="glass-expand-more">{more}</div>
              </>
            )}
          </div>
          <button type="button" className="glass-icon-button" aria-label="Close" onClick={hide}>
            <svg viewBox="0 0 20 20" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
              <path d="m5 5 10 10m0-10L5 15" />
            </svg>
          </button>
        </GlassPane>
      </dialog>
    </>
  )
}
