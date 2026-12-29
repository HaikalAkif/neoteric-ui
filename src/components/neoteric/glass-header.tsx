'use client'

import { useEffect, useId, useLayoutEffect, useRef, useState, type KeyboardEvent, type MouseEvent, type ReactNode } from 'react'

import { follow } from './engine/follow'
import { GlassPane, type GlassPaneProps } from './glass-pane'
import { useWidth } from './use-chart'

export type GlassHeaderLink = { label: string; href: string; detail?: string; icon?: ReactNode }
export type GlassHeaderItem = { id: string; label: string } & ({ href: string } | { links: GlassHeaderLink[] })
export type GlassHeaderProps = Pick<GlassPaneProps, 'look' | 'appearance' | 'plain' | 'className' | 'style'> & {
  label: string
  /** The name or the mark, at the start. */
  brand: ReactNode
  items: GlassHeaderItem[]
  /** At the end, such as a button. */
  end?: ReactNode
  /** The `href` of the open page. */
  here?: string
  /** For an app with its own router: go there, and call `preventDefault`. */
  onGo?: (href: string, event: MouseEvent) => void
}

/** The head of a site. Its menus share one pane, which changes its size and place on the way from one to the next. */
export function GlassHeader({ label, brand, items, end, here, onGo, className = '', style, ...glass }: GlassHeaderProps) {
  const id = useId()
  const root = useRef<HTMLElement>(null)
  const panel = useRef<HTMLDivElement>(null)
  const narrow = useWidth(root) < 680
  const [open, setOpen] = useState<string | null>(null)
  const [side, setSide] = useState(0)
  const [near, setNear] = useState<HTMLElement | null>(null)
  const wait = useRef(0)
  /** What the last press was made with: a pointer, or the keys. A mouse has opened the menu before it presses. */
  const by = useRef('')
  const was = useRef<string | null>(null)
  const later = (next: string | null, ms: number) => {
    clearTimeout(wait.current)
    wait.current = window.setTimeout(() => show(next), ms)
  }
  const show = (next: string | null) => {
    clearTimeout(wait.current)
    setOpen((now) => {
      const order = (one: string | null) => items.findIndex((item) => item.id === one)
      setSide(now && next ? Math.sign(order(next) - order(now)) : 0)
      return next
    })
  }
  useEffect(() => () => clearTimeout(wait.current), [])
  useEffect(() => setOpen(null), [narrow])
  useLayoutEffect(() => {
    const el = panel.current
    if (!open || !el) return void (was.current = null)
    const inner = el.querySelector<HTMLElement>('[data-now]')!
    const all = root.current!.getBoundingClientRect()
    // It opens at its size, and only changes on a spring from one menu to the next.
    if (!was.current) el.style.transition = 'none'
    // Its height depends on its width.
    if (narrow) el.style.width = `${all.width}px`
    const button = root.current!.querySelector<HTMLElement>(`[data-item="${CSS.escape(open)}"]`)?.getBoundingClientRect()
    const [w, h] = [narrow ? all.width : inner.offsetWidth, inner.offsetHeight]
    const x = narrow || !button ? 0 : Math.min(Math.max(0, button.x + button.width / 2 - all.x - w / 2), Math.max(0, all.width - w))
    Object.assign(el.style, { width: `${w}px`, height: `${h}px`, translate: `${x}px 0` })
    if (!was.current) {
      el.getBoundingClientRect()
      el.style.transition = ''
    }
    was.current = open
    follow(620)
  }, [open, narrow])
  useEffect(() => {
    if (!open) return
    const away = (e: globalThis.PointerEvent) => !root.current!.contains(e.target as Node) && show(null)
    addEventListener('pointerdown', away)
    return () => removeEventListener('pointerdown', away)
  }, [open])

  const go = (href: string) => (e: MouseEvent) => {
    show(null)
    onGo?.(href, e)
  }
  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'Escape' && open) {
      e.stopPropagation()
      root.current!.querySelector<HTMLElement>(narrow ? '[data-menu]' : `[data-item="${CSS.escape(open)}"]`)?.focus()
      return show(null)
    }
    if (e.key === 'ArrowDown' && open && (e.target as HTMLElement).closest('nav')) {
      e.preventDefault()
      panel.current!.querySelector<HTMLElement>('a')?.focus()
    }
  }
  const link = ({ label: name, href, detail, icon }: GlassHeaderLink) => (
    <a key={href + name} href={href} aria-current={href === here ? 'page' : undefined} onClick={go(href)}>
      {icon && <i aria-hidden="true">{icon}</i>}
      <span>
        <strong>{name}</strong>
        {detail && <small>{detail}</small>}
      </span>
    </a>
  )
  const now = items.find((item) => item.id === open)
  return (
    <header
      ref={root}
      className={`glass-header ${className}`}
      style={style}
      onKeyDown={onKeyDown}
      onPointerLeave={(e) => {
        setNear(null)
        // A menu that the keyboard has opened stays, also when it opens under a resting pointer.
        if (e.pointerType === 'mouse' && !narrow && by.current !== 'keys' && !panel.current?.querySelector(':focus-visible')) later(null, 220)
      }}
      onPointerEnter={() => clearTimeout(wait.current)}
      onBlur={(e) => e.relatedTarget && !root.current!.contains(e.relatedTarget) && show(null)}
    >
      <GlassPane radius={28} lensRadius={18} {...glass} className="glass-header-bar" lensOn={near}>
        <div className="glass-header-brand">{brand}</div>
        {!narrow && (
          <nav aria-label={label}>
            {items.map((item) => {
              const shared = {
                'data-item': item.id,
                onPointerEnter: (e: { currentTarget: HTMLElement; pointerType: string }) => {
                  if (e.pointerType !== 'mouse') return
                  by.current = 'mouse'
                  setNear(e.currentTarget)
                  // The first menu waits a moment, and the next ones do not.
                  if ('links' in item) later(item.id, open ? 40 : 110)
                  else later(null, 120)
                },
                onFocus: (e: { currentTarget: HTMLElement; target: Element }) => e.target.matches(':focus-visible') && setNear(e.currentTarget),
                onBlur: () => setNear(null),
              }
              if ('href' in item)
                return (
                  <a key={item.id} {...shared} href={item.href} aria-current={item.href === here ? 'page' : undefined} onClick={go(item.href)}>
                    {item.label}
                  </a>
                )
              return (
                <button key={item.id} type="button" {...shared} aria-expanded={open === item.id} aria-controls={open === item.id ? id : undefined} data-here={item.links.some((l) => l.href === here) ? '' : undefined} onPointerDown={(e) => void (by.current = e.pointerType)} onClick={(e) => {
                    if (e.detail === 0) by.current = 'keys'
                    show(open === item.id && by.current !== 'mouse' ? null : item.id)
                  }}>
                  {item.label}
                  <svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="m4 6 4 4 4-4" />
                  </svg>
                </button>
              )
            })}
          </nav>
        )}
        {end && <div className="glass-header-end">{end}</div>}
        {narrow && (
          <button type="button" data-menu="" className="glass-header-menu" aria-label="Menu" aria-expanded={!!open} aria-controls={open ? id : undefined} onClick={() => show(open ? null : 'menu')}>
            <svg viewBox="0 0 20 20" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
              <path d="M3.500 7h13" />
              <path d="M3.500 13h13" />
            </svg>
          </button>
        )}
      </GlassPane>
      {open && (narrow || (now && 'links' in now)) && (
        <GlassPane ref={panel} id={id} radius={26} {...glass} className="glass-header-panel" onPointerEnter={() => clearTimeout(wait.current)}>
          <div key={open} data-now="" data-side={side || undefined}>
            {narrow
              ? items.map((item) =>
                  'href' in item ? (
                    link({ label: item.label, href: item.href })
                  ) : (
                    <section key={item.id} aria-label={item.label}>
                      <h2>{item.label}</h2>
                      {item.links.map(link)}
                    </section>
                  ),
                )
              : now && 'links' in now && <div data-many={now.links.length > 3 ? '' : undefined}>{now.links.map(link)}</div>}
          </div>
        </GlassPane>
      )}
    </header>
  )
}
