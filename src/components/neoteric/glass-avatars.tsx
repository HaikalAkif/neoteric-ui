'use client'

import { useState, type CSSProperties } from 'react'

export type GlassPerson = { id: string; name: string; /** The address of a picture. Without one, the first letters of the name. */ picture?: string; /** Any CSS colour, behind the letters. */ color?: string; status?: 'here' | 'away' | 'busy' }
export type GlassAvatarsProps = {
  label: string
  people: GlassPerson[]
  /** How many are shown before the rest becomes a number. */
  max?: number
  /** CSS px. */
  size?: number
  /** Says beside them who they are. */
  names?: boolean
  className?: string
}

const TONES = ['#14586a', '#b5402c', '#6b4a86', '#2f6b4f', '#8a5a1c', '#2f4f8a']
const STATUS = { here: 'here now', away: 'away', busy: 'busy' }
const letters = (name: string) => {
  const parts = name.trim().split(/\s+/)
  return ((parts[0]?.[0] ?? '') + (parts.length > 1 ? parts.at(-1)![0] : '')).toUpperCase()
}

/** Who is in on it. The faces overlap, and make room for the one that is looked at. For use inside a pane. */
export function GlassAvatars({ label, people, max = 4, size = 40, names, className = '' }: GlassAvatarsProps) {
  const [near, setNear] = useState<string | null>(null)
  // One more face takes no more room than “+1”.
  const shown = people.length <= max + 1 ? people : people.slice(0, max)
  const rest = people.length - shown.length
  const seen = people.find((p) => p.id === near)
  const first = (p: GlassPerson) => p.name.split(' ')[0]
  const words = people.length === 1 ? people[0].name : people.length === 2 ? `${first(people[0])} and ${first(people[1])}` : people.length ? `${first(people[0])}, ${first(people[1])} and ${people.length - 2} more` : ''
  return (
    <div className={`glass-avatars ${className}`} style={{ '--size': `${size}px` } as CSSProperties} onPointerLeave={() => setNear(null)}>
      <ul role="list" aria-label={label}>
        {shown.map((p, i) => (
          <li key={p.id} data-near={near === p.id ? '' : undefined} style={{ zIndex: near === p.id ? 99 : shown.length - i }} onPointerEnter={() => setNear(p.id)}>
            <span className="glass-unseen">
              {p.name}
              {p.status && `, ${STATUS[p.status]}`}
            </span>
            <span className="glass-avatars-face" style={{ background: p.color ?? TONES[i % TONES.length] }} aria-hidden="true">
              {p.picture ? <img src={p.picture} alt="" /> : letters(p.name)}
            </span>
            {p.status && <i data-status={p.status} aria-hidden="true" />}
          </li>
        ))}
        {rest > 0 && (
          <li>
            <span className="glass-avatars-face" data-rest="">
              +{rest}
              <span className="glass-unseen"> more</span>
            </span>
          </li>
        )}
      </ul>
      {names && (
        <span key={seen?.id ?? ''} className="glass-avatars-names" aria-hidden="true">
          {seen ? seen.name : words}
        </span>
      )}
    </div>
  )
}
