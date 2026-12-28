'use client'

import type { CSSProperties, ReactNode } from 'react'

import { GlassPane, type GlassPaneProps } from './glass-pane'

export type GlassPlayerProps = Omit<GlassPaneProps, 'title' | 'children' | 'lensOn' | 'onPlay' | 'onSeeked'> & {
  title: string
  artist?: string
  /** A picture, about 64 px square. */
  cover?: ReactNode
  /** Seconds. */
  time: number
  duration: number
  playing: boolean
  onPlay: (playing: boolean) => void
  onSeek: (time: number) => void
  onPrevious?: () => void
  onNext?: () => void
}

const clock = (seconds: number) => {
  const s = Math.max(0, Math.floor(seconds || 0))
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`
}
const spoken = (seconds: number) => {
  const s = Math.max(0, Math.floor(seconds || 0))
  return `${Math.floor(s / 60)} minutes ${s % 60} seconds`
}

/** What is playing, with its line and its buttons. It shows the state; your own audio element keeps it. */
export function GlassPlayer({ title, artist, cover, time, duration, playing, onPlay, onSeek, onPrevious, onNext, className = '', ...pane }: GlassPlayerProps) {
  const icon = (path: string, size = 24) => (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="currentColor" aria-hidden="true">
      <path d={path} />
    </svg>
  )
  return (
    <GlassPane radius={28} role="group" aria-label={`Player: ${title}`} {...pane} className={`glass-player ${className}`}>
      <div className="glass-player-top">
        {cover && <div className="glass-player-cover">{cover}</div>}
        <p>
          <strong>{title}</strong>
          {artist && <span>{artist}</span>}
        </p>
      </div>
      <div className="glass-range glass-player-line">
        <input type="range" aria-label="Position" aria-valuetext={`${spoken(time)} of ${spoken(duration)}`} min={0} max={duration || 1} step={1} value={Math.min(time, duration)} style={{ '--at': duration ? Math.min(1, time / duration) : 0 } as CSSProperties} onChange={(e) => onSeek(Number(e.target.value))} />
        <span>{clock(time)}</span>
        <span>-{clock(duration - time)}</span>
      </div>
      <div className="glass-player-buttons">
        {onPrevious && (
          <button type="button" aria-label="Previous" onClick={onPrevious}>
            {icon('M7 5v14H5V5zM19 6v12a1 1 0 0 1-1.6.8L9 12l8.4-6.8A1 1 0 0 1 19 6')}
          </button>
        )}
        <button type="button" aria-label={playing ? 'Pause' : 'Play'} onClick={() => onPlay(!playing)}>
          {playing ? icon('M7 5h3.5v14H7zM13.5 5H17v14h-3.5z', 32) : icon('M8 5.2a1 1 0 0 1 1.5-.9l10.5 6.8a1 1 0 0 1 0 1.7L9.5 19.7A1 1 0 0 1 8 18.8z', 32)}
        </button>
        {onNext && (
          <button type="button" aria-label="Next" onClick={onNext}>
            {icon('M17 5v14h2V5zM5 6v12a1 1 0 0 0 1.6.8L15 12 6.6 5.2A1 1 0 0 0 5 6')}
          </button>
        )}
      </div>
    </GlassPane>
  )
}
