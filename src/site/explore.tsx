import { Link, useLocation } from '@tanstack/react-router'
import { useEffect, useRef, useState, type FocusEvent, type KeyboardEvent, type PointerEvent, type ReactNode } from 'react'

import { pages } from '../docs/content'

const Icon = ({ children }: { children: ReactNode }) => (
  <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {children}
  </svg>
)
const COUNT = pages.filter((page) => page.demo).length

/** Everything there is to look at, under one word in the header. */
export function Explore({ on }: { on?: 'gallery' }) {
  const root = useRef<HTMLDivElement>(null)
  const wait = useRef(0)
  const [open, setOpen] = useState(false)
  const { pathname } = useLocation()
  /** A mouse has opened it before it presses. */
  const by = useRef('')
  const later = (next: boolean, ms: number) => {
    clearTimeout(wait.current)
    wait.current = window.setTimeout(() => setOpen(next), ms)
  }
  useEffect(() => () => clearTimeout(wait.current), [])
  useEffect(() => setOpen(false), [pathname])
  useEffect(() => {
    if (!open) return
    const away = (e: globalThis.PointerEvent) => !root.current!.contains(e.target as Node) && setOpen(false)
    addEventListener('pointerdown', away)
    return () => removeEventListener('pointerdown', away)
  }, [open])
  const hover = (next: boolean) => (e: PointerEvent) => {
    if (e.pointerType !== 'mouse' || (!next && by.current === 'keys')) return
    if (next) by.current = 'mouse'
    later(next, next ? 60 : 200)
  }
  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key !== 'Escape' || !open) return
    clearTimeout(wait.current)
    setOpen(false)
    root.current!.querySelector('button')!.focus()
  }
  const onBlur = (e: FocusEvent) => e.relatedTarget && !root.current!.contains(e.relatedTarget) && setOpen(false)
  const words = (title: string, text: string) => (
    <>
      <span>{title}</span>
      <small>{text}</small>
    </>
  )
  return (
    <div ref={root} className="explore" data-open={open ? '' : undefined} onPointerEnter={hover(true)} onPointerLeave={hover(false)} onKeyDown={onKeyDown} onBlur={onBlur}>
      <button
        type="button"
        aria-expanded={open}
        aria-controls="explore"
        onPointerDown={(e) => void (by.current = e.pointerType)}
        onClick={(e) => {
          if (e.detail === 0) by.current = 'keys'
          clearTimeout(wait.current)
          setOpen(by.current === 'mouse' || !open)
        }}
      >
        Explore
        <svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="m4.500 6.500 3.500 3.500 3.500-3.500" />
        </svg>
      </button>
      <div id="explore" className="explore-room">
        <ul>
          <li>
            <Link to="/gallery" aria-current={on ? 'page' : undefined}>
              <Icon>
                <path d="M3 3.500h6v8H3zM11 3.500h6v4h-6zM11 9.500h6v7h-6zM3 13.500h6v3H3z" />
              </Icon>
              {words('Gallery', `All ${COUNT} components, live`)}
            </Link>
          </li>
          {/* Plain links: these pages bring their own styles. */}
          <li>
            <a href="/showcase">
              <Icon>
                <path d="M2.500 4h15v12h-15zM2.500 7.500h15M5 13.500l3-3 2.500 2 2-1.500 2.500 2.500" />
              </Icon>
              {words('Showcase', 'A whole website made with them')}
            </a>
          </li>
          <li>
            <a href="/lab">
              <Icon>
                <path d="M7.500 3h5M8.500 3v5L4 15.500a1 1 0 0 0 .9 1.500h10.200a1 1 0 0 0 .9-1.500L11.500 8V3M6 12.500h8" />
              </Icon>
              {words('Lab', 'Tune the glass on your own picture')}
            </a>
          </li>
        </ul>
      </div>
    </div>
  )
}
