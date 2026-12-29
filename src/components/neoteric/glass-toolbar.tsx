'use client'

import { useRef, useState, type KeyboardEvent, type ReactNode } from 'react'

import { GlassPane, type GlassPaneProps } from './glass-pane'

export type GlassTool = {
  id: string
  /** What it does. Screen readers say it, and it shows beside the icon with `named`. */
  label: string
  icon: ReactNode
  /** For something that is on or off. Leave it out for a plain action. */
  on?: boolean
  named?: boolean
  disabled?: boolean
  onPress: () => void
}
export type GlassToolbarProps = Pick<GlassPaneProps, 'look' | 'appearance' | 'plain' | 'className' | 'style'> & {
  label: string
  /** Tools in groups, with a line between the groups. */
  groups: GlassTool[][]
}

/** Small actions side by side. The lens follows the pointer and the keyboard, and what is on stays filled. */
export function GlassToolbar({ label, groups, className = '', ...glass }: GlassToolbarProps) {
  const root = useRef<HTMLDivElement>(null)
  const [near, setNear] = useState<HTMLElement | null>(null)
  const all = groups.flat()
  const [stop, setStop] = useState(all[0]?.id)
  const onKeyDown = (e: KeyboardEvent) => {
    const buttons = [...root.current!.querySelectorAll<HTMLElement>('button')]
    const now = buttons.indexOf(document.activeElement as HTMLElement)
    const to = { ArrowRight: now + 1, ArrowLeft: now - 1, Home: 0, End: buttons.length - 1 }[e.key]
    if (to === undefined || now < 0) return
    e.preventDefault()
    buttons[(to + buttons.length) % buttons.length].focus()
  }
  return (
    <GlassPane ref={root} radius={22} lensRadius={15} {...glass} role="toolbar" aria-label={label} className={`glass-toolbar ${className}`} lensOn={near} onKeyDown={onKeyDown} onPointerLeave={() => setNear(null)}>
      {groups.map((tools, g) => (
        <div key={g}>
          {tools.map((t) => (
            <button
              key={t.id}
              type="button"
              tabIndex={(all.some((one) => one.id === stop) ? stop : all[0]?.id) === t.id ? 0 : -1}
              aria-label={t.label}
              aria-pressed={t.on}
              aria-disabled={t.disabled || undefined}
              title={t.named ? undefined : t.label}
              onPointerEnter={(e) => e.pointerType === 'mouse' && setNear(t.disabled ? null : e.currentTarget)}
              onFocus={(e) => {
                setStop(t.id)
                if (e.target.matches(':focus-visible')) setNear(e.currentTarget)
              }}
              onBlur={() => setNear(null)}
              onClick={() => t.disabled || t.onPress()}
            >
              {t.icon}
              {t.named && <span>{t.label}</span>}
            </button>
          ))}
        </div>
      ))}
    </GlassPane>
  )
}
