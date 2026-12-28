'use client'

import { GlassMenu, type GlassMenuProps } from './glass-menu'

export type GlassUserMenuProps = Omit<GlassMenuProps, 'label' | 'top'> & {
  name: string
  /** Under the name, such as an email address or a plan. */
  detail?: string
  /** The address of a picture. Without it the first letters of the name are shown. */
  picture?: string
  /** Hides the name on the button, for small bars. */
  compact?: boolean
}

function Face({ name, picture }: { name: string; picture?: string }) {
  const words = name.trim().split(/\s+/)
  const letters = [...(words[0] ?? '')].slice(0, 1).concat(words.length > 1 ? [...words.at(-1)!].slice(0, 1) : [])
  return (
    <span className="glass-face" aria-hidden="true">
      {letters.join('').toUpperCase()}
      {picture && <img src={picture} alt="" onError={(e) => e.currentTarget.remove()} />}
    </span>
  )
}

/** Who is signed in, and what they can do. */
export function GlassUserMenu({ name, detail, picture, compact, align = 'end', className = '', ...menu }: GlassUserMenuProps) {
  return (
    <GlassMenu
      {...menu}
      align={align}
      aria-label={`${name}, your menu`}
      className={`glass-user ${className}`}
      label={
        <>
          <Face name={name} picture={picture} />
          {!compact && <span>{name.split(' ')[0]}</span>}
          <svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="m4 6 4 4 4-4" />
          </svg>
        </>
      }
      top={
        <>
          <Face name={name} picture={picture} />
          <span>
            <strong>{name}</strong>
            {detail && <small>{detail}</small>}
          </span>
        </>
      }
    />
  )
}
